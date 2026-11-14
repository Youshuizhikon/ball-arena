/* Character definition: 苍银 (aegis). Loaded before game.js. */
(function (registry) {
  "use strict";
  registry.register({
  "id": "aegis",
  "index": "06",
  "name": "苍银",
  "en": "AEGIS",
  "glyph": "盾",
  "element": "光",
  "role": "近战 / 守护",
  "roleShort": "近战",
  "style": "melee",
  "tagline": "举起白银之盾接下所有攻击，再用一次盾击把战场推回去。",
  "trait": "白银壁垒 · 圣盾冲击",
  "difficulty": 1,
  "palette": {
    "light": "#ffffff",
    "hot": "#f4e6b8",
    "color": "#c7d7f1",
    "deep": "#4e5f82",
    "rgb": "199, 215, 241"
  },
  "stats": {
    "maxHp": 300,
    "speed": 178,
    "radius": 30,
    "damage": 13,
    "attackCooldown": 1.2,
    "windup": 0.3,
    "recover": 0.2,
    "reach": 31
  },
  "meter": {
    "label": "圣盾",
    "max": 5
  },
  "passive": {
    "name": "白银壁垒",
    "desc": "受到的伤害降低 12%，开场自带 20 点护盾。",
    "meta": "减伤 12%",
    "glyph": "壁"
  },
  "attack": {
    "name": "盾击",
    "desc": "挥舞塔盾砸击目标，势大力沉。",
    "meta": "13 伤害",
    "glyph": "盾"
  },
  "tactical": {
    "name": "光明壁垒",
    "desc": "生命值低于 80% 时展开壁垒，获得 35 点护盾。",
    "meta": "冷却 7.5s",
    "cooldown": 7.5,
    "glyph": "垒"
  },
  "ultimate": {
    "name": "圣盾冲击",
    "desc": "圣盾叠满 5 层时释放冲击波，造成 22 点伤害，回复 22 点生命并获得 15 点护盾。",
    "meta": "22 伤害 · 回复",
    "glyph": "圣"
  },
  "mobility": 1.2,
  "fx": {
    "impactScale": 1.05,
    "domainIntensity": 1
  }
});
})(window.BallArena);
