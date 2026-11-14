# 架构说明

当前项目仍是“原生 Canvas + 经典脚本”的浏览器游戏，但核心依赖方向已经开始收敛。

## 分层

```text
core.js
  EventBus / seeded RNG / settings

game.js
  simulation: world, fighters, AI, abilities, projectiles, domains
  canvas renderer
  DOM HUD / input / modals

vfx-director.js
  postFX + GPU particles + Pixi foreground

sfx.js
  Howler samples + WebAudio procedural fallback
```

目标依赖方向：

```text
simulation -> core events -> render / vfx / audio / ui
```

模拟层不应直接依赖 Pixi、Howler 或 DOM。

## 事件总线

`BallArenaCore.bus` 是跨层通信入口。当前关键事件：

| 事件 | 载荷 | 消费者 |
| --- | --- | --- |
| `combat:hit` | `target/source/kind/amount` | VFX、音效 |
| `combat:swing` | `me/target/charId/angle` | Pixi 剑弧、音效 |
| `ability:cast` | `ability/caster/target/...` | Pixi、GPU、音效 |

事件历史只保存类型和时间，避免长期持有角色对象引用。

新增表现或音效时，优先订阅事件，不要直接写进 `damageFighter` / `performSlash`。

## 固定时间步

主循环使用 `FIXED_STEP = 1 / 60`：

- 战斗和倒计时以固定步长推进，避免设备帧率影响结果。
- 倍速只改变 accumulator 的输入，不改变单步大小。
- 暂停、弹窗和顿帧仍冻结模拟。
- 结算阶段继续使用真实时间，让自动进入下一回合的节奏不变。

## 随机

`BallArenaCore.rng` 是 mulberry32 可播种 RNG：

- 默认从 URL `?seed=12345` 读取，否则使用 crypto 随机种子。
- `game.js` 的战斗与表现随机已经切换到该 RNG。
- 外部库内部仍有少量视觉随机，不影响模拟层。
- 后续可以把“模拟随机”和“纯视觉随机”彻底拆成两个 RNG。

## VFX Director

`vfx-director.js` 统一持有：

1. WebGL2 后处理
2. WebGL2 GPU 粒子
3. PixiJS + GSAP 前景特效

游戏代码只调用 Director：

```js
vfx.burst(...)
vfx.excalibur(...)
vfx.setEnabled(...)
vfx.render(...)
```

Director 自己把事件映射到具体后端；任一 WebGL 后端不可用时自动跳过。

## 设置

`BallArenaCore.settings` 负责本地持久化，目前用于：

- 后处理/特效开关
- 战斗音效开关

保留旧 `localStorage` key 的读取兼容。

## 下一步

- 把 `game.js` 继续拆成 `sim / render / ui / input` 四个模块。
- 把技能行为从 `charId` 分支迁到技能注册表。
- 增加无头模拟测试和固定 seed 回放。
- 用 esbuild 打包 IIFE，继续支持 `file://`。
