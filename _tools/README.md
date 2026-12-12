# Ball Arena 回归验证工具

零依赖（只用 Node 内置模块）的一键回归脚本：用 headless Edge + 原生 CDP 打开 `index.html`，
在 **2 个视口 × 4 个模式** 下等待页面就绪、截图、采集运行时指标，最后写出一份可机器读取的
`report.json`。

```bash
node _tools/verify.mjs                    # 跑 desktop + mobile 全部模式
node _tools/verify.mjs --only desktop     # 只跑桌面视口
node _tools/verify.mjs --json             # 只输出 JSON（report.json 的完整内容）
```

需要 Node >= 22（脚本用了全局 `WebSocket` / `fetch`），不需要 `npm install`。

---

## 选项

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `--url <url>` | `file:///C:/Users/Lenovo/Documents/deepseek-harness/default-workspace/ball-arena/index.html?seed=9001` | 页面地址，支持任意 `file://` / `http://` 地址 |
| `--out <dir>` | `_tools/out` | 截图与 `report.json` 的输出目录（相对路径按当前工作目录解析） |
| `--only <list>` | 两个视口 | 只跑指定视口：`desktop`、`mobile`，可用逗号分隔 |
| `--json` | 关 | 只输出一行 JSON（= `report.json` 的内容），不打印人类可读摘要 |
| `--port <port>` | `9333` | 首选远程调试端口；仍会依次回退到 `9334`、`9335` |
| `--edge <path>` | `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` | 浏览器可执行文件 |
| `--timeout <ms>` | `20000` | 单个模式等待就绪的超时（battle 按任务要求为 20s） |
| `--force-frames` | 关 | 等待期间每 4s 截一张 16×16 小图强制驱动一帧；仅当确认环境冻结了 rAF、页面完全不推进时才用 |

**退出码**：`0` = 所有检查通过；`1` = 任一检查失败或发生致命错误（启动不了浏览器、全部模式都跑不起来等）。
警告（`warnings`）不影响退出码。

---

## 它到底检查了什么

| 视口 | 尺寸 | deviceScaleFactor | mobile |
| --- | --- | --- | --- |
| desktop | 1440×1000 | 1 | false |
| mobile | 390×844 | 2 | true |

每个视口依次跑四个模式：

| 模式 | 进入方式 | 就绪判定 |
| --- | --- | --- |
| `battle` | 重新加载 `--url`（先 `about:blank` 再导航，确保是干净的新页面） | `#statusText` 出现 `交战 / 领域 / 决胜 / 获胜 / 回合结束` 之一（最多等 20s） |
| `pve` | 点击 `#pveBtn` | `body.is-pve` + `#pveDock` 不再 `hidden` + `#pveState` 出现「角色 · 状态」 |
| `training` | 点击 `#trainingBtn` | `#statusText` 出现「训练场」 |
| `codex` | 点击技能图鉴入口（依次尝试 `#codexBtn`、`a[aria-label='查看技能图鉴']`、`a[aria-label*='图鉴']`、`a[href='#codex']`…，最后用文字「图鉴」兜底） | `#codex` 滚入视口 + `#codexRoster` 有条目 + `#codexDetail` 有内容，且 `location.hash === "#codex"` |

每个模式还会采集并检查：

1. **未捕获 JS 异常**：`Runtime.exceptionThrown` 条数 + 首条摘要；
2. **console.error**：`Runtime.consoleAPICalled` 中 `type === "error"` 的条数 + 首条摘要；
   （浏览器日志里的 `Log.entryAdded` error 不判失败，只记 `warnings`，例如资源 404）
3. **横向溢出**：`document.documentElement.scrollWidth > innerWidth`;
4. **WebGL2 后处理层**：`#fxCanvas` 是否存在、是否 `hidden`、`getContext("webgl2")` 是否可用、
   `gl.getError()` 是否为 0、上下文是否丢失；
5. **关键元素可见性**：`.stage`、`#redPanel`、`#bluePanel`，`pve` 模式额外检查 `#pveDock`；
6. **截图**：每个模式一张 `<viewport>-<mode>.png`，截图本身也会驱动一帧。

---

## 输出

```
_tools/out/
  desktop-battle.png
  desktop-pve.png
  desktop-training.png
  desktop-codex.png
  mobile-battle.png
  mobile-pve.png
  mobile-training.png
  mobile-codex.png
  report.json
```

`report.json` 顶层结构：

```jsonc
{
  "startedAt": "ISO 时间",
  "url": "页面地址",
  "ok": true,                       // 全部检查是否通过
  "browser": { "path": "...", "headless": true, "port": 9333, "reused": false },
  "environment": { "webgl2": true, "webgl1": true, "renderer": "ANGLE (…SwiftShader…)" },
  "options": { "out": "...", "only": ["desktop", "mobile"], "readinessTimeoutMs": 20000, "forceFrames": false },
  "summary": { "total": 8, "passed": 8, "failed": 0, "skipped": 0 },
  "durationMs": 245900,
  "results": [ /* 每个「视口 × 模式」一条，见下 */ ]
}
```

