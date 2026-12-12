// _tools/lib/cdp.mjs
// 零依赖的 Chrome DevTools Protocol 小工具。
// 只使用 Node 内置模块：node:net / node:fs / node:timers / 全局 fetch / 全局 WebSocket（Node >= 22）。
//
// verify.mjs 是唯一主入口；这个文件单独抽出来是为了复用：
//   - 启动前端口探测 / target 发现 / 新建 target
//   - WebSocket 上的 send() Promise 封装与事件订阅
//   - evaluate / 轮询等待 / 点击 / 导航 / 截图
import net from "node:net";
import fs from "node:fs/promises";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";

export { delay };

const DEFAULT_HOST = "127.0.0.1";

/** DevTools HTTP 端点地址。 */
export function debugUrl(port, pathname = "/json/list", host = DEFAULT_HOST) {
  return `http://${host}:${port}${pathname}`;
}

/** 带超时的 JSON GET/PUT，失败抛错。 */
export async function httpJson(url, { timeoutMs = 1500, method = "GET" } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { method, signal: controller.signal, cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status} ${method} ${url}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

/** 端口是否已被监听（不关心是谁）。 */
export function isPortOpen(port, { host = DEFAULT_HOST, timeoutMs = 500 } = {}) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(value);
    };
    socket.setTimeout(timeoutMs, () => finish(false));
    socket.once("connect", () => finish(true));
    socket.once("error", () => finish(false));
  });
}

/** 列出所有 target；兼容 /json/list 与 /json。 */
export async function listTargets(port, { timeoutMs = 1500 } = {}) {
  try {
    const list = await httpJson(debugUrl(port, "/json/list"), { timeoutMs });
    if (Array.isArray(list)) return list;
  } catch {
    // 老版本 Chromium 只提供 /json，继续尝试。
  }
  const fallback = await httpJson(debugUrl(port, "/json"), { timeoutMs });
  return Array.isArray(fallback) ? fallback : [];
}

/** 找到第一个可连接的 page target。 */
export async function findPageTarget(port, { timeoutMs = 1500 } = {}) {
  const targets = await listTargets(port, { timeoutMs });
  return targets.find((target) => target.type === "page" && target.webSocketDebuggerUrl) || null;
}

/** 通过 /json/new 新建一个 target（新版 Chromium 要求 PUT）。 */
export async function createTarget(port, url = "about:blank", { timeoutMs = 3000 } = {}) {
  return httpJson(debugUrl(port, `/json/new?${encodeURIComponent(url)}`), { method: "PUT", timeoutMs });
}

/**
 * 轮询等待 DevTools HTTP 服务就绪。
 * 返回 /json/version 内容（含 webSocketDebuggerUrl）。
 */
export async function waitForChrome(port, { timeoutMs = 25000, intervalMs = 200 } = {}) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      const version = await httpJson(debugUrl(port, "/json/version"), { timeoutMs: 1200 });
      if (version && version.webSocketDebuggerUrl) return version;
      lastError = new Error("/json/version 未返回 webSocketDebuggerUrl");
    } catch (error) {
      lastError = error;
    }
    await delay(intervalMs);
  }
  throw new Error(`等待端口 ${port} 的 DevTools 服务超时：${lastError?.message || "unknown"}`);
}

/**
 * 一个 page target 上的 CDP 会话。
 * 用法：
 *   const cdp = new CDP(wsUrl); await cdp.connect();
 *   cdp.on("Runtime.exceptionThrown", (params) => ...);
 *   await cdp.send("Page.navigate", { url });
 *   cdp.close();
 */
export class CDP {
  constructor(wsUrl, { defaultTimeoutMs = 30000 } = {}) {
    this.wsUrl = wsUrl;
    this.defaultTimeoutMs = defaultTimeoutMs;
    this.nextId = 1;
    this.pending = new Map();
    this.handlers = new Map();
    this.closed = false;
    this.ws = null;
  }

