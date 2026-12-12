#!/usr/bin/env node
// _tools/verify.mjs
// Ball Arena 一键回归验证：headless Edge + 原生 CDP，零 npm 依赖（只使用 Node 内置模块）。
//
//   node _tools/verify.mjs [--url <file-url>] [--out <dir>] [--only desktop|mobile] [--json]
//
// 流程：启动/复用无头浏览器 → 两个视口 × 四个模式逐一加载并等待就绪 → 截图 →
// 采集异常 / console.error / 横向溢出 / #fxCanvas WebGL / 关键元素可见性 → 写 report.json。
// 任一检查失败：退出码 1；全部通过：退出码 0。
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

import {
  CDP,
  captureScreenshot,
  clickSelector,
  createTarget,
  delay,
  evaluate,
  findPageTarget,
  isPortOpen,
  navigate,
  waitForChrome,
  waitForTruthy,
} from "./lib/cdp.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

const DEFAULT_URL =
  "file:///C:/Users/Lenovo/Documents/deepseek-harness/default-workspace/ball-arena/index.html?seed=9001";
const DEFAULT_OUT = path.join(__dirname, "out");
const DEFAULT_EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT_CANDIDATES = [9333, 9334, 9335];

const VIEWPORTS = {
  desktop: { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false },
  mobile: { width: 390, height: 844, deviceScaleFactor: 2, mobile: true },
};

const MODES = ["battle", "pve", "training", "codex"];

// ---------------------------------------------------------------------------
// 参数
// ---------------------------------------------------------------------------

function parseArgs(argv) {
  const options = {
    url: DEFAULT_URL,
    out: DEFAULT_OUT,
    only: [],
    json: false,
    port: null,
    edge: DEFAULT_EDGE,
    timeoutMs: 20000,
    forceFrames: false,
    help: false,
  };
  const takeValue = (index, name) => {
    const value = argv[index + 1];
    if (value == null) throw new Error(`参数 ${name} 需要一个值`);
    return value;
  };
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    if (arg === "--url") {
      options.url = takeValue(index, arg);
      index++;
    } else if (arg === "--out") {
      options.out = takeValue(index, arg);
      index++;
    } else if (arg === "--only") {
      const raw = takeValue(index, arg);
      index++;
      options.only.push(...raw.split(",").map((item) => item.trim()).filter(Boolean));
    } else if (arg === "--json") {
      options.json = true;
    } else if (arg === "--port") {
      options.port = Number(takeValue(index, arg));
      index++;
      if (!Number.isInteger(options.port) || options.port <= 0) throw new Error("--port 必须是正整数");
    } else if (arg === "--edge") {
      options.edge = takeValue(index, arg);
      index++;
    } else if (arg === "--force-frames") {
      options.forceFrames = true;
    } else if (arg === "--timeout") {
      options.timeoutMs = Number(takeValue(index, arg));
      index++;
      if (!Number.isFinite(options.timeoutMs) || options.timeoutMs <= 0) throw new Error("--timeout 必须是正数（毫秒）");
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else {
      throw new Error(`未知参数：${arg}（用 --help 查看用法）`);
    }
  }
  for (const name of options.only) {
    if (!VIEWPORTS[name]) throw new Error(`--only 只支持 desktop / mobile，收到：${name}`);
  }
  return options;
}

function printUsage() {
  console.log(`Ball Arena 回归验证

用法：
  node _tools/verify.mjs [选项]

选项：
  --url <url>      页面地址，默认 ${DEFAULT_URL}
  --out <dir>      截图与 report.json 输出目录，默认 ${DEFAULT_OUT}
  --only <list>    只跑指定视口：desktop / mobile，可用逗号分隔，默认两个都跑
  --json           只输出 JSON（report.json 的完整内容），不打印人类可读摘要
  --port <port>    首选远程调试端口，默认依次尝试 ${PORT_CANDIDATES.join(" / ")}
  --edge <path>    Edge 可执行文件路径，默认 ${DEFAULT_EDGE}
  --timeout <ms>   单个模式等待就绪的超时，默认 20000
  --force-frames   在等待就绪期间每 4s 截一张 16×16 小图强制驱动一帧
                   （仅在确认环境冻结了 rAF、页面完全不推进时才需要；默认关闭）
  -h, --help       显示本帮助

退出码：0 = 所有检查通过；1 = 有检查失败或发生致命错误。`);
}

// ---------------------------------------------------------------------------
// 无头浏览器：获取 / 复用 / 清理
// ---------------------------------------------------------------------------

function buildEdgeArgs(port, userDataDir) {
  return [
    // 任务要求的参数
    "--headless=new",
    "--use-angle=swiftshader",
    "--enable-webgl",
    "--ignore-gpu-blocklist",
    "--autoplay-policy=no-user-gesture-required",
    "--disable-crash-reporter",
    "--hide-scrollbars",
    "--no-first-run",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    // 让软件 WebGL、WebSocket 连接和后台帧推进在无头环境里稳定工作
    "--enable-unsafe-swiftshader",
    "--remote-allow-origins=*",
    "--disable-breakpad",
    "--no-default-browser-check",
    "--disable-extensions",
    "--disable-background-timer-throttling",
    "--disable-backgrounding-occluded-windows",
    "--disable-renderer-backgrounding",
    "--mute-audio",
    "--window-size=1440,1000",
    "about:blank",
  ];
}

function waitForExit(proc, timeoutMs) {
  return new Promise((resolve) => {
    if (!proc || proc.exitCode !== null || proc.signalCode !== null) return resolve(true);
    const onExit = () => {
      clearTimeout(timer);
      resolve(true);
    };
    const timer = setTimeout(() => {
      proc.removeListener("exit", onExit);
      resolve(false);
    }, timeoutMs);
    proc.once("exit", onExit);
  });
}