`results[]` 中每一条：

```jsonc
{
  "startedAt": "ISO",
  "url": "...",
  "viewport": "desktop",
  "mode": "battle",
  "ok": true,
  "skipped": false,
  "issues": [],          // 检查失败项，非空 => ok=false => 退出码 1
  "warnings": [],        // 告警项，不影响退出码
  "metrics": {
    "scrollWidth": 1440,
    "innerWidth": 1440,
    "glError": 0,
    "fxHidden": false,
    "exceptions": 0,
    "consoleErrors": 0,
    "logErrors": 0,
    // 附带排查信息
    "innerHeight": 1000,
    "statusText": "AI 正在交战",
    "pveState": "宿傩 · 准备",
    "bodyClasses": "...",
    "hash": "",
    "elements": { ".stage": { "exists": true, "visible": true }, "#redPanel": {}, "..." : {} },
    "fxExists": true, "glAvailable": true, "glContextLost": false,
    "readyMs": 11771, "navigationMs": 10279, "screenshotMs": 4224, "metricsMs": 5,
    "screenshotBytes": 947699
  },
  "ready": { "ok": true, "elapsedMs": 11771, "observed": { /* 最后观测到的页面状态 */ } },
  "screenshot": "desktop-battle.png",
  "durationMs": 27900
}
```

`issues[]` / `warnings[]` 的元素形如 `{ "check": "horizontal-overflow", "message": "文档横向溢出：scrollWidth=390 > innerWidth=390 …" }`。

---

## 设计要点 / 为什么这样做

- **不用固定 sleep**：所有就绪判断都是轮询 `Runtime.evaluate` 读取页面真实状态（`#statusText`、
  `#pveState`、`#codexDetail` 等），直到匹配或超时。等待期间页面内并不会被注入任何代码。
- **截图即驱动帧**：每次检查结束都会调一次 `Page.captureScreenshot`，它本身会驱动合成器产出一帧；
  之后才读取指标，避免“还没渲染就断言”。
- **慢环境不算回归失败**：
  - SwiftShader 软件渲染下 3 秒倒计时可能要 20~40s 真实时间。`battle` 如果第一次 20s 超时，
    但观测到 `#calloutTitle` / `#timer` 在变化（说明游戏确实在推进），会**自动延长一次**
    并记一条 `slow-environment` warning，而不是直接判失败；
  - `pve` 只把「进入 PvE + 控制台展开 + 面板已填充」当作就绪，倒计时是否已经结束到「战斗中」
    只记 `pve-battle-phase` warning；
  - 当前环境不支持 WebGL2 时，`#fxCanvas` 相关失败降级为 warning（指标照常记录）。
- **失败不中断**：单个模式抛错只写入该条的 `issues`，继续跑后面的模式；浏览器启动失败、
  CDP 连接断开等致命错误才会提前结束。
- **端口占用**：先探测 9333；若已被监听则尝试复用该端口上已存在的 page target；复用不了就换
  9334 / 9335，并各自用独立的临时 `--user-data-dir`。
- **进程与临时目录清理**：结束时先 `proc.kill()`，必要时用 `taskkill /T /F` 兜底杀子进程，
  并删除 `%TEMP%\ballarena-verify-*`（带重试）；若复用了外部浏览器则不会关闭它。
- **浏览器参数**：任务要求的
  `--headless=new --use-angle=swiftshader --enable-webgl --ignore-gpu-blocklist
  --autoplay-policy=no-user-gesture-required --disable-crash-reporter --hide-scrollbars
  --no-first-run --remote-debugging-port=… --user-data-dir=…`，
  额外加了 `--enable-unsafe-swiftshader`（新版 Chromium 允许软件 WebGL 需要它）、
  `--remote-allow-origins=*`、`--disable-background-timer-throttling` 等无头稳定性参数，以及 `--mute-audio`。

---

## 已知限制

- **性能**：软件渲染下整套 matrix 大约需要 3~5 分钟（一次 battle 的倒计时就要 20~40s）。
  如果只想快速回归，先用 `--only desktop`。
- **`codex` 入口依赖 UI**：如果页面改到找不到任何稳定入口，该模式会标记 `skipped: true`（不算失败），
  同时尽力用 `#codex` 锚点滚过去截图；此时 `warnings` 里会说明尝试过哪些选择器。
- **指标读取会创建/复用 WebGL 上下文**：`gl.getError()` 只能通过 `getContext()` 拿到上下文才能读；
  如果游戏已经创建了 `#fxCanvas` 的上下文，这里会复用它，不会影响渲染结果。
- **截图是真实渲染结果**，不是 DOM 快照；WebGL 层是否出现在图里取决于环境是否支持 WebGL2
  （`environment.webgl2` 会在报告里写明）。

---

## 目录结构

```
_tools/
  verify.mjs        # 主入口：参数、流程、检查、报告
  lib/cdp.mjs       # 可复用的小工具：端口探测 / target 发现 / CDP 会话 / evaluate / 截图
  README.md         # 本文件
  out/              # 运行产物（已 gitignore）
```
