/* Character definition: 黄泉 / Acheron (umbra). Loaded before game.js. */
(function (registry) {
  "use strict";
  registry.register({
  "id": "umbra",
  "index": "05",
  "name": "黄泉",
  "en": "ACHERON",
  "glyph": "泉",
  "element": "雷",
  "role": "虚无 / 爆发",
  "roleShort": "虚无",
  "style": "melee",
  "tagline": "残梦积满九层，一刀落下时，连黄泉也为之寂静。",
  "trait": "残梦 · 八雷飞渡 · 一刀缭断",
  "mechanic": "残梦叠层 · 虚无易伤 · 终结技",
  "difficulty": 4,
  "palette": {
    "light": "#fff1fb",
    "hot": "#ff6a96",
    "color": "#b45cff",
    "deep": "#19052f",
    "rgb": "180, 92, 255"
  },
  "stats": {
    "maxHp": 290,
    "speed": 212,
    "radius": 25,
    "damage": 15,
    "attackCooldown": 0.86,
    "windup": 0.18,
    "recover": 0.13,
    "reach": 34
  },
  "meter": {
    "label": "残梦",
    "max": 9,
    "start": 5,
    "gain": 0,
    "regen": 0,
    "isCursedEnergy": false
  },
  "energy": {
    "max": 100,
    "start": 50,
    "regen": 9,
    "basicRestore": 11,
    "enhancedCost": 22,
    "skillCost": 38
  },
  "passive": {
    "name": "红叶时雨，如雨如水",
    "desc": "开局自带 5 层「残梦」和 50 点能量，能量随时间与普通普攻回复。普通普攻不叠残梦；强化普攻消耗 22 能量并叠 1 层；八雷飞渡消耗 38 能量并回复 3 层。残梦满 9 层时释放非领域终结技。残梦护体使受到的伤害降低 10%，命中被「虚无」标记的敌人会额外提高伤害。",
    "meta": "残梦叠层 · 能量循环 · 减伤10%",
    "glyph": "梦"
  },
  "attack": {
    "name": "三途枯榷",
    "desc": "普通普攻不消耗能量、不叠残梦，出刀回复 11 能量；能量足够时可转为强化普攻，消耗 22 能量、造成更高伤害并叠 1 层残梦。",
    "meta": "普通回复能量 · 强化叠残梦",
    "glyph": "三"
  },
  "tactical": {
    "name": "八雷飞渡",
    "desc": "消耗 38 能量化作雷光掠过目标，造成雷击并施加 3 秒「虚无」：目标受到的伤害提高 10%，同时回复 3 层残梦并获得 19 点护盾。",
    "meta": "38 能量 · 回复3残梦",
    "cooldown": 3.6,
    "cost": 0,
    "glyph": "雷"
  },
  "ultimate": {
    "name": "残梦尽染，一刀缭断",
    "desc": "九层残梦尽数绽放。将敌人钉在镜头中央，自身化作红白刀影，从四周交叠斩落；最后升起红色光球，膨胀、碎裂并引爆虚无标记。",
    "meta": "九层残梦 · 非领域终结技",
    "cost": 1,
    "threshold": 9,
    "cooldown": 0,
    "chant": ["残梦尽染", "一刀缭断"],
    "castTime": 0.9,
    "glyph": "断"
  },
  "mobility": 1.32,
  "fx": {
    "impactScale": 1.16,
    "domainIntensity": 1.2
  }
});
})(window.BallArena);