async function killProcess(proc) {
  if (!proc || proc.exitCode !== null || proc.signalCode !== null) return;
  try {
    proc.kill();
  } catch {
    // 忽略。
  }
  if (await waitForExit(proc, 4000)) return;
  // Windows 上主进程退出后可能还有子进程残留，用 taskkill /T 兜底。
  try {
    spawn("taskkill", ["/pid", String(proc.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
  } catch {
    // 忽略。
  }
  await waitForExit(proc, 3000);
}

async function removeDir(dir) {
  if (!dir) return true;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      await fs.rm(dir, { recursive: true, force: true });
      return true;
    } catch {
      await delay(250 * (attempt + 1));
    }
  }
  return false;
}

/**
 * 取得一个可用浏览器：
 *   - 端口已被占用：先尝试复用该端口上已存在的 page target；
 *   - 端口空闲：在该端口启动 headless Edge；
 *   - 都失败：换下一个候选端口 9333 → 9334 → 9335。
 */
async function acquireBrowser({ edgePath, port, log }) {
  const ports = [...new Set([...(port ? [port] : []), ...PORT_CANDIDATES])];
  const failures = [];

  for (const candidate of ports) {
    const occupied = await isPortOpen(candidate);
    if (occupied) {
      log(`端口 ${candidate} 已被占用，尝试复用已有的 DevTools target…`);
      try {
        let page = await findPageTarget(candidate);
        if (!page) page = await createTarget(candidate, "about:blank");
        if (page?.webSocketDebuggerUrl) {
          log(`已复用端口 ${candidate} 上现有的 page target（不会在结束时关闭这个浏览器）。`);
          return {
            port: candidate,
            wsUrl: page.webSocketDebuggerUrl,
            reused: true,
            proc: null,
            userDataDir: null,
            stderrTail: () => "",
          };
        }
        failures.push(`端口 ${candidate} 被占用，但没有可连接的 page target`);
      } catch (error) {
        failures.push(`端口 ${candidate} 被占用，且复用失败：${error?.message || error}`);
      }
      continue;
    }

    const userDataDir = await fs.mkdtemp(path.join(os.tmpdir(), "ballarena-verify-"));
    log(`启动 headless Edge（端口 ${candidate}）…`);
    let stderr = "";
    let spawnError = null;
    const proc = spawn(edgePath, buildEdgeArgs(candidate, userDataDir), {
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });
    proc.once("error", (error) => {
      spawnError = error;
    });
    proc.stdout?.on("data", () => {});
    proc.stderr?.on("data", (chunk) => {
      stderr = (stderr + chunk.toString()).slice(-8000);
    });

    try {
      await waitForChrome(candidate, { timeoutMs: 25000 });
      let page = await findPageTarget(candidate);
      if (!page) page = await createTarget(candidate, "about:blank");
      if (!page?.webSocketDebuggerUrl) throw new Error("没有找到可连接的 page target");
      return {
        port: candidate,
        wsUrl: page.webSocketDebuggerUrl,
        reused: false,
        proc,
        userDataDir,
        stderrTail: () => stderr,
      };
    } catch (error) {
      await killProcess(proc);
      await removeDir(userDataDir);
      const detail = spawnError
        ? `spawn 失败：${spawnError.message}`
        : `${error?.message || error}${stderr ? `\n浏览器 stderr 片段：${stderr.slice(-1200)}` : ""}`;
      failures.push(`端口 ${candidate} 启动失败：${detail}`);
    }
  }

  throw new Error(`无法获得可用的无头浏览器：\n- ${failures.join("\n- ")}`);
}

// ---------------------------------------------------------------------------
// 事件采集：JS 异常 / console.error / 浏览器日志 error
// ---------------------------------------------------------------------------

class RuntimeCapture {
  constructor(cdp) {
    this.cdp = cdp;
    this.uninstall = [];
    this.reset();
  }

  reset() {
    this.exceptions = [];
    this.consoleErrors = [];
    this.logErrors = [];
  }

  install() {
    this.uninstall.push(
      this.cdp.on("Runtime.exceptionThrown", (params) => {
        const details = params?.exceptionDetails || {};
        const description = details.exception?.description || details.text || "unknown exception";
        this.exceptions.push({
          text: truncate(String(description), 600),
          url: details.url || null,
          lineNumber: details.lineNumber ?? null,
          columnNumber: details.columnNumber ?? null,
        });
      }),
    );
    this.uninstall.push(
      this.cdp.on("Runtime.consoleAPICalled", (params) => {
        if (params?.type !== "error") return;
        const text = (params.args || [])
          .map((arg) => arg?.value ?? arg?.description ?? arg?.type ?? "")
          .join(" ");
        this.consoleErrors.push({
          text: truncate(text, 600),
          url: params.stackTrace?.callFrames?.[0]?.url || null,
        });
      }),
    );
    this.uninstall.push(
      this.cdp.on("Log.entryAdded", (params) => {
        const entry = params?.entry;
        if (!entry || entry.level !== "error") return;
        this.logErrors.push({
          text: truncate(`${entry.text}${entry.url ? ` @ ${entry.url}` : ""}`, 600),
          source: entry.source || null,
        });
      }),
    );
  }

  dispose() {
    for (const off of this.uninstall) {
      try {
        off();
      } catch {
        // 忽略。
      }
    }
    this.uninstall = [];
  }
}

function truncate(text, max) {
  const value = String(text ?? "");
  return value.length > max ? `${value.slice(0, max)}…` : value;
}

// ---------------------------------------------------------------------------
// 视口 / 页面表达式
// ---------------------------------------------------------------------------

async function applyViewport(cdp, viewport) {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: viewport.deviceScaleFactor,
    mobile: viewport.mobile,
    screenWidth: viewport.width,
    screenHeight: viewport.height,
  });
  await cdp.send("Emulation.setTouchEmulationEnabled", {
    enabled: !!viewport.mobile,
    maxTouchPoints: viewport.mobile ? 5 : 1,
  });
  await delay(150);
}

