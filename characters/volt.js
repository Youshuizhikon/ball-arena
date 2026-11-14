/* Character definition: Saber (volt). Loaded before game.js. */
(function (registry) {
  "use strict";
  registry.register({
  "id": "volt",
  "index": "04",
  "name": "Saber",
  "en": "SABER",
  "glyph": "剑",
  "element": "风",
  "role": "近战 / 圣剑",
  "roleShort": "剑士",
  "style": "melee",
  "tagline": "以风王结界隐藏真名，在解放圣剑的一刻让胜负失去意义。",
  "trait": "风王结界 · 魔力放出 · 誓约胜利之剑",
  "mechanic": "剑击 · 风刃 · 圣剑解放",
  "difficulty": 3,
  "palette": {
    "light": "#fffdf3",
    "hot": "#ffe08a",
    "color": "#6f9bff",
    "deep": "#132a66",
    "rgb": "111, 155, 255"
  },
  "stats": {
    "maxHp": 260,
    "speed": 185,
    "radius": 24,
    "damage": 14,
    "attackCooldown": 0.82,
    "windup": 0.2,
    "recover": 0.12,
    "reach": 32
  },
  "meter": {
    "label": "圣剑",
    "max": 4,
    "gain": 1
  },
  "passive": {
    "name": "风王结界",
    "desc": "隐藏剑身的真名。每第 3 次剑击释放一道风刃，额外造成 8 点伤害并留下风痕。",
    "meta": "每 3 次剑击 · 风刃",
    "glyph": "风"
  },
  "attack": {
    "name": "黄金剑",
    "desc": "以被风包裹的黄金剑连续斩击，命中积攒圣剑充能。",
    "meta": "14 伤害",
    "glyph": "剑"
  },
  "tactical": {
    "name": "魔力放出",
    "desc": "瞬间爆发魔力突进，以风压与剑锋撞开目标，造成伤害并短暂减速。",
    "meta": "突进 · 减速",
    "cooldown": 5.5,
    "glyph": "放"
  },
  "ultimate": {
    "name": "誓约胜利之剑",
    "desc": "圣剑充能达到 4 层后解放真名，向前释放贯穿战场的黄金光炮，造成巨额伤害并短暂眩晕。",
    "meta": "4 层圣剑 · 黄金光炮",
    "glyph": "圣"
  },
  "mobility": 1.26,
  "fx": {
    "impactScale": 1.12,
    "domainIntensity": 1
  }
});
})(window.BallArena);
