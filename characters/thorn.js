/* Character definition: 翠棘 (thorn). Loaded before game.js. */
(function (registry) {
  "use strict";
  registry.register({
  "id": "thorn",
  "index": "03",
  "name": "翠棘",
  "en": "THORN",
  "glyph": "棘",
  "element": "森",
  "role": "近战 / 坦克",
  "roleShort": "近战",
  "style": "melee",
  "tagline": "把每一次受到的伤害，都变成扎回去的荆棘。",
  "trait": "荆棘反伤 · 森罗棘阵",
  "difficulty": 1,
  "palette": {
    "light": "#f0ffe4",
    "hot": "#a7f285",
    "color": "#61df8f",
    "deep": "#125239",
    "rgb": "97, 223, 143"
  },
  "stats": {
    "maxHp": 285,
    "speed": 174,
    "radius": 30,
    "damage": 14,
    "attackCooldown": 1.22,
    "windup": 0.28,
    "recover": 0.2,
    "reach": 31
  },
  "meter": {
    "label": "荆棘",
    "max": 4
  },
  "passive": {
    "name": "荆棘甲",
    "desc": "受到的伤害降低 10%，近战攻击者会被荆棘反伤 4 点。",
    "meta": "减伤 10%",
    "glyph": "甲"
  },
  "attack": {
    "name": "棘刺横扫",
    "desc": "以带刺的藤蔓横扫近身目标，攻击范围略宽。",
    "meta": "14 伤害",
    "glyph": "刺"
  },
  "tactical": {
    "name": "孢壳",
    "desc": "生命值低于 80% 时展开孢壳，获得 28 点护盾，持续 4.5 秒。",
    "meta": "冷却 8s",
    "cooldown": 8,
    "glyph": "壳"
  },
  "ultimate": {
    "name": "森罗棘阵",
    "desc": "荆棘叠满 4 层时引爆棘阵，定身目标 0.8 秒并造成 20 点伤害。",
    "meta": "20 伤害 · 定身",
    "glyph": "森"
  },
  "mobility": 1.22,
  "fx": {
    "impactScale": 1.05,
    "domainIntensity": 1
  }
});
})(window.BallArena);
