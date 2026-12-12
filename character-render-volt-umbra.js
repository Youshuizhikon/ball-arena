/*!
 * character-render-volt-umbra.js — 球体装饰层渲染模块（classic script，非 ES module）
 *
 * 契约（由 game.js 的 drawFighter 调用）：
 *   window.BallArenaRenderers[charId](ctx, fighter, t, api)
 *
 * 只绘制「装饰层」：不画球体本体、不画表情、不画血条。
 * 每个渲染函数内部自行 ctx.save() / ctx.restore()，不污染外部状态。
 * 尺寸基准是球半径 api.r（世界像素）；线宽与独立像素偏移乘以 api.scale。
 * 单角色每帧 ctx 调用控制在约 130 次以内，不在帧内分配数组。
 * 模块自包含，不依赖 game.js 内的任何工具函数，对缺失字段全部兜底。
 *
 * 角色：
 *   volt  — Saber / 阿尔托莉雅·潘德拉贡：圣剑光环、金色光尘、风王结界、圣光十字。
 *   umbra — 黄泉 / ACHERON：残梦花瓣、虚无暗蚀、刀光残影、雷纹暗示。
 *
 * 本模块只新增 volt / umbra 两个键，不覆盖 character-render.js 已有的 archer / cyrene。
 */
(function (global) {
  "use strict";

  var TAU = Math.PI * 2;

  var R = global.BallArenaRenderers || (global.BallArenaRenderers = {});

  var EMPTY_PALETTE = {
    light: "#ffffff",
    hot: "#ffffff",
    color: "#ffffff",
    deep: "#0a0a12",
    rgb: "255, 255, 255"
  };

  /* ────────────────────────── 小工具 ────────────────────────── */

  function num(value, fallback) {
    return typeof value === "number" && isFinite(value) ? value : fallback;
  }

  function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
  }

  // 把 palette 里的 hex / "r, g, b" 统一成 "r, g, b"，失败时回退。
  function rgbOf(value, fallback) {
    if (typeof value === "string") {
      var text = value.replace(/\s+/g, "");
      if (text.charAt(0) === "#") {
        var hex = text.slice(1);
        var r;
        var g;
        var b;
        if (hex.length === 3) {
          r = parseInt(hex.charAt(0) + hex.charAt(0), 16);
          g = parseInt(hex.charAt(1) + hex.charAt(1), 16);
          b = parseInt(hex.charAt(2) + hex.charAt(2), 16);
        } else if (hex.length === 6) {
          r = parseInt(hex.slice(0, 2), 16);
          g = parseInt(hex.slice(2, 4), 16);
          b = parseInt(hex.slice(4, 6), 16);
        }
        return isFinite(r) && isFinite(g) && isFinite(b) ? r + ", " + g + ", " + b : fallback;
      }
      if (text.indexOf(",") !== -1) return text;
    }
    return fallback;
  }

  // 稳定散列：给「随机位置」用，不依赖 api.rng，也不在帧内分配对象。
  function hash01(n) {
    var v = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return v - Math.floor(v);
  }

  // 统一取出渲染需要的数据；缺字段时用球体本体字段 / 安全默认值兜底。
  function resolve(fighter, t, api) {
    var f = fighter && typeof fighter === "object" ? fighter : null;
    var a = api && typeof api === "object" ? api : null;
    if (!f && !a) return null;
    if (f && f.dead === true) return null;

    var r = num(a && a.r, num(f && f.r, 24));
    if (!(r > 0)) return null;

    var scale = num(a && a.scale, 1);
    if (!(scale > 0)) scale = 1;

    var x = num(a && a.x, num(f && f.x, 0));
    var y = num(a && a.y, num(f && f.y, 0));
    if (!isFinite(x) || !isFinite(y)) return null;

    var time = num(t, 0);
    var palette = (a && a.palette) || (f && f.palette) || EMPTY_PALETTE;

    var meterMax = num(f && f.meterMax, 0);
    var meter = num(a && a.meterPct, meterMax > 0 ? (num(f && f.meter, 0) / meterMax) * 100 : 0);
    var hpMax = num(f && f.maxHp, 0);
    var hp = num(a && a.hpPct, hpMax > 0 ? (num(f && f.hp, 0) / hpMax) * 100 : 100);

    var face = num(a && a.facing, num(f && f.facing, 1));
    var action = typeof (a && a.action) === "string"
      ? a.action
      : typeof (f && f.action) === "string" ? f.action : "idle";

    return {
      x: x,
      y: y,
      r: r,
      scale: scale,
      t: time,
      palette: palette,
      pulse: clamp(num(a && a.pulse, 0.5 + 0.5 * Math.sin(time * 2.8)), 0, 1),
      speedRatio: clamp(num(a && a.speedRatio, 0), 0, 1),
      hpPct: clamp(hp, 0, 100),
      meterPct: clamp(meter, 0, 100),
      action: action,
      velocityAngle: num(a && a.velocityAngle, 0),
      facing: face < 0 ? -1 : 1
    };
  }

  /* ────────────────────────── 圣剑路径小件（volt 专用） ────────────────────────── */

  // 把一柄「剑尖朝上」的细长剑影追加到当前路径：局部坐标里剑尖 (0,-len)、
  // 剑肩 (±w,-0.5len)、剑格下缘 (±0.42w, 0.16len)，绕锚点旋转 (cos, sin) 后叠加到 (bx, by)。
  function swordPath(ctx, bx, by, cos, sin, len, w) {
    var shoulder = len * 0.5;
    var lower = len * 0.16;
    ctx.moveTo(bx + len * sin, by - len * cos);
    ctx.lineTo(bx + w * cos + shoulder * sin, by + w * sin - shoulder * cos);
    ctx.lineTo(bx + w * 0.42 * cos - lower * sin, by + w * 0.42 * sin + lower * cos);
    ctx.lineTo(bx - w * 0.42 * cos - lower * sin, by - w * 0.42 * sin + lower * cos);
    ctx.lineTo(bx - w * cos + shoulder * sin, by - w * sin - shoulder * cos);
    ctx.closePath();
  }

  // 剑脊中线 + 护手 + 剑柄：只描边，撑出「剑」的剪影。
  function swordDetailPath(ctx, bx, by, cos, sin, len, w) {
    var lower = len * 0.16;
    var gripBottom = len * 0.44;
    ctx.moveTo(bx + len * 0.72 * sin, by - len * 0.72 * cos);
    ctx.lineTo(bx - lower * sin, by + lower * cos);
    var guard = w * 2.2;
    ctx.moveTo(bx - guard * cos - lower * sin, by - guard * sin + lower * cos);
    ctx.lineTo(bx + guard * cos - lower * sin, by + guard * sin + lower * cos);
    ctx.moveTo(bx - len * 0.18 * sin, by + len * 0.18 * cos);
    ctx.lineTo(bx - gripBottom * sin, by + gripBottom * cos);
  }

  // 剑影后下方的短拖尾（attack 专用）。
  function swordTrailPath(ctx, bx, by, cos, sin, len, w) {
    ctx.moveTo(bx - len * 0.2 * sin, by + len * 0.2 * cos);
    ctx.lineTo(bx - w * 1.8 * cos - len * 0.95 * sin, by - w * 1.8 * sin + len * 0.95 * cos);
  }

  /* ══════════════════════════ volt / Saber ══════════════════════════ */

  function drawVolt(ctx, fighter, t, api) {
    if (!ctx) return;
    var s = resolve(fighter, t, api);
    if (!s) return;

    var x = s.x;
    var y = s.y;
    var r = s.r;
    var scale = s.scale;
    var pal = s.palette || EMPTY_PALETTE;
    var gold = rgbOf(pal.hot, "255, 224, 138");
    var wind = rgbOf(pal.rgb, "111, 155, 255");
    var cream = rgbOf(pal.light, "255, 253, 243");
    var meter = clamp(s.meterPct / 100, 0, 1);
    var pulse = s.pulse;
    var time = s.t;
    var facing = s.facing;
    var casting = s.action === "cast";
    var windup = s.action === "windup";
    var striking = s.action === "attack";
    var lw = 1.15 * scale;

    ctx.save();
    try {
      /* 1. 圣光十字：球体正后方的十字形光晕，windup 时变亮、变长。 */
      var crossAlpha = clamp(0.1 + meter * 0.12 + pulse * 0.05 + (windup ? 0.24 : 0), 0, 0.55);
      var arm = r * (1.55 + meter * 0.28 + (windup ? 0.14 : 0));
      var barW = r * (0.2 + meter * 0.06);
      ctx.save();
      ctx.translate(x, y);
      ctx.globalCompositeOperation = "lighter";
      var vGrad = ctx.createLinearGradient(0, -arm, 0, arm);
      vGrad.addColorStop(0, "rgba(" + gold + ", 0)");
      vGrad.addColorStop(0.5, "rgba(" + gold + ", " + crossAlpha.toFixed(3) + ")");
      vGrad.addColorStop(1, "rgba(" + gold + ", 0)");
      ctx.fillStyle = vGrad;
      ctx.fillRect(-barW * 0.5, -arm, barW, arm * 2);
      var hGrad = ctx.createLinearGradient(-arm, 0, arm, 0);
      hGrad.addColorStop(0, "rgba(" + cream + ", 0)");
      hGrad.addColorStop(0.5, "rgba(" + cream + ", " + (crossAlpha * 0.82).toFixed(3) + ")");
      hGrad.addColorStop(1, "rgba(" + cream + ", 0)");
      ctx.fillStyle = hGrad;
      ctx.fillRect(-arm, -barW * 0.5, arm * 2, barW);
      ctx.restore();

      /* 2. 风王结界：球体外围几乎透明的风痕环，细弧 + 短线缓慢旋转，暗示风压。 */
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-time * 0.24);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      var windAlpha = clamp(0.09 + pulse * 0.05 + meter * 0.09, 0, 0.32);
      ctx.strokeStyle = "rgba(" + wind + ", " + windAlpha.toFixed(3) + ")";
      ctx.lineWidth = lw * 0.8;
      ctx.beginPath();
      for (var w = 0; w < 3; w += 1) {
        var wr = r * (1.18 + w * 0.14);
        var wa = w * 2.05 + Math.sin(time * 0.7 + w * 1.9) * 0.24;
        ctx.moveTo(Math.cos(wa) * wr, Math.sin(wa) * wr);
        ctx.arc(0, 0, wr, wa, wa + 0.78 + meter * 0.34);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(222, 238, 255, " + (windAlpha * 0.9).toFixed(3) + ")";
      ctx.lineWidth = lw * 0.7;
      ctx.beginPath();
      for (var v = 0; v < 4; v += 1) {
        var va = (v / 4) * TAU + time * 0.42;
        var vr0 = r * (1.22 + (v % 2) * 0.1);
        var vr1 = vr0 + r * (0.2 + pulse * 0.1);
        ctx.moveTo(Math.cos(va) * vr0, Math.sin(va) * vr0);
        ctx.lineTo(Math.cos(va + 0.09) * vr1, Math.sin(va + 0.09) * vr1);
      }
      ctx.stroke();
      ctx.restore();

      /* 3. 圣剑光环：球体两侧各一柄竖直金色剑影，剑尖朝上、缓慢上下浮动；
       *    meterPct 越高剑影越亮；attack 时向前倾并拉出短拖尾。 */
      var swordBob = Math.sin(time * 0.9) * r * 0.1;
      var lean = facing * (striking ? 0.42 : windup ? 0.15 : 0.05) + Math.sin(time * 1.2) * 0.03;
      var cosL = Math.cos(lean);
      var sinL = Math.sin(lean);
      var bladeLen = r * (1.9 + meter * 0.22);
      var bladeW = r * (0.115 + meter * 0.03);
      var swordAlpha = clamp(0.26 + meter * 0.44 + pulse * 0.12 + (striking ? 0.18 : 0), 0, 1);
      var side = r * 1.45;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineJoin = "round";
      ctx.beginPath();
      swordPath(ctx, x - side, y + swordBob, cosL, sinL, bladeLen, bladeW);
      swordPath(ctx, x + side, y - swordBob, cosL, sinL, bladeLen, bladeW);
      // 先铺一层宽而淡的金色外晕，让剑影在暗背景上「发光」而不是一条灰线。
      ctx.strokeStyle = "rgba(" + gold + ", " + (swordAlpha * 0.16).toFixed(3) + ")";
      ctx.lineWidth = lw * 3;
      ctx.stroke();
      ctx.fillStyle = "rgba(" + gold + ", " + (swordAlpha * 0.46).toFixed(3) + ")";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 232, 168, " + (swordAlpha * 0.78).toFixed(3) + ")";
      ctx.lineWidth = lw * 0.85;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 244, 202, " + (swordAlpha * 0.62).toFixed(3) + ")";
      ctx.lineWidth = lw * 0.7;
      ctx.beginPath();
      swordDetailPath(ctx, x - side, y + swordBob, cosL, sinL, bladeLen, bladeW);
      swordDetailPath(ctx, x + side, y - swordBob, cosL, sinL, bladeLen, bladeW);
      ctx.stroke();
      if (striking) {
        ctx.strokeStyle = "rgba(" + gold + ", " + (0.16 + pulse * 0.18).toFixed(3) + ")";
        ctx.lineWidth = lw * 1.05;
        ctx.beginPath();
        swordTrailPath(ctx, x - side, y + swordBob, cosL, sinL, bladeLen, bladeW);
        swordTrailPath(ctx, x + side, y - swordBob, cosL, sinL, bladeLen, bladeW);
        ctx.stroke();
      }
      ctx.restore();

      /* 4. 金色光尘：8–10 颗细小金点自下而上漂浮、循环重生，带轻微横向摆动；
       *    cast 时向球心收束。分两组亮度，让光尘层次不至于一条直线。 */
      var dustCount = 9;
      var gather = casting ? 0.46 : 1;
      var spread = casting ? 0.55 : 1.05;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalCompositeOperation = "lighter";
      for (var group = 0; group < 2; group += 1) {
        ctx.fillStyle = "rgba(" + gold + ", " + (group === 0 ? 0.72 : 0.4) + ")";
        ctx.beginPath();
        for (var d = group; d < dustCount; d += 2) {
          var ph = (time * (0.13 + (d % 3) * 0.022) + d * 0.29) % 1;
          if (ph < 0) ph += 1;
          var sway = (Math.sin(time * 1.5 + d * 1.7) * 0.16 + Math.sin(d * 4.7) * 0.12) * r * spread;
          var dotY = r * (1.62 - ph * 3.2 * gather);
          var dotR = r * (0.03 + (d % 3) * 0.008) * (0.65 + 0.45 * Math.sin(ph * Math.PI));
          ctx.moveTo(sway + dotR, dotY);
          ctx.arc(sway, dotY, dotR, 0, TAU);
        }
        ctx.fill();
      }
      ctx.restore();
    } finally {
      ctx.restore();
    }
  }

  /* ══════════════════════════ umbra / 黄泉 ══════════════════════════ */

  function drawUmbra(ctx, fighter, t, api) {
    if (!ctx) return;
    var s = resolve(fighter, t, api);
    if (!s) return;

    var x = s.x;
    var y = s.y;
    var r = s.r;
    var scale = s.scale;
    var pal = s.palette || EMPTY_PALETTE;
    var rose = rgbOf(pal.hot, "255, 106, 150");
    var violet = rgbOf(pal.color, "180, 92, 255");
    var pale = rgbOf(pal.light, "255, 241, 251");
    var meter = clamp(s.meterPct / 100, 0, 1);
    var pulse = s.pulse;
    var time = s.t;
    var windup = s.action === "windup";
    var striking = s.action === "attack";
    var burst = striking ? 1 : windup ? 0.62 : 0; // attack / windup 时花瓣外炸一瞬
    var spread = 1 + burst * 0.34;
    var lw = 1.15 * scale;

    ctx.save();
    try {
      /* 1. 虚无暗蚀：球体外围一圈向内收缩的暗紫雾环（source-over 低透明度），
       *    边缘再叠一层 lighter 的薄紫光，轮廓带不规则起伏。 */
      var mistR = r * (1.34 + (1 - pulse) * 0.16 + meter * 0.08);
      ctx.save();
      ctx.translate(x, y);
      ctx.globalCompositeOperation = "source-over";
      var mist = ctx.createRadialGradient(0, 0, r * 0.9, 0, 0, mistR);
      mist.addColorStop(0, "rgba(26, 5, 46, 0)");
      mist.addColorStop(0.52, "rgba(34, 7, 62, 0.19)");
      mist.addColorStop(0.84, "rgba(18, 3, 34, 0.26)");
      mist.addColorStop(1, "rgba(10, 2, 20, 0)");
      ctx.fillStyle = mist;
      ctx.beginPath();
      ctx.arc(0, 0, mistR, 0, TAU);
      ctx.fill();

      ctx.globalCompositeOperation = "lighter";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(" + violet + ", " + clamp(0.1 + pulse * 0.07 + meter * 0.09, 0, 0.34).toFixed(3) + ")";
      ctx.lineWidth = lw * 1.1;
      ctx.beginPath();
      for (var m = 0; m <= 24; m += 1) {
        var ma = (m / 24) * TAU - time * 0.18;
        var mr = mistR * (0.95 + 0.04 * Math.sin(ma * 3 + time * 1.1) + 0.028 * Math.sin(ma * 5 - time * 1.6));
        var mx = Math.cos(ma) * mr;
        var my = Math.sin(ma) * mr;
        if (m === 0) ctx.moveTo(mx, my);
        else ctx.lineTo(mx, my);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      /* 2. 刀光残影：1–2 条细长紫红弧线绕球缓慢划过并淡出；attack / windup 时变亮。 */
      var trailCount = striking ? 2 : 1;
      var sweepBoost = striking ? 0.55 : windup ? 0.3 : 0;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (var tr = 0; tr < trailCount; tr += 1) {
        var tPhase = time * (0.42 + tr * 0.16) + tr * 2.4;
        var tAlpha = (0.17 + meter * 0.18 + sweepBoost * 0.32) * (0.55 + 0.45 * Math.sin(tPhase * 1.5 + 0.7));
        var tRad = r * (1.34 + tr * 0.22 + pulse * 0.06);
        var tStart = tPhase * 1.3;
        ctx.strokeStyle = "rgba(" + rose + ", " + clamp(tAlpha, 0, 0.6).toFixed(3) + ")";
        ctx.lineWidth = lw * (1.6 - tr * 0.45);
        ctx.beginPath();
        ctx.arc(0, 0, tRad, tStart, tStart + 0.95 + sweepBoost);
        ctx.stroke();
        ctx.strokeStyle = "rgba(" + pale + ", " + clamp(tAlpha * 0.5, 0, 0.4).toFixed(3) + ")";
        ctx.lineWidth = lw * (0.75 - tr * 0.2);
        ctx.beginPath();
        ctx.arc(0, 0, tRad * 0.92, tStart + 0.12, tStart + 0.7 + sweepBoost * 0.7);
        ctx.stroke();
      }
      ctx.restore();

      /* 3. 残梦花瓣：6 片玫瑰 / 紫罗兰渐变花瓣绕球慢转、上下浮动；
       *    attack / windup 时向外炸开一瞬（见 spread）。 */
      var petalCount = 6;
      var petalGrad = ctx.createLinearGradient(x - r * 1.7, y - r * 1.4, x + r * 1.7, y + r * 1.5);
      petalGrad.addColorStop(0, "rgba(255, 176, 210, 0.88)");
      petalGrad.addColorStop(0.55, "rgba(" + rose + ", 0.8)");
      petalGrad.addColorStop(1, "rgba(" + violet + ", 0.62)");
      ctx.save();
      ctx.fillStyle = petalGrad;
      ctx.beginPath();
      for (var p = 0; p < petalCount; p += 1) {
        var pAngle = time * (0.22 + p * 0.012) + (p / petalCount) * TAU;
        var orbitR = r * (1.12 + (p % 3) * 0.2) * spread;
        var bob = Math.sin(time * (0.72 + p * 0.05) + p * 1.9) * r * 0.32;
        var px = x + Math.cos(pAngle) * orbitR;
        var py = y + Math.sin(pAngle) * orbitR * 0.78 + bob;
        var rot = time * (0.55 + p * 0.08) + p * 1.4 + burst * 0.7;
        var pw = r * (0.17 + (p % 2) * 0.05);
        ctx.moveTo(px + Math.cos(rot) * pw, py + Math.sin(rot) * pw);
        ctx.ellipse(px, py, pw, pw * 0.46, rot, 0, TAU);
      }
      ctx.fill();
      // 花瓣轮廓统一描一圈淡色亮边：让花瓣在暗背景上有可读的边缘，而不是一团粉色。
      ctx.strokeStyle = "rgba(" + pale + ", " + clamp(0.16 + pulse * 0.14 + burst * 0.18, 0, 0.48).toFixed(3) + ")";
      ctx.lineWidth = lw * 0.7;
      ctx.stroke();
      ctx.restore();

      /* 4. 雷纹暗示：3 条极细紫色折线在球体周围随机位置低频闪烁，约 4–5 秒一次。 */
      ctx.save();
      ctx.translate(x, y);
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(" + violet + ", " + clamp(0.16 + pulse * 0.14 + meter * 0.1, 0, 0.45).toFixed(3) + ")";
      ctx.lineWidth = lw * 0.65;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (var b = 0; b < 3; b += 1) {
        var flick = Math.sin(time * 1.25 + b * 2.6) + Math.sin(time * 2.9 + b * 1.1) * 0.45;
        if (flick < 0.62) continue;
        var bucket = Math.floor(time * 0.5 + b * 1.7); // 位置每 2 秒跳一次
        var ang = hash01(bucket + b * 13.7) * TAU;
        var rad = r * (1.2 + hash01(bucket * 1.7 + b * 5.3) * 0.72);
        var bx = Math.cos(ang) * rad;
        var by = Math.sin(ang) * rad * 0.92;
        var jx = (hash01(bucket + 3.1 + b) - 0.5) * r * 0.22;
        ctx.moveTo(bx - r * 0.15 + jx, by - r * 0.34);
        ctx.lineTo(bx + r * 0.09 + jx, by - r * 0.05);
        ctx.lineTo(bx - r * 0.09 + jx, by + r * 0.07);
        ctx.lineTo(bx + r * 0.13 + jx, by + r * 0.36);
      }
      ctx.stroke();
      ctx.restore();

      /* 5. attack / windup：外扩的虚无涟漪，配合花瓣外炸与刀光增亮。 */
      if (burst > 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "rgba(" + rose + ", " + clamp(0.14 + burst * 0.16 + pulse * 0.08, 0, 0.5).toFixed(3) + ")";
        ctx.lineWidth = lw * (1.1 + burst * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, r * (1.75 + burst * 0.4 + pulse * 0.12), time * 0.85, time * 0.85 + 1.1 + burst * 0.5);
        ctx.stroke();
        ctx.restore();
      }
    } finally {
      ctx.restore();
    }
  }

  /* ────────────────────────── 注册 ────────────────────────── */

  // 只新增 volt / umbra，绝不触碰 character-render.js 已注册的 archer / cyrene。
  R.volt = drawVolt;
  R.umbra = drawUmbra;

  // 角色别名引用时的兜底，保证 game.js 总能命中装饰层。
  if (!R.saber) R.saber = drawVolt;
  if (!R.acheron) R.acheron = drawUmbra;

  // 供测试页检查
  R.__ready = true;
})(typeof window !== "undefined" ? window : this);