// 页面内采集：一次 evaluate 拿回所有指标。
// 注意：这里的所有 WebGL 探测都包在 try/catch 里，页面坏了也不会让验证器崩溃。
const METRICS_EXPR = `(() => {
  const doc = document;
  const q = (selector) => doc.querySelector(selector);
  const visible = (el) => {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    if (!style || style.display === "none" || style.visibility === "hidden") return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const elementInfo = (selector) => {
    const el = q(selector);
    if (!el) return { exists: false, visible: false };
    const rect = el.getBoundingClientRect();
    return {
      exists: true,
      visible: visible(el),
      hidden: !!el.hidden,
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      top: Math.round(rect.top),
    };
  };
  const fx = doc.getElementById("fxCanvas");
  let glAvailable = false;
  let glError = null;
  let glErrorName = null;
  let glContextLost = null;
  if (fx) {
    try {
      const gl = fx.getContext("webgl2") || fx.getContext("webgl");
      if (gl) {
        glAvailable = true;
        glError = gl.getError();
        glContextLost = typeof gl.isContextLost === "function" ? gl.isContextLost() : null;
        glErrorName = glError === 0 ? "NO_ERROR" : glError === 0x9242 ? "CONTEXT_LOST_WEBGL" : String(glError);
      }
    } catch (error) {
      glError = "probe-failed: " + (error && error.message ? error.message : String(error));
    }
  }
  const statusEl = q("#statusText");
  const pveStateEl = q("#pveState");
  const modeBadgeEl = q("#modeBadgeText");
  const codexEl = q("#codex");
  const codexRect = codexEl ? codexEl.getBoundingClientRect() : null;
  const detailEl = q("#codexDetail");
  return {
    scrollWidth: doc.documentElement.scrollWidth,
    clientWidth: doc.documentElement.clientWidth,
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    documentScrollHeight: doc.documentElement.scrollHeight,
    bodyScrollWidth: doc.body ? doc.body.scrollWidth : null,
    devicePixelRatio: window.devicePixelRatio,
    bodyClasses: doc.body ? doc.body.className : "",
    url: location.href,
    hash: location.hash,
    title: doc.title,
    statusText: statusEl ? (statusEl.textContent || "").trim() : null,
    pveState: pveStateEl ? (pveStateEl.textContent || "").trim() : null,
    modeBadge: modeBadgeEl ? (modeBadgeEl.textContent || "").trim() : null,
    activeElement: doc.activeElement ? (doc.activeElement.id || doc.activeElement.tagName) : null,
    fx: {
      exists: !!fx,
      hidden: fx ? !!fx.hidden : null,
      glAvailable: glAvailable,
      glError: glError,
      glErrorName: glErrorName,
      glContextLost: glContextLost,
    },
    elements: {
      ".stage": elementInfo(".stage"),
      "#redPanel": elementInfo("#redPanel"),
      "#bluePanel": elementInfo("#bluePanel"),
      "#pveDock": elementInfo("#pveDock"),
      "#trainingDock": elementInfo("#trainingDock"),
      "#codex": elementInfo("#codex"),
    },
    codex: {
      rosterItems: doc.querySelectorAll("#codexRoster > *").length,
      detailChars: detailEl ? (detailEl.textContent || "").trim().length : 0,
      inViewport: !!(codexRect && codexRect.bottom > 0 && codexRect.top < window.innerHeight),
    },
  };
})()`;

const BATTLE_SAMPLE_EXPR = `(() => {
  const el = document.querySelector("#statusText");
  const text = el ? (el.textContent || "").trim() : null;
  const callout = document.querySelector("#calloutTitle");
  const timer = document.querySelector("#timer");
  const calloutText = callout ? (callout.textContent || "").trim() : "";
  const timerText = timer ? (timer.textContent || "").trim() : "";
  return {
    text: text,
    callout: calloutText,
    timer: timerText,
    progress: calloutText + "|" + timerText,
    ready: !!text && /交战|领域|决胜|获胜|回合结束/.test(text),
  };
})()`;

// PvE「已就绪」= 已经切进 PvE 模式、控制台已展开、面板已被 updatePvePanel 填过（形如「宿傩 · 准备」）。
// 不把「战斗中」当作就绪条件：无头软件渲染下 3 秒倒计时可能需要几十秒真实时间，
// 那属于环境慢，不是回归失败；「战斗中」放到二次等待里只记 warning。
const PVE_SAMPLE_EXPR = `(() => {
  const body = document.body;
  const dock = document.querySelector("#pveDock");
  const stateEl = document.querySelector("#pveState");
  const statusEl = document.querySelector("#statusText");
  const stateText = stateEl ? (stateEl.textContent || "").trim() : null;
  const inPve = !!body && body.classList.contains("is-pve");
  const dockVisible = !!dock && !dock.hidden;
  return {
    inPve: inPve,
    dockVisible: dockVisible,
    stateText: stateText,
    statusText: statusEl ? (statusEl.textContent || "").trim() : null,
    ready: inPve && dockVisible && !!stateText && stateText.indexOf("·") !== -1,
  };
})()`;

const PVE_BATTLE_SAMPLE_EXPR = `(() => {
  const stateEl = document.querySelector("#pveState");
  const statusEl = document.querySelector("#statusText");
  const stateText = stateEl ? (stateEl.textContent || "").trim() : null;
  return {
    stateText: stateText,
    statusText: statusEl ? (statusEl.textContent || "").trim() : null,
    ready: !!stateText && /战斗中/.test(stateText),
  };
})()`;

const TRAINING_SAMPLE_EXPR = `(() => {
  const body = document.body;
  const el = document.querySelector("#statusText");
  const text = el ? (el.textContent || "").trim() : null;
  const dock = document.querySelector("#trainingDock");
  return {
    text: text,
    inTraining: !!body && body.classList.contains("is-training"),
    dockVisible: !!dock && !dock.hidden,
    ready: !!text && /训练场/.test(text),
  };
})()`;