  async connect() {
    if (typeof WebSocket !== "function") {
      throw new Error("当前 Node 没有全局 WebSocket（需要 Node >= 22）。");
    }
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      const onOpen = () => {
        cleanup();
        resolve();
      };
      const onError = (event) => {
        cleanup();
        reject(new Error(`连接 DevTools WebSocket 失败：${event?.message || this.wsUrl}`));
      };
      const cleanup = () => {
        this.ws.removeEventListener("open", onOpen);
        this.ws.removeEventListener("error", onError);
      };
      this.ws.addEventListener("open", onOpen);
      this.ws.addEventListener("error", onError);
    });

    this.ws.addEventListener("message", (event) => this.#handleMessage(event));
    this.ws.addEventListener("close", () => {
      this.closed = true;
      for (const entry of this.pending.values()) {
        clearTimeout(entry.timer);
        entry.reject(new Error(`CDP 连接已关闭：${entry.method}`));
      }
      this.pending.clear();
    });
    return this;
  }

  /** 订阅一个 CDP 事件，返回取消订阅函数。 */
  on(event, handler) {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event).add(handler);
    return () => this.off(event, handler);
  }

  off(event, handler) {
    this.handlers.get(event)?.delete(handler);
  }

  /** 发送 CDP 命令，返回 result 的 Promise。 */
  send(method, params = {}, { timeoutMs = this.defaultTimeoutMs, sessionId } = {}) {
    if (!this.ws || this.closed) {
      return Promise.reject(new Error(`CDP 连接不可用，无法发送 ${method}`));
    }
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP 命令超时（${timeoutMs}ms）：${method}`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer, method });
      try {
        this.ws.send(JSON.stringify(payload));
      } catch (error) {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(error);
      }
    });
  }

  close() {
    if (!this.ws) return;
    this.closed = true;
    try {
      this.ws.close();
    } catch {
      // 忽略关闭异常。
    }
  }

  #handleMessage(event) {
    let message;
    try {
      const raw = typeof event.data === "string" ? event.data : Buffer.from(event.data).toString("utf8");
      message = JSON.parse(raw);
    } catch {
      return;
    }
    if (message.id != null) {
      const entry = this.pending.get(message.id);
      if (!entry) return;
      this.pending.delete(message.id);
      clearTimeout(entry.timer);
      if (message.error) {
        entry.reject(new Error(`${entry.method}: ${message.error.message} (code ${message.error.code})`));
      } else {
        entry.resolve(message.result);
      }
      return;
    }
    if (!message.method) return;
    const listeners = this.handlers.get(message.method);
    if (!listeners) return;
    for (const listener of [...listeners]) {
      try {
        listener(message.params, message);
      } catch {
        // 事件回调里的异常不能影响 CDP 主循环。
      }
    }
  }
}

/**
 * 在页面里执行一段表达式并返回值。
 * 页面内抛出的异常会被转成 Node 侧的 Error，便于等待逻辑重试。
 */
export async function evaluate(
  cdp,
  expression,
  { timeoutMs = 20000, awaitPromise = true, returnByValue = true } = {},
) {
  const result = await cdp.send(
    "Runtime.evaluate",
    {
      expression,
      awaitPromise,
      returnByValue,
      userGesture: true,
      includeCommandLineAPI: false,
      allowUnsafeEvalBlockedByCSP: true,
    },
    { timeoutMs },
  );
  if (result.exceptionDetails) {
    const details = result.exceptionDetails;
    const description = details.exception?.description || details.text || "unknown";
    throw new Error(`页面内执行失败：${String(description).slice(0, 400)}`);
  }
  return result.result?.value;
}

/**
 * 轮询一段返回真值的表达式。
 * onPoll 在每次轮询后调用（默认做节流），可用于在 rAF 被节流时用截图驱动一帧。
 * 注意：导航过程中执行上下文会被销毁，evaluate 抛错属于正常现象，继续重试。
 */
export async function waitForTruthy(
  cdp,
  expression,
  { timeoutMs = 20000, intervalMs = 200, onPoll = null } = {},
) {
  const started = Date.now();
  let lastValue = null;
  let lastError = null;
  while (Date.now() - started < timeoutMs) {
    try {
      lastValue = await evaluate(cdp, expression, { timeoutMs: Math.min(10000, timeoutMs) });
      if (lastValue) return { ok: true, value: lastValue, elapsedMs: Date.now() - started };
    } catch (error) {
      lastError = error;
    }
    if (onPoll) {
      try {
        await onPoll();
      } catch {
        // 驱动帧失败不影响整体等待。
      }
    }
    await delay(intervalMs);
  }
  return { ok: false, value: lastValue, error: lastError, elapsedMs: Date.now() - started };
}

/** 导航并等待 load 完成（同时校验 URL 已切换，避免读到旧页面）。 */
export async function navigate(cdp, url, { timeoutMs = 30000 } = {}) {
  const result = await cdp.send("Page.navigate", { url }, { timeoutMs: 15000 });
  if (result?.errorText) throw new Error(`导航失败（${url}）：${result.errorText}`);
  const expected = JSON.stringify(url);
  const ready = await waitForTruthy(
    cdp,
    `document.readyState === "complete" && location.href === ${expected}`,
    { timeoutMs, intervalMs: 150 },
  );
  if (!ready.ok) {
    throw new Error(
      `页面加载超时：${url}（最后错误：${ready.error?.message || "未知"}）`,
    );
  }
  return result;
}

/** 页面内点击：先滚动到可见位置，再触发 el.click()。返回元素信息。 */
export async function clickSelector(cdp, selector, { timeoutMs = 10000 } = {}) {
  const sel = JSON.stringify(selector);
  return evaluate(
    cdp,
    `(() => {
      const el = document.querySelector(${sel});
      if (!el) return { found: false, selector: ${sel} };
      const info = {
        found: true,
        selector: ${sel},
        tag: el.tagName,
        id: el.id || null,
        text: (el.textContent || "").trim().slice(0, 40),
      };
      try { el.scrollIntoView({ block: "center", inline: "center" }); } catch (error) {}
      el.click();
      return info;
    })()`,
    { timeoutMs },
  );
}

/** 截图并写入文件；返回字节数。调用本身会驱动一次合成帧。 */
export async function captureScreenshot(cdp, filePath, { format = "png", timeoutMs = 20000 } = {}) {
  const result = await cdp.send(
    "Page.captureScreenshot",
    { format, fromSurface: true, captureBeyondViewport: false },
    { timeoutMs },
  );
  if (!result?.data) throw new Error("Page.captureScreenshot 没有返回数据");
  const buffer = Buffer.from(result.data, "base64");
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, buffer);
  return { bytes: buffer.length };
}
