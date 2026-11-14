/* Character definition: 宿傩 (blaze). Loaded before game.js. */
(function (registry) {
  "use strict";
  registry.register({
  "id": "blaze",
  "index": "01",
  "name": "宿傩",
  "en": "SUKUNA",
  "glyph": "呪",
  "element": "咒",
  "role": "近战 / 诅咒",
  "roleShort": "近战",
  "style": "melee",
  "tagline": "以「解」与「捌」切开距离，在伏魔御厨子中收割一切。",
  "trait": "解与捌 · 伏魔御厨子",
  "mechanic": "黑闪 · 咒术 × 近战",
  "difficulty": 3,
  "palette": {
    "light": "#ffe8da",
    "hot": "#ff8d68",
    "color": "#e63f53",
    "deep": "#4d0715",
    "rgb": "230, 63, 83"
  },
  "stats": {
    "maxHp": 255,
    "speed": 208,
    "radius": 28,
    "damage": 15,
    "attackCooldown": 0.98,
    "windup": 0.2,
    "recover": 0.16,
    "reach": 34
  },
  "meter": {
    "label": "咒力",
    "max": 100,
    "gain": 11,
    "regen": 5.5,
    "isCursedEnergy": true
  },
  "passive": {
    "name": "诅咒之王",
    "desc": "咒力随时间恢复，受到伤害时额外积累咒力。近战与「解」同时命中会触发黑闪；咒力满格时展开生得领域。",
    "meta": "咒力再生↑",
    "glyph": "王"
  },
  "attack": {
    "name": "捌",
    "desc": "近身挥出针对咒力的斩击「捌」，命中积累咒力并造成击退。",
    "meta": "15 伤害",
    "glyph": "捌"
  },
  "tactical": {
    "name": "解",
    "desc": "距离较远时消耗 15 咒力射出飞行斩击「解」，将斩击送到目标面前。",
    "meta": "15 咒力 · 冷却 2.8s",
    "cooldown": 2.8,
    "cost": 15,
    "glyph": "解",
    "chant": [
      "解"
    ],
    "castTime": 0.28
  },
  "ultimate": {
    "name": "竈·開",
    "desc": "咒力达到 55 时自动消耗 30 咒力射出火焰箭矢，造成 24 点伤害。",
    "meta": "30 咒力 · 24 伤害",
    "glyph": "竈",
    "cost": 30,
    "threshold": 55,
    "cooldown": 8,
    "chant": [
      "竈",
      "開"
    ],
    "castTime": 0.62
  },
  "counter": {
    "name": "穿血",
    "desc": "在五条悟的黄昏仪式中射出穿血，试图贯穿赫来阻止苍赫交叠。但苍的强化引力大概率会将穿血吸入并消解。",
    "meta": "拦截 · 大概率被苍吸收",
    "glyph": "血"
  },
  "domain": {
    "name": "伏魔御厨子",
    "desc": "展开生得领域伏魔御厨子，以 0.18 秒一轮的超高频无限斩击持续切割目标，并叠加全屏斩痕与震屏。",
    "meta": "领域 · 0.18s 斩击",
    "glyph": "厨",
    "type": "shrine",
    "duration": 4.8,
    "chant": ["领域展开", "伏魔御厨子"],
    "castTime": 1.05,
    "interval": 0.18,
    "intensity": 1.45
  },
  "mobility": 1.24,
  "fx": {
    "impactScale": 1.3,
    "domainIntensity": 1.45
  },
  "summon": {
    "id": "mahoraga",
    "threshold": 0.5,
    "chimeraId": "chimera"
  }
});
})(window.BallArena);