const CODEX_SAMPLE_EXPR = `(() => {
  const section = document.querySelector("#codex");
  const detail = document.querySelector("#codexDetail");
  const rect = section ? section.getBoundingClientRect() : null;
  const inViewport = !!(rect && rect.bottom > 0 && rect.top < window.innerHeight);
  const rosterItems = document.querySelectorAll("#codexRoster > *").length;
  const detailChars = detail ? (detail.textContent || "").trim().length : 0;
  return {
    hash: location.hash,
    rosterItems: rosterItems,
    detailChars: detailChars,
    inViewport: inViewport,
    ready: rosterItems > 0 && detailChars > 0 && inViewport && location.hash === "#codex",
  };
})()`;

// ---------------------------------------------------------------------------
// 等待工具
// ---------------------------------------------------------------------------

/**
 * 可选：用截图“强制驱动一帧”。
 * 新版 Chromium headless 本身就会正常跑 rAF，实测全屏/裁剪截图反而会抢占渲染资源、
 * 让游戏推进更慢，所以默认关闭；只有确认环境真的冻结 rAF 时才用 --force-frames 打开。
 */
function frameTicker(ctx, everyMs = 4000) {
  if (!ctx.forceFrames) return null;
  const createdAt = Date.now();
  let lastTick = 0;
  let ticking = false;
  return async () => {
    if (ticking) return;
    if (Date.now() - createdAt < 6000) return;
    if (Date.now() - lastTick < everyMs) return;
    lastTick = Date.now();
    ticking = true;
    ctx.cdp
      .send(
        "Page.captureScreenshot",
        {
          format: "jpeg",
          quality: 20,
          clip: { x: 0, y: 0, width: 16, height: 16, scale: 1 },
        },
        { timeoutMs: 15000 },
      )
      .catch(() => {})
      .finally(() => {
        ticking = false;
      });
  };
}

async function waitForSelector(cdp, selector, timeoutMs = 8000) {
  const result = await waitForTruthy(cdp, `!!document.querySelector(${JSON.stringify(selector)})`, {
    timeoutMs,
    intervalMs: 150,
  });
  if (!result.ok) throw new Error(`找不到元素 ${selector}`);
  return result;
}

/**
 * 软渲染下全屏 PNG 截图偶尔会非常慢（实测同一环境 1~14s 波动），
 * 所以给截图留更长的超时并重试一次；截图本身也是“强制驱动一帧”的手段。
 */
async function captureScreenshotWithRetry(cdp, filePath, { attempts = 2, timeoutMs = 90000 } = {}) {
  let lastError = null;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await captureScreenshot(cdp, filePath, { timeoutMs });
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await delay(1500);
    }
  }
  throw lastError;
}

/** 页面指标读取也允许重试：大截图刚结束时偶尔会短暂卡住主线程。 */
async function evaluateWithRetry(cdp, expression, { attempts = 2, timeoutMs = 25000 } = {}) {
  let lastError = null;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await evaluate(cdp, expression, { timeoutMs });
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await delay(1000);
    }
  }
  throw lastError;
}

/**
 * 轮询一个返回 { ready: boolean, ...观测字段 } 的表达式。
 * 返回最后一次观测结果，便于在超时报告里写清楚“卡在哪”。
 * 同时记录首次观测与“progress 字段是否发生过变化”——用来区分「环境太慢」与「真的冻结」。
 */
async function waitForSample(ctx, expression, { timeoutMs, intervalMs = 200 } = {}) {
  const started = Date.now();
  const onPoll = frameTicker(ctx);
  let firstSample = null;
  let lastSample = null;
  let lastError = null;
  let sawProgress = false;
  while (Date.now() - started < timeoutMs) {
    try {
      const sample = await evaluate(ctx.cdp, expression, { timeoutMs: 10000 });
      if (sample) {
        if (firstSample == null) firstSample = sample;
        if (
          sample.progress != null &&
          firstSample?.progress != null &&
          sample.progress !== firstSample.progress
        ) {
          sawProgress = true;
        }
        lastSample = sample;
        if (sample.ready) {
          return { ok: true, sample, firstSample, sawProgress, elapsedMs: Date.now() - started };
        }
      }
    } catch (error) {
      lastError = error;
    }
    if (onPoll) {
      try {
        await onPoll();
      } catch {
        // 忽略。
      }
    }
    await delay(intervalMs);
  }
  return {
    ok: false,
    sample: lastSample,
    firstSample,
    sawProgress,
    error: lastError,
    elapsedMs: Date.now() - started,
  };
}

function readyResult(wait, expectation, describeSample) {
  if (wait.ok) return { ok: true, elapsedMs: wait.elapsedMs, sample: wait.sample };
  const elapsed = (wait.elapsedMs / 1000).toFixed(1);
  const observed = describeSample ? describeSample(wait.sample) : "";
  return {
    ok: false,
    elapsedMs: wait.elapsedMs,
    sample: wait.sample,
    message: `等待「${expectation}」超时（${elapsed}s）${observed ? `；最后观测：${observed}` : ""}`,
  };
}

// ---------------------------------------------------------------------------
// 各模式的步骤
// ---------------------------------------------------------------------------

async function freshNavigate(ctx) {
  const started = Date.now();
  // 先回 about:blank，确保第二次导航一定是重新加载，而不是停在上一视口的状态。
  await navigate(ctx.cdp, "about:blank", { timeoutMs: 15000 });
  await navigate(ctx.cdp, ctx.url, { timeoutMs: 30000 });
  const boot = await waitForTruthy(ctx.cdp, `!!document.getElementById("statusText")`, {
    timeoutMs: 20000,
    intervalMs: 150,
    onPoll: frameTicker(ctx),
  });
  ctx.navigationMs = Date.now() - started;
  if (!boot.ok) throw new Error("页面加载完成但没有找到 #statusText，游戏可能启动失败");
}

