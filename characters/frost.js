/* Character definition: 五条悟 (frost). Loaded before game.js. */
(function (registry) {
  "use strict";
  registry.register({
  "id": "frost",
  "index": "02",
  "name": "五条悟",
  "en": "GOJO",
  "glyph": "悟",
  "element": "咒",
  "role": "远程 / 术式",
  "roleShort": "远程",
  "style": "ranged",
  "tagline": "苍吸引、赫排斥，在无量空处里让对手失去思考的余地。",
  "trait": "苍与赫 · 无量空处",
  "mechanic": "黑闪 · 咒术 × 近战",
  "difficulty": 3,
  "palette": {
    "light": "#effeff",
    "hot": "#9feeff",
    "color": "#58cfff",
    "deep": "#172e91",
    "rgb": "88, 207, 255"
  },
  "stats": {
    "maxHp": 275,
    "speed": 185,
    "radius": 23,
    "damage": 13,
    "attackCooldown": 1.08,
    "windup": 0.3,
    "recover": 0.14,
    "reach": 26,
    "projectileSpeed": 450
  },
  "meter": {
    "label": "咒力",
    "max": 100,
    "gain": 11,
    "regen": 6.0,
    "isCursedEnergy": true
  },
  "passive": {
    "name": "六眼 · 无下限",
    "desc": "六眼提升咒力恢复速度；近身时以咒力拳积攒咒力，消耗少量咒力释放苍。与术式同时命中会触发黑闪。咒力满格时展开领域。",
    "meta": "咒力再生↑",
    "glyph": "眼"
  },
  "attack": {
    "name": "咒力拳",
    "desc": "近身挥出咒力拳，命中后积攒咒力；没有咒力时用近战重新积攒。",
    "meta": "13 伤害 · 近战",
    "glyph": "拳"
  },
  "ranged": {
    "name": "苍",
    "desc": "消耗 2 咒力射出蓝色重力光球「苍」，命中后将目标拉向自己并造成减速；弹道会继续飞行到屏幕外。",
    "meta": "2 咒力 · 冷却 0.5s",
    "cost": 2,
    "cooldown": 0.5,
    "glyph": "苍"
  },
  "tactical": {
    "name": "赫",
    "desc": "消耗 20 咒力释放红色斥力光球「赫」。赫爆发力极强，可以瞄准术式镜壁反弹，从意想不到的角度轰击目标。",
    "meta": "20 咒力 · 冷却 5.5s",
    "cooldown": 5.5,
    "cost": 20,
    "glyph": "赫",
    "chant": [
      "术式反转",
      "赫"
    ],
    "castTime": 0.55
  },
  "ultimate": {
    "name": "虚式·茈",
    "desc": "咒力达到 55 时自动消耗 30 咒力，咏唱四节咒词后射出巨大的纯紫色光球「虚式·茈」，造成 30 点伤害并引发毁灭性爆炸。",
    "meta": "30 咒力 · 30 伤害",
    "glyph": "茈",
    "cost": 30,
    "threshold": 55,
    "cooldown": 9,
    "chant": [
      "九纲",
      "偏光",
      "乌与声明",
      "表里之间"
    ],
    "castTime": 1.25
  },
  "combo": {
    "name": "苍与赫·无限制茈",
    "desc": "苍与赫从两侧同时命中目标后爆发紫色光芒，融合成无限制茈。巨大的紫色虚式会贯穿战场并引发毁灭性爆炸。",
    "meta": "组合技 · 苍 + 赫",
    "glyph": "合"
  },
  "awakening": {
    "name": "位相·黄昏·智慧之瞳",
    "desc": "生命低于 50% 时解锁。射出一枚向前穿透的巨大强化苍，轻微束缚双方但不吸引魔虚罗；再以「位相·菠萝蜜·光之柱」将赫追踪送入苍中，苍赫交叠生成覆盖全屏的无限制茈。自身受到的反噬会因无下限大幅衰减。",
    "meta": "50% HP · 无限制茈",
    "glyph": "瞳"
  },
  "domain": {
    "name": "无量空处",
    "desc": "展开无量空处，以无限信息淹没目标并持续造成伤害；1 秒后封锁未发生领域对抗的对手行动，魔虚罗不受影响。",
    "meta": "领域 · 5s · 行动封锁",
    "glyph": "无",
    "type": "void",
    "duration": 5,
    "chant": ["领域展开", "无量空处"],
    "castTime": 0.95,
    "interval": 0.45,
    "intensity": 1
  },
  "mobility": 1.28,
  "fx": {
    "impactScale": 1.12,
    "domainIntensity": 1
  }
});
})(window.BallArena);
