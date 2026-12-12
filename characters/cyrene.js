/* Character definition: 昔涟 / Cyrene (cyrene). Loaded before game.js. */
(function (registry) {
  "use strict";
  registry.register({
  "id": "cyrene",
  "index": "06",
  "name": "昔涟",
  "en": "CYRENE",
  "glyph": "涟",
  "element": "冰",
  "role": "远程 / 输出",
  "roleShort": "输出",
  "style": "ranged",
  "tagline": "把千万次轮回写进涟漪，让每一朵记忆的花都开成刀。",
  "trait": "追忆 · 残响花海 · 忆灵",
  "mechanic": "追忆层数 · 冰晶回响 · 忆灵协战",
  "difficulty": 3,
  "palette": {
    "light": "#fff4fb",
    "hot": "#ffb3e0",
    "color": "#c79bff",
    "deep": "#2e1245",
    "rgb": "199, 155, 255",
    "ice": "#9fe0ff"
  },
  "stats": {
    "maxHp": 265,
    "speed": 188,
    "radius": 24,
    "damage": 13,
    "attackCooldown": 0.92,
    "windup": 0.2,
    "recover": 0.14,
    "reach": 30,
    "projectileSpeed": 430
  },
  "meter": {
    "label": "追忆",
    "max": 9,
    "gain": 1
  },
  "passive": {
    "name": "往昔的涟漪",
    "desc": "每次命中累积「追忆」。每累积 3 层，下一次技能会附带一次冰晶回响，额外造成真实伤害。",
    "meta": "每 3 层 · 冰晶回响",
    "glyph": "忆"
  },
  "attack": {
    "name": "诗行",
    "desc": "将记忆凝成冰蓝色的诗行射向目标，命中处炸开一圈冰晶涟漪。",
    "meta": "13 伤害 · 冰弹",
    "glyph": "诗"
  },
  "tactical": {
    "name": "残响·花海",
    "desc": "在目标区域引爆记忆花海，持续绽放 4 秒，对范围内的敌人反复造成冰属性伤害。",
    "meta": "花海 · 持续伤害",
    "cooldown": 7.5,
    "cost": 3,
    "chant": ["盛开吧", "残响的花海"],
    "castTime": 0.62,
    "glyph": "海"
  },
  "guard": {
    "name": "记忆冲击",
    "desc": "向四周炸开一圈冰晶冲击，对近身的敌人造成伤害并把他们推开。",
    "meta": "范围伤害 · 击退",
    "cooldown": 7,
    "glyph": "冲"
  },
  "ultimate": {
    "name": "诗的「。」誓约的「∞」",
    "desc": "追忆叠满 9 层后召唤忆灵「迷迷」。记忆花海在全场绽放，三段真实伤害接连落下，忆灵持续向最近的敌人射出记忆光束。",
    "meta": "9 层追忆 · 忆灵",
    "threshold": 9,
    "cost": 9,
    "cooldown": 0,
    "chant": ["诗的句点", "誓约的无限"],
    "castTime": 0.9,
    "glyph": "∞"
  },
  "mobility": 1.18,
  "fx": {
    "impactScale": 1.06,
    "domainIntensity": 1
  }
});
})(window.BallArena);