async function runBattle(ctx) {
  await freshNavigate(ctx);
  let wait = await waitForSample(ctx, BATTLE_SAMPLE_EXPR, { timeoutMs: ctx.timeoutMs });
  const warnings = [];
  // 软件渲染（SwiftShader）下 3 秒倒计时可能要 20~40s 真实时间。
  // 如果第一次等待在 20s（ctx.timeoutMs）超时，但倒计时/计时器明显在变化，
  // 说明游戏在推进、只是环境慢：再给一次同样长的机会，并记 warning。
  if (!wait.ok && wait.sawProgress) {
    const firstElapsed = (wait.elapsedMs / 1000).toFixed(1);
    const second = await waitForSample(ctx, BATTLE_SAMPLE_EXPR, { timeoutMs: ctx.timeoutMs });
    if (second.ok) {
      warnings.push({
        check: "slow-environment",
        message: `首次等待 ${firstElapsed}s 超时，但页面在推进（#calloutTitle/#timer 有变化），延长一次后在 ${(second.elapsedMs / 1000).toFixed(1)}s 内就绪`,
      });
      wait = { ...second, sample: second.sample };
      const result = readyResult(
        wait,
        "战斗状态文字出现推进标志（交战 / 领域 / 决胜 / 获胜 / 回合结束）",
        (sample) => (sample ? `#statusText=「${sample.text ?? "null"}」` : "没有读到 #statusText"),
      );
      result.warnings = warnings;
      return result;
    }
    wait = second;
  }
  const result = readyResult(
    wait,
    "战斗状态文字出现推进标志（交战 / 领域 / 决胜 / 获胜 / 回合结束）",
    (sample) =>
      sample
        ? `#statusText=${sample.text == null ? "null" : `「${sample.text}」`}（#calloutTitle=「${sample.callout ?? ""}」，#timer=「${sample.timer ?? ""}」，是否观测到推进=${wait.sawProgress}）`
        : "没有读到 #statusText",
  );
  if (warnings.length > 0) result.warnings = warnings;
  return result;
}

async function runPve(ctx) {
  await waitForSelector(ctx.cdp, "#pveBtn", 8000);
  const click = await clickSelector(ctx.cdp, "#pveBtn");
  if (!click?.found) throw new Error("页面上找不到 #pveBtn");
  const wait = await waitForSample(ctx, PVE_SAMPLE_EXPR, { timeoutMs: ctx.timeoutMs });
  const ready = readyResult(
    wait,
    "PvE 就绪（body.is-pve + #pveDock 可见 + #pveState 出现「角色 · 状态」）",
    (sample) =>
      sample
        ? `body.is-pve=${sample.inPve}，#pveDock 可见=${sample.dockVisible}，#pveState=「${sample.stateText ?? "null"}」`
        : "没有读到 PvE 状态",
  );
  if (!ready.ok) return ready;

  // 二次确认：倒计时结束后应该进入「战斗中」。软件渲染下这一步可能非常慢，
  // 因此只作为 warning 记录，不影响通过判定。
  const battle = await waitForSample(ctx, PVE_BATTLE_SAMPLE_EXPR, { timeoutMs: 15000 });
  const warnings = [];
  if (!battle.ok) {
    warnings.push({
      check: "pve-battle-phase",
      message: `PvE 已进入，但 15s 内 #pveState 没有变成「战斗中」（最后：${battle.sample?.stateText ? `「${battle.sample.stateText}」` : "null"}），无头软件渲染下倒计时推进很慢时属正常现象`,
    });
  }
  ready.sample = { panel: ready.sample, battle: battle.sample };
  ready.warnings = warnings;
  return ready;
}

async function runTraining(ctx) {
  await waitForSelector(ctx.cdp, "#trainingBtn", 8000);
  const click = await clickSelector(ctx.cdp, "#trainingBtn");
  if (!click?.found) throw new Error("页面上找不到 #trainingBtn");
  const wait = await waitForSample(ctx, TRAINING_SAMPLE_EXPR, { timeoutMs: ctx.timeoutMs });
  return readyResult(
    wait,
    "训练场就绪（#statusText 出现「训练场」）",
    (sample) =>
      sample
        ? `#statusText=「${sample.text ?? "null"}」，body.is-training=${sample.inTraining}，#trainingDock 可见=${sample.dockVisible}`
        : "没有读到训练场状态",
  );
}

const CODEX_ENTRY_SELECTORS = [
  "#codexBtn",
  "a[aria-label='查看技能图鉴']",
  "a[aria-label*='图鉴']",
  "[data-target='codex']",
  "[data-mode='codex']",
  "a[href='#codex']",
  "a[href$='#codex']",
];

/** 按“真实入口优先，文字匹配兜底”的方式找并点击技能图鉴入口。 */
async function clickCodexEntry(cdp) {
  return evaluate(
    cdp,
    `(() => {
      const selectors = ${JSON.stringify(CODEX_ENTRY_SELECTORS)};
      let el = null;
      let via = null;
      for (const selector of selectors) {
        try {
          const candidate = document.querySelector(selector);
          if (candidate && candidate.offsetParent !== null) {
            el = candidate;
            via = "selector:" + selector;
            break;
          }
        } catch (error) {
          // 忽略非法选择器。
        }
      }
      if (!el) {
        const candidates = Array.from(document.querySelectorAll("button, a"));
        const hit = candidates.find((node) => {
          const label = node.getAttribute("aria-label") || "";
          const text = (node.textContent || "").trim();
          return /图鉴/.test(label) || /技能图鉴/.test(text);
        });
        if (hit) {
          el = hit;
          via = "text-match";
        }
      }
      if (!el) return { found: false, triedSelectors: selectors };
      const info = {
        found: true,
        via: via,
        tag: el.tagName,
        id: el.id || null,
        text: (el.textContent || "").trim().slice(0, 40),
        href: el.getAttribute ? el.getAttribute("href") : null,
      };
      try {
        el.scrollIntoView({ block: "center", inline: "center" });
      } catch (error) {
        // 忽略。
      }
      el.click();
      return info;
    })()`,
    { timeoutMs: 10000 },
  );
}

