/* Character definition: 红A / Archer (archer). Loaded before game.js. */
(function (registry) {
  "use strict";
  registry.register({
  "id": "archer",
  "index": "03",
  "name": "红A",
  "en": "ARCHER",
  "glyph": "弓",
  "element": "剑",
  "role": "投影 / 双刀",
  "roleShort": "投影",
  "style": "melee",
  "tagline": "投影出干将莫邪，在无限剑制的剑丘上结束这场战斗。",
  "trait": "投影 · 赤原猎犬 · 无限剑制",
  "mechanic": "投影层数 · 双刀连斩 · 固有结界",
  "difficulty": 2,
  "palette": {
    "light": "#fff1ee",
    "hot": "#ff8a6b",
    "color": "#d93b3b",
    "deep": "#2b070d",
    "rgb": "217, 59, 59",
    "steel": "#b9c4d6",
    "circuit": "#9fd8ff"
  },
  "stats": {
    "maxHp": 250,
    "speed": 196,
    "radius": 24,
    "damage": 15,
    "attackCooldown": 0.78,
    "windup": 0.16,
    "recover": 0.1,
    "reach": 32
  },
  "meter": {
    "label": "投影",
    "max": 4,
    "gain": 1
  },
  "passive": {
    "name": "投影",
    "desc": "命中累积「投影」。叠到 3 层后，下一发普通攻击变为投影双刀·干将莫邪，范围与伤害提升，并额外投影一道剑气。",
    "meta": "3 层 · 强化普攻",
    "glyph": "投"
  },
  "attack": {
    "name": "干将·莫邪",
    "desc": "投影出雌雄双刀，以极短的间隔连斩两下。第三段自动接投影斩，向前方甩出一道剑气。",
    "meta": "15 伤害 · 二连斩",
    "glyph": "双"
  },
  "tactical": {
    "name": "赤原猎犬",
    "desc": "投影出赤原猎犬，锁定目标后必然回旋命中，即使目标位移也会追上去。消耗 2 层投影。",
    "meta": "2 投影 · 追踪箭",
    "cooldown": 4.6,
    "cost": 2,
    "chant": ["投影", "赤原猎犬"],
    "castTime": 0.42,
    "glyph": "猎"
  },
  "guard": {
    "name": "炽天覆七重圆环",
    "desc": "展开七层花瓣状投影盾，短时间内格挡投射物并大幅减伤。",
    "meta": "格挡 · 减伤",
    "cooldown": 9,
    "glyph": "盾"
  },
  "ultimate": {
    "name": "伪·螺旋剑",
    "desc": "投影层数叠满 4 层后，把伪螺旋剑当作箭矢射出。螺旋箭矢贯穿路径上的敌人，命中瞬间引爆扭曲空间的紫色螺旋冲击，向四周炸开放射状光刃。",
    "meta": "4 层投影 · 螺旋箭",
    "threshold": 4,
    "cost": 4,
    "cooldown": 0,
    "chant": ["投影·伪螺旋剑"],
    "castTime": 0.72,
    "glyph": "螺"
  },
  "domain": {
    "name": "无限剑制",
    "desc": "展开固有结界「无限剑制」。燃烧的地平线在战场尽头升起，剑丘上无数投影剑拔地而起，天空中不断有剑落下贯穿敌人。",
    "meta": "固有结界 · 剑雨",
    "glyph": "界",
    "type": "ubw",
    "duration": 5.2,
    "chant": ["I am the bone of my sword", "无限剑制"],
    "castTime": 1.0,
    "interval": 0.3,
    "intensity": 1.3
  },
  "mobility": 1.3,
  "fx": {
    "impactScale": 1.12,
    "domainIntensity": 1.1
  }
});
})(window.BallArena);
