# 基准测试（D4）

`game.js` 暴露了 `window.BallArenaBench`：不开渲染，直接驱动真实模拟循环，
所以几百个回合可以在几十秒内跑完。

## 用法

在浏览器控制台里：

```js
// 1v1 全角色对阵：6 个角色两两对打，每对 6 局
await BallArenaBench.matrix1v1({ rounds: 6, seed: 21 });

// 3v3 队伍对阵（默认 6 支预设队伍，两两对打）
await BallArenaBench.matrixTeams({ rounds: 4, seed: 22 });

// 单局，便于调试
BallArenaBench.match(["archer"], ["blaze"], 80);

// A/B 开关（关掉 AI 的三个新行为做对照）
BallArenaBench.setTuning({ inertia: false, opening: false, focus: false });
```

返回结构：

```js
{
  "archer>blaze": {
    a: "archer", b: "blaze", rounds: 6,
    wins: 3, losses: 3, timeouts: 0,
    avgSeconds: 11.7, avgHits: 51.8,
    casts: { "archer.hound": 6, "domain.open": 12, ... },
    dmg: { archer: 1539.25, blaze: 1552.4 }
  }
}
```

- `wins` / `losses` 是 **a 方（红方）** 视角。
- `dmg` 按攻击者角色统计（`combat:hit` 的 `source.charId`，含召唤物）。
- `timeouts` 是 80 秒 / 90 秒内没分出胜负的局。
- 每次 `matrix*` 结束会重置到正常对局状态。

## 已知限制

- 每个对阵只跑 6 局，随机波动约 ±10%。**看趋势，不要抠单个数**。
- 两次运行若代码改动影响了随机数消耗，整条随机流会错位，逐项对比会有偏差。
  做 A/B 时保持 `seed` 一致，并把差异大于 10% 的才当信号。
- 3v3 预设队伍固定 6 支，不是全组合（C(6,3)=20 太慢）。

## 测量结果

`rounds=6, seed=21`（1v1），括号内为胜率：

| 角色 | AI 全关 | AI 全开 | 平衡 v1（AI 开） | 平衡 v2（补终极技分支后） |
| --- | --- | --- | --- | --- |
| 宿傩 | 83.3% | 73.3% | 70.0% | 80.0% |
| 五条悟 | 60.0% | 80.0% | 66.7% | 53.3% |
| 红A | 6.7% | 16.7% | 13.3% | 16.7% |
| Saber | 50.0% | 53.3% | 43.3% | 36.7% |
| 黄泉 | 90.0% | 83.3% | 66.7% | 73.3% |
| 昔涟 | 60.0% | 76.7% | 70.0% | 70.0% |

> **注意**：v1 的宿傩 / 五条悟数据不可信 —— 当时 `finishUltimateCast` 还缺 blast/frost 分支，
> 他们的终结技是「扣了咒力但什么都没放」。v2 补上分支后才反映真实强度
> （`sukuna.fire` 5 次、`gojo.purple` 4 次）。

对应文件：

| 文件 | 含义 |
| --- | --- |
| `ai-off.json` | 最早一次（含后续已修的 bug，仅存档） |
| `ai-on.json` | 同上，AI 开启 |
| `clean-ai-off.json` | 修掉「大招记忆跨回合」「红A 战术永不触发」后的干净基线 |
| `clean-ai-on.json` | 干净基线 + A2/A3/C1 |
| `balance-v1.json` | 平衡 v1 之后（宿傩/五条悟终极技仍为空放） |
| `balance-v2.json` | 补上 blaze/frost 终结技分支后的最终数据 |
| `debug-panel.png` | D3 调试面板实拍 |

## 这次测量发现的几个真问题

1. **红A 战术技从未触发** —— `tacticFloor = round(4 × 0.4) = 2`，加上 cost 2，
   要求满 4 层才能放；而满层会触发 `meterReady`，`spendMeter` 又拒绝在
   `meterReady` 时扣费。修法：`AI_RESOURCE_PLANS.archer.tacticFloor = 0.25`。
2. **带领域角色的终结技形同虚设** —— `meterReady` 只在 `domainCd <= 0` 时置位，
   而领域就绪时 AI 永远优先选领域；领域冷却的 14 秒内终结技又因为
   `meterReady === false` 被 `castUltimate` 拒绝。修法：`meterReady` 只看能量是否满，
   领域冷却由 `useDomain` 单独判断。
3. **宿傩 / 五条悟的终结技在 `finishUltimateCast` 里没有分支** ——
   `竈·開` 和 `茈` 从来不会由 AI 释放。修法：补上 `blaze` / `frost` 分支。
4. **`lastUltimateByTeam` 跨回合残留** —— 新回合 `elapsed` 归零，上一回合的时间戳
   使 `elapsed - lastUlt < 1.1` 成立，双方大招被误判为「队友刚交过」而压住。
   修法：`beginRound` 里重置。
5. **宿傩领域并没有 4 倍强** —— 之前纸面推演看错了数值（3 和 7 分属不同领域类型）。
   实测每跳 3 伤 / 0.18s / 4.8s ≈ 80/人，与无量空处 78、无限剑制 69 接近。
   因此只做了温和削弱（interval 0.18 → 0.22）。
6. **红A 实测最弱，而不是最强** —— 名义普攻 DPS 最高（19.2），但它是唯一没有位移的
   近战，会被远程风筝。S5 没有照纸面削它。