async function runCodex(ctx) {
  const entry = await clickCodexEntry(ctx.cdp);
  if (!entry?.found) {
    // 找不到稳定入口：按任务要求标记 skipped，同时用 #codex 锚点尽量拿到截图。
    try {
      await evaluate(ctx.cdp, `(() => { location.hash = "#codex"; return true; })()`, { timeoutMs: 5000 });
    } catch {
      // 忽略。
    }
    const wait = await waitForSample(ctx, CODEX_SAMPLE_EXPR, { timeoutMs: 12000 });
    return {
      ok: true,
      skipped: true,
      elapsedMs: wait.elapsedMs,
      sample: { entry: entry || null, codex: wait.sample },
      message: `没有找到稳定的技能图鉴入口（尝试过：${(entry?.triedSelectors || CODEX_ENTRY_SELECTORS).join(", ")}），已跳过该步骤`,
    };
  }
  const wait = await waitForSample(ctx, CODEX_SAMPLE_EXPR, { timeoutMs: 15000 });
  const result = readyResult(
    wait,
    "技能图鉴就绪（#codex 滚入视口且 #codexRoster / #codexDetail 已渲染）",
    (sample) =>
      sample
        ? `hash=${sample.hash || "空"}，#codexRoster 条目=${sample.rosterItems}，#codexDetail 字符数=${sample.detailChars}，#codex 在视口=${sample.inViewport}`
        : "没有读到技能图鉴状态",
  );
  result.sample = { entry, codex: result.sample };
  return result;
}

const MODE_HANDLERS = {
  battle: runBattle,
  pve: runPve,
  training: runTraining,
  codex: runCodex,
};

// ---------------------------------------------------------------------------
// 检查
// ---------------------------------------------------------------------------

function applyRuntimeChecks({ capture, issues, warnings }) {
  if (capture.exceptions.length > 0) {
    const first = capture.exceptions[0];
    issues.push({
      check: "runtime-exception",
      message: `${capture.exceptions.length} 个未捕获 JS 异常；首条：${first.text}${first.url ? `（${first.url}:${(first.lineNumber ?? 0) + 1}）` : ""}`,
    });
  }
  if (capture.consoleErrors.length > 0) {
    issues.push({
      check: "console-error",
      message: `${capture.consoleErrors.length} 条 console.error；首条：${capture.consoleErrors[0].text}`,
    });
  }
  if (capture.logErrors.length > 0) {
    warnings.push({
      check: "log-error",
      message: `${capture.logErrors.length} 条浏览器日志 error；首条：${capture.logErrors[0].text}`,
    });
  }
}

function applyPageChecks({ mode, metrics, issues, warnings, environment }) {
  const webglSupported = !!environment?.webgl2;

  // 横向溢出
  if (
    typeof metrics.scrollWidth === "number" &&
    typeof metrics.innerWidth === "number" &&
    metrics.scrollWidth > metrics.innerWidth + 1
  ) {
    issues.push({
      check: "horizontal-overflow",
      message: `文档横向溢出：scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`,
    });
  }

  // WebGL 后处理层
  const fx = metrics.fx || {};
  if (!fx.exists) {
    issues.push({ check: "fx-canvas", message: "页面上不存在 #fxCanvas" });
  } else {
    if (fx.hidden) {
      const message = "#fxCanvas 处于 hidden 状态（WebGL2 后处理层没有输出）";
      if (webglSupported) issues.push({ check: "fx-hidden", message });
      else warnings.push({ check: "fx-hidden", message: `${message}；当前环境不支持 WebGL2，降级为 warning` });
    }
    if (fx.glContextLost) {
      issues.push({ check: "webgl-context-lost", message: "#fxCanvas 的 WebGL 上下文已丢失" });
    }
    if (fx.glError !== 0 && fx.glError !== null) {
      issues.push({
        check: "webgl-error",
        message: `fxCanvas gl.getError()=${fx.glError}${fx.glErrorName ? `（${fx.glErrorName}）` : ""}`,
      });
    }
    if (!fx.glAvailable) {
      const message = "#fxCanvas 没有可用的 WebGL 上下文";
      if (webglSupported) issues.push({ check: "webgl-unavailable", message });
      else warnings.push({ check: "webgl-unavailable", message: `${message}（当前环境不支持 WebGL2）` });
    }
  }

  // 关键元素可见性
  const required = [".stage", "#redPanel", "#bluePanel"];
  if (mode === "pve") required.push("#pveDock");
  for (const selector of required) {
    const info = metrics.elements?.[selector];
    if (!info || !info.exists) {
      issues.push({ check: "element-missing", message: `关键元素不存在：${selector}` });
    } else if (!info.visible) {
      issues.push({ check: "element-not-visible", message: `关键元素不可见：${selector}` });
    }
  }
}

// ---------------------------------------------------------------------------
// 单次（视口 × 模式）运行
// ---------------------------------------------------------------------------

