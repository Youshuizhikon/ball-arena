/* Character definition: 训练木桩 (dummy). Loaded before game.js. */
(function (registry) {
  "use strict";
  registry.register({
  "id": "dummy",
  "index": "--",
  "name": "训练木桩",
  "en": "DUMMY",
  "glyph": "木",
  "element": "无",
  "role": "训练目标",
  "roleShort": "木桩",
  "style": "melee",
  "tagline": "不会反击的目标，用来测试术式、领域、黑闪与苍赫融合。",
  "trait": "无限耐久 · 静止目标",
  "difficulty": 0,
  "palette": {
    "light": "#eef6ff",
    "hot": "#cfe4ff",
    "color": "#9eb6cf",
    "deep": "#2b3a4d",
    "rgb": "158, 182, 207"
  },
  "stats": {
    "maxHp": 9999,
    "speed": 0,
    "radius": 31,
    "damage": 0,
    "attackCooldown": 9,
    "windup": 0.5,
    "recover": 0.3,
    "reach": 0,
    "projectileSpeed": 0
  },
  "meter": {
    "label": "耐久",
    "max": 1
  },
  "passive": {
    "name": "无",
    "desc": "",
    "meta": "",
    "glyph": "·"
  },
  "attack": {
    "name": "无",
    "desc": "",
    "meta": "",
    "glyph": "·"
  },
  "tactical": {
    "name": "无",
    "desc": "",
    "meta": "",
    "cooldown": 9,
    "glyph": "·"
  },
  "ultimate": {
    "name": "无",
    "desc": "",
    "meta": "",
    "glyph": "·"
  },
  "mobility": 1,
  "fx": {
    "impactScale": 1,
    "domainIntensity": 1
  }
});
})(window.BallArena);
