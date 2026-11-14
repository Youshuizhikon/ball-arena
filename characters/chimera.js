/* Character definition: 嵌合兽 (chimera). Summoned by Mahoraga. */
(function (registry) {
  "use strict";

  registry.register({
    id: "chimera",
    index: "08",
    name: "嵌合兽",
    en: "CHIMERA",
    glyph: "嵌",
    element: "式神",
    role: "召唤 / 突袭",
    roleShort: "嵌合",
    style: "melee",
    summonOnly: true,
    summonType: "beast",
    tagline: "由多种兽性嵌合而成的式神，会撕开任何试图逃离的猎物。",
    trait: "嵌合细胞 · 兽性突进",
    mechanic: "召唤物 · 与魔虚罗协同",
    difficulty: 3,
    mobility: 1.3,
    palette: {
      light: "#f3ffe0",
      hot: "#c7ff70",
      color: "#67d64d",
      deep: "#173a25",
      rgb: "130, 235, 105",
    },
    stats: {
      maxHp: 150,
      speed: 195,
      radius: 32,
      damage: 11,
      attackCooldown: 0.82,
      windup: 0.16,
      recover: 0.12,
      reach: 36,
    },
    meter: { label: "兽性", max: 100, gain: 6, regen: 3, isCursedEnergy: false },
    passive: {
      name: "嵌合细胞",
      desc: "高速移动时留下残影；与魔虚罗同时攻击时会造成额外撕咬伤害。",
      meta: "残影 · 协同",
      glyph: "嵌",
    },
    attack: {
      name: "裂颚撕咬",
      desc: "高速扑向目标并撕咬，留下绿色的嵌合残影。",
      meta: "11 伤害 · 突进",
      glyph: "咬",
    },
    tactical: {
      name: "兽性突进",
      desc: "向前爆发冲刺，撞开路径上的目标并追加一次撕咬。",
      meta: "冲刺 · 击退",
      cooldown: 5,
      glyph: "突",
    },
    ultimate: {
      name: "多重撕咬",
      desc: "分裂出多个兽影，对周围目标进行连续撕咬。",
      meta: "连续撕咬 · 4×4 伤害",
      cooldown: 8,
      glyph: "兽",
    },
    behavior: {
      summon: true,
      lifetime: 9,
      ownerSynergy: "mahoraga",
    },
  });
})(window.BallArena);