async function runMode(ctx) {
  const startedAt = new Date().toISOString();
  const startTime = Date.now();
  const issues = [];
  const warnings = [];
  ctx.capture.reset();

  let ready = { ok: false, elapsedMs: 0, sample: null, message: null };
  let skipped = false;

  try {
    const handler = MODE_HANDLERS[ctx.mode];
    const outcome = await handler(ctx);
    if (outcome) {
      ready = {
        ok: !!outcome.ok,
        elapsedMs: outcome.elapsedMs ?? 0,
        sample: outcome.sample ?? null,
        message: outcome.message ?? null,
      };
      if (Array.isArray(outcome.warnings)) warnings.push(...outcome.warnings);
      if (outcome.skipped) {
        skipped = true;
        warnings.push({
          check: "codex-entry",
          message: outcome.message || "找不到稳定的技能图鉴入口，已跳过该步骤",
        });
      }
    }
  } catch (error) {
    issues.push({ check: "step", message: truncate(error?.message || String(error), 500) });
  }

  if (!ready.ok && !skipped && !issues.some((issue) => issue.check === "step")) {
    issues.push({ check: "readiness", message: ready.message || "等待页面就绪超时" });
  }

  // 截图：这一步同时会驱动一帧，所以即使前面等待超时也放到这里执行。
  const shotName = `${ctx.viewportName}-${ctx.mode}.png`;
  let screenshot = { ok: false, file: null, bytes: 0 };
  const shotStart = Date.now();
  try {
    const shot = await captureScreenshotWithRetry(ctx.cdp, path.join(ctx.outDir, shotName));
    screenshot = { ok: true, file: shotName, bytes: shot.bytes };
  } catch (error) {
    issues.push({ check: "screenshot", message: truncate(error?.message || String(error), 400) });
  }
  const screenshotMs = Date.now() - shotStart;

  let rawMetrics = null;
  const metricsStart = Date.now();
  try {
    rawMetrics = await evaluateWithRetry(ctx.cdp, METRICS_EXPR);
  } catch (error) {
    issues.push({ check: "metrics", message: truncate(error?.message || String(error), 400) });
  }
  const metricsMs = Date.now() - metricsStart;

  if (rawMetrics) {
    applyPageChecks({
      mode: ctx.mode,
      metrics: rawMetrics,
      issues,
      warnings,
      environment: ctx.environment,
    });
  }
  applyRuntimeChecks({ capture: ctx.capture, issues, warnings });

  const metrics = {
    // 任务要求的固定字段
    scrollWidth: rawMetrics?.scrollWidth ?? null,
    innerWidth: rawMetrics?.innerWidth ?? null,
    glError: rawMetrics?.fx?.glError ?? null,
    fxHidden: rawMetrics?.fx?.hidden ?? null,
    exceptions: ctx.capture.exceptions.length,
    consoleErrors: ctx.capture.consoleErrors.length,
    // 便于排查的附加字段
    innerHeight: rawMetrics?.innerHeight ?? null,
    clientWidth: rawMetrics?.clientWidth ?? null,
    documentScrollHeight: rawMetrics?.documentScrollHeight ?? null,
    devicePixelRatio: rawMetrics?.devicePixelRatio ?? null,
    statusText: rawMetrics?.statusText ?? null,
    pveState: rawMetrics?.pveState ?? null,
    modeBadge: rawMetrics?.modeBadge ?? null,
    bodyClasses: rawMetrics?.bodyClasses ?? null,
    hash: rawMetrics?.hash ?? null,
    fxExists: rawMetrics?.fx?.exists ?? null,
    glAvailable: rawMetrics?.fx?.glAvailable ?? null,
    glContextLost: rawMetrics?.fx?.glContextLost ?? null,
    glErrorName: rawMetrics?.fx?.glErrorName ?? null,
    logErrors: ctx.capture.logErrors.length,
    elements: rawMetrics?.elements ?? null,
    codex: rawMetrics?.codex ?? null,
    readyMs: Math.round(ready.elapsedMs),
    navigationMs: ctx.navigationMs ?? null,
    screenshotMs,
    metricsMs,
    screenshotBytes: screenshot.bytes,
  };

  return {
    startedAt,
    url: ctx.url,
    viewport: ctx.viewportName,
    mode: ctx.mode,
    ok: issues.length === 0,
    skipped,
    issues,
    warnings,
    metrics,
    ready: {
      ok: ready.ok,
      elapsedMs: Math.round(ready.elapsedMs),
      observed: ready.sample ?? null,
    },
    screenshot: screenshot.ok ? screenshot.file : null,
    durationMs: Date.now() - startTime,
  };
}

// ---------------------------------------------------------------------------
// 环境探测
// ---------------------------------------------------------------------------

async function probeEnvironment(cdp) {
  try {
    return await evaluate(
      cdp,
      `(() => {
        const canvas2 = document.createElement("canvas");
        const canvas1 = document.createElement("canvas");
        let webgl2 = false;
        let webgl1 = false;
        let renderer = null;
        try {
          const gl = canvas2.getContext("webgl2");
          webgl2 = !!gl;
          if (gl) {
            const ext = gl.getExtension("WEBGL_debug_renderer_info");
            renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
          }
        } catch (error) {
          webgl2 = false;
        }
        try {
          webgl1 = !!canvas1.getContext("webgl");
        } catch (error) {
          webgl1 = false;
        }
        return {
          webgl2: webgl2,
          webgl1: webgl1,
          renderer: renderer,
          userAgent: navigator.userAgent,
        };
      })()`,
      { timeoutMs: 10000 },
    );
  } catch (error) {
    return { webgl2: false, webgl1: false, renderer: null, error: truncate(error?.message || String(error), 300) };
  }
}

// ---------------------------------------------------------------------------
// 输出
// ---------------------------------------------------------------------------

function formatResultLine(result) {
  const tag = result.ok ? (result.skipped ? "SKIP" : "PASS") : "FAIL";
  const name = `${result.viewport}/${result.mode}`.padEnd(18, " ");
  const metrics = result.metrics || {};
  const parts = [
    `${tag}`,
    name,
    `${(result.durationMs / 1000).toFixed(1)}s`,
    `status=${JSON.stringify(metrics.statusText ?? null)}`,
    `scroll=${metrics.scrollWidth ?? "?"}/${metrics.innerWidth ?? "?"}`,
    `gl=${metrics.glError === null ? "n/a" : metrics.glError}`,
    `fxHidden=${metrics.fxHidden}`,
    `exceptions=${metrics.exceptions}`,
    `consoleErrors=${metrics.consoleErrors}`,
    `logErrors=${metrics.logErrors}`,
    `-> ${result.screenshot || "（无截图）"}`,
  ];
  return `  ${parts.join("  ")}`;
}

