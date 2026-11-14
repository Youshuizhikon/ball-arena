/* Character definition: 魔虚罗 (mahoraga). Summoned by Sukuna below 50% HP. */
(function (registry) {
  "use strict";

  registry.register({
    id: "mahoraga",
    index: "07",
    name: "魔虚罗",
    en: "MAHORAGA",
    glyph: "卍",
    element: "式神",
    role: "召唤 / 近战",
    roleShort: "式神",
    style: "melee",
    summonOnly: true,
    summonType: "guardian",
    tagline: "以退魔之剑斩断术式，在轮盘转动中适应一切攻击。",
    trait: "适应 · 退魔之剑 · 世界斩",
    mechanic: "召唤物 · 与宿傩共斩",
    difficulty: 4,
    mobility: 1.15,
    palette: {
      light: "#fff8df",
      hot: "#ffd27a",
      color: "#d9a43f",
      deep: "#24313a",
      rgb: "255, 210, 120",
    },
    stats: {
      maxHp: 300,
      speed: 160,
      radius: 42,
      damage: 16,
      attackCooldown: 1.08,
      windup: 0.24,
      recover: 0.18,
      reach: 46,
    },
    meter: { label: "适应", max: 100, gain: 5, regen: 2, isCursedEnergy: false },
    passive: {
      name: "适应",
      desc: "每次受到伤害都会积累适应层数，逐步降低后续伤害；轮盘会记录宿傩面对的攻击。",
      meta: "受击适应 · 减伤",
      glyph: "适",
    },
    attack: {
      name: "退魔之剑",
      desc: "挥动巨大的退魔之剑，以宽阔斩击同时切开前方目标。",
      meta: "16 伤害 · 大范围",
      glyph: "剑",
    },
    tactical: {
      name: "轮盘适应",
      desc: "转动法轮，获得护盾并清除减速；随后短时间提高适应效率。",
      meta: "护盾 · 适应",
      cooldown: 8,
      glyph: "轮",
    },
    ultimate: {
      name: "世界斩",
      desc: "锁定远处的敌人，挥出横跨战场的世界斩，造成高额伤害和强震屏。",
      meta: "世界斩 · 14 伤害",
      cooldown: 10,
      glyph: "斩",
    },
    behavior: {
      summon: true,
      synergyWith: "blaze",
      chimeraId: "chimera",
      chimeraThreshold: 0.55,
      aiRange: 120,
    },
  });
})(window.BallArena);