function printReportSummary(report, say) {
  const { summary } = report;
  say("");
  say(`结果：${summary.total} 项检查，${summary.passed} 通过，${summary.failed} 失败，${summary.skipped} 跳过（总耗时 ${(report.durationMs / 1000).toFixed(1)}s）`);
  const failed = report.results.filter((result) => !result.ok);
  if (failed.length > 0) {
    say("失败详情：");
    for (const result of failed) {
      say(`  - ${result.viewport}/${result.mode}`);
      for (const issue of result.issues) {
        say(`      [${issue.check}] ${issue.message}`);
      }
    }
  }
  const withWarnings = report.results.filter((result) => result.warnings?.length > 0);
  if (withWarnings.length > 0) {
    say("警告（不影响退出码）：");
    for (const result of withWarnings) {
      for (const warning of result.warnings) {
        say(`  - ${result.viewport}/${result.mode} [${warning.check}] ${warning.message}`);
      }
    }
  }
  if (report.error) say(`致命错误：${report.error}`);
}

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------

let activeState = { browser: null, cdp: null, capture: null };

async function cleanupBrowser(state) {
  try {
    state.capture?.dispose();
  } catch {
    // 忽略。
  }
  try {
    state.cdp?.close();
  } catch {
    // 忽略。
  }
  if (state.browser) {
    await killProcess(state.browser.proc);
    if (!state.browser.reused) await removeDir(state.browser.userDataDir);
  }
  state.browser = null;
  state.cdp = null;
  state.capture = null;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printUsage();
    return 0;
  }

  const human = !options.json;
  const say = (...args) => {
    if (human) console.log(...args);
  };
  const startedAt = new Date().toISOString();
  const startTime = Date.now();
  const outDir = path.resolve(options.out);
  const viewportNames = options.only.length > 0 ? options.only : Object.keys(VIEWPORTS);

  const results = [];
  let browser = null;
  let capture = null;
  let environment = null;
  let fatalError = null;

  try {
    await fs.mkdir(outDir, { recursive: true });
    say("Ball Arena 回归验证（headless Edge + CDP）");
    say(`  URL     ${options.url}`);
    say(`  输出    ${outDir}`);
    say(`  视口    ${viewportNames.join(", ")}`);
    say("");

    browser = await acquireBrowser({ edgePath: options.edge, port: options.port, log: say });
    activeState.browser = browser;

    const cdp = new CDP(browser.wsUrl);
    await cdp.connect();
    activeState.cdp = cdp;
    await Promise.all([
      cdp.send("Page.enable"),
      cdp.send("Runtime.enable"),
      cdp.send("Log.enable"),
    ]);

    capture = new RuntimeCapture(cdp);
    capture.install();
    activeState.capture = capture;

    environment = await probeEnvironment(cdp);
    say(`  浏览器  ${options.edge}`);
    say(`  端口    ${browser.port}${browser.reused ? "（复用已有实例）" : ""}`);
    say(`  WebGL2  ${environment.webgl2 ? "可用" : "不可用"}${environment.renderer ? ` · ${environment.renderer}` : ""}`);
    say("");

    for (const viewportName of viewportNames) {
      if (cdp.closed) throw new Error("浏览器 DevTools 连接已断开，终止后续检查");
      const viewport = VIEWPORTS[viewportName];
      say(`[${viewportName}] ${viewport.width}×${viewport.height} @${viewport.deviceScaleFactor}x`);
      await applyViewport(cdp, viewport);
      for (const mode of MODES) {
        if (cdp.closed) throw new Error("浏览器 DevTools 连接已断开，终止后续检查");
        say(`  ${viewportName}/${mode} 检查中…`);
        const ctx = {
          cdp,
          capture,
          environment,
          outDir,
          url: options.url,
          viewportName,
          mode,
          timeoutMs: options.timeoutMs,
          forceFrames: options.forceFrames,
        };
        const result = await runMode(ctx);
        results.push(result);
        say(formatResultLine(result));
        if (!result.ok) {
          for (const issue of result.issues) say(`      [${issue.check}] ${issue.message}`);
        }
      }
      say("");
    }
  } catch (error) {
    fatalError = error;
  } finally {
    await cleanupBrowser(activeState);
  }

  // 汇总
  const passed = results.filter((result) => result.ok && !result.skipped).length;
  const skipped = results.filter((result) => result.skipped).length;
  const failed = results.filter((result) => !result.ok).length;
  const report = {
    startedAt,
    url: options.url,
    ok: fatalError ? false : results.length > 0 && failed === 0,
    browser: {
      path: options.edge,
      headless: true,
      port: browser?.port ?? null,
      reused: !!browser?.reused,
    },
    environment,
    options: {
      out: outDir,
      only: viewportNames,
      readinessTimeoutMs: options.timeoutMs,
      forceFrames: options.forceFrames,
    },
    summary: {
      total: results.length,
      passed,
      failed,
      skipped,
    },
    durationMs: Date.now() - startTime,
    results,
  };
  if (fatalError) report.error = truncate(fatalError?.message || String(fatalError), 2000);

  const reportPath = path.join(outDir, "report.json");
  try {
    await fs.writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  } catch (error) {
    console.error(`写入 report.json 失败：${error?.message || error}`);
  }

  if (options.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    printReportSummary(report, say);
    if (fatalError) console.error(`致命错误：${fatalError?.message || fatalError}`);
    say(`report: ${reportPath}`);
    say(`退出码：${report.ok ? 0 : 1}`);
  }

  return report.ok ? 0 : 1;
}

// 中断时尽量清理浏览器与临时目录。
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    console.error(`\n收到 ${signal}，正在清理浏览器…`);
    void cleanupBrowser(activeState).finally(() => process.exit(130));
  });
}

main()
  .then((code) => {
    process.exitCode = code;
    // 兜底：若还有残留句柄，最多 3 秒后强制退出。
    setTimeout(() => process.exit(code), 3000).unref();
  })
  .catch((error) => {
    console.error(error?.stack || error?.message || String(error));
    process.exitCode = 1;
  });
