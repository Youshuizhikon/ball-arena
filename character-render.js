/*!
 * character-render.js — 球体装饰层渲染模块（classic script，非 ES module）
 *
 * 契约（由 game.js 的 drawFighter 调用）：
 *   window.BallArenaRenderers[charId](ctx, fighter, t, api)
 *
 * 只绘制「装饰层」：不画球体本体、不画表情、不画血条。
 * 每个渲染函数内部自行 ctx.save() / ctx.restore()，不污染外部状态。
 * 尺寸基准是球半径 api.r（世界像素）；线宽与独立像素偏移乘以 api.scale。
 * 单角色每帧 ctx 调用控制在约 120 次以内，不在帧内分配大数组。
 * 模块自包含，不依赖 game.js 内的任何工具函数，对缺失字段全部兜底。
 *
 * 角色：
 *   archer — 红A / Archer：暗红风衣飘带、投影电路纹、干将·莫邪双刀、投影层数亮度。
 *   cyrene — 昔涟 / Cyrene：心形涟漪、九朵玫瑰光点、飘落玫瑰花瓣、冰晶碎片、忆灵「迷迷」。
 */
(function (global) {
  "use strict";

  var TAU = Math.PI * 2;

  var RENDERERS = global.BallArenaRenderers || (global.BallArenaRenderers = {});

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
      facing: num(f && f.facing, 1) < 0 ? -1 : 1
    };
  }

  /* ══════════════════════════ archer / 红A ══════════════════════════ */

  function drawArcher(ctx, fighter, t, api) {
    if (!ctx) return;
    var s = resolve(fighter, t, api);
    if (!s) return;

    var x = s.x;
    var y = s.y;
    var r = s.r;
    var scale = s.scale;
    var pal = s.palette || EMPTY_PALETTE;
    var crimson = rgbOf(pal.rgb, "217, 59, 59");
    var circuit = rgbOf(pal.circuit, "159, 216, 255");
    var meter = clamp(s.meterPct / 100, 0, 1);
    var pulse = s.pulse;
    var time = s.t;
    var windup = s.action === "windup";
    var striking = s.action === "attack" || s.action === "cast";
    var glow = clamp(0.16 + pulse * 0.22 + meter * 0.4 + (windup ? 0.24 : 0) + (striking ? 0.14 : 0), 0, 1.2);
    var lw = 1.15 * scale;

    ctx.save();
    try {
      /* 1. 外层暗红风衣光晕：两条细长飘带，拖在移动方向后方并缓慢摆动。 */
      var coatAngle = Math.PI + s.velocityAngle * (0.35 + 0.65 * s.speedRatio);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(coatAngle);
      ctx.lineCap = "round";
      for (var ri = 0; ri < 2; ri += 1) {
        var side = ri === 0 ? 1 : -1;
        var ph = time * 1.05 + ri * 2.3;
        var flap = r * (0.4 + 0.22 * Math.sin(ph));
        var tipY = side * r * 0.16 + Math.sin(ph + 0.8) * r * 0.34 * side;
        ctx.strokeStyle = "rgba(" + crimson + ", " + (0.26 + 0.12 * pulse).toFixed(3) + ")";
        ctx.lineWidth = r * 0.2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.4, side * r * 0.22);
        ctx.bezierCurveTo(-r * 1.05, side * r * 0.46 - flap * 0.4, -r * 1.7, side * r * 0.18 + flap, -r * (2.45 + ri * 0.2), tipY);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 196, 176, " + (0.18 + glow * 0.26).toFixed(3) + ")";
        ctx.lineWidth = r * 0.06;
        ctx.stroke();
      }
      ctx.restore();

      /* 2. 投影电路纹：同心弧 + 锯齿回路，随 pulse 亮灭、随投影层数加密。 */
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * 0.3);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      var arcCount = 2 + (meter > 0.4 ? 1 : 0);
      ctx.strokeStyle = "rgba(" + circuit + ", " + (0.18 + pulse * 0.24 + meter * 0.34).toFixed(3) + ")";
      ctx.lineWidth = lw * 0.9;
      for (var k = 0; k < arcCount; k += 1) {
        var arcRad = r * (1.16 + k * 0.19 + meter * 0.06);
        var a0 = k * 1.7 - time * (0.4 + k * 0.18);
        ctx.beginPath();
        ctx.arc(0, 0, arcRad, a0, a0 + 1.05 + meter * 0.5);
        ctx.stroke();
      }
      // 锯齿回路 + 短接线：meterPct 越高节点越密，虚线让回路的“魔术回路”感更强
      var nodes = 9 + Math.round(meter * 5);
      var polyR = r * (1.5 + meter * 0.14);
      ctx.strokeStyle = "rgba(" + circuit + ", " + (0.16 + pulse * 0.26 + meter * 0.3).toFixed(3) + ")";
      ctx.lineWidth = lw;
      ctx.setLineDash([r * 0.09, r * 0.11]);
      ctx.beginPath();
      for (var n = 0; n <= nodes; n += 1) {
        var na = (n / nodes) * TAU + time * 0.38;
        var nr = polyR + r * (n % 2 === 0 ? 0.1 : -0.06);
        if (n === 0) ctx.moveTo(Math.cos(na) * nr, Math.sin(na) * nr);
        else ctx.lineTo(Math.cos(na) * nr, Math.sin(na) * nr);
      }
      for (var tick = 0; tick < 3; tick += 1) {
        var tickA = (tick / 3) * TAU + time * 0.38 + 0.6;
        ctx.moveTo(Math.cos(tickA) * (polyR + r * 0.12), Math.sin(tickA) * (polyR + r * 0.12));
        ctx.lineTo(Math.cos(tickA) * (polyR + r * 0.3), Math.sin(tickA) * (polyR + r * 0.3));
      }
      ctx.stroke();
      ctx.setLineDash([]);
      if (meter > 0.22) {
        ctx.fillStyle = "rgba(226, 246, 255, " + (0.28 + pulse * 0.38).toFixed(3) + ")";
        ctx.beginPath();
        for (var d = 0; d < 2; d += 1) {
          var da = (d / 2) * TAU + time * 0.38 + 0.9;
          var dr = polyR + r * 0.1;
          var dx = Math.cos(da) * dr;
          var dy = Math.sin(da) * dr;
          ctx.moveTo(dx + r * 0.045, dy);
          ctx.arc(dx, dy, r * 0.045, 0, TAU);
        }
        ctx.fill();
      }
      ctx.restore();

      /* 3. 干将 / 莫邪：双刀绕球公转、反向倾斜，前摇内收、挥砍甩出。 */
      var orbit = time * 0.42;
      var tilt = Math.sin(time * 1.15) * 0.17;
      var spread = windup ? 0.62 : striking ? 0.9 : 1;
      var swing = striking ? Math.sin(time * 20) * 0.45 : 0;
      var reach = 1 + (windup ? 0.1 : striking ? 0.3 : 0) + meter * 0.1;
      var bladeLen = r * (1.5 + meter * 0.3) * reach;
      var halfW = r * 0.095 * (0.82 + meter * 0.4);
      var pivotR = r * 0.88;
      var angA = orbit - Math.PI * 0.5 * spread - tilt + swing + (windup ? 0.5 : 0);
      var angB = orbit + Math.PI * 0.5 * spread + tilt + swing - (windup ? 0.5 : 0);

      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // 先用叠加模式铺一层投影辉光，再落实心钢刃，最后补蓝白刃光。
      ctx.globalCompositeOperation = "lighter";
      ctx.beginPath();
      for (var bi = 0; bi < 2; bi += 1) {
        var ba = bi === 0 ? angA : angB;
        var ox = Math.cos(ba);
        var oy = Math.sin(ba);
        var nx = -oy;
        var ny = ox;
        var bx = x + ox * pivotR;
        var by = y + oy * pivotR;
        ctx.moveTo(bx + nx * halfW, by + ny * halfW);
        ctx.lineTo(bx + ox * bladeLen * 0.52 + nx * halfW * 0.5, by + oy * bladeLen * 0.52 + ny * halfW * 0.5);
        ctx.lineTo(bx + ox * bladeLen, by + oy * bladeLen);
        ctx.lineTo(bx + ox * bladeLen * 0.42 - nx * halfW * 0.95, by + oy * bladeLen * 0.42 - ny * halfW * 0.95);
        ctx.lineTo(bx - nx * halfW, by - ny * halfW);
        ctx.closePath();
      }
      ctx.strokeStyle = "rgba(" + circuit + ", " + (0.22 + meter * 0.26 + pulse * 0.12).toFixed(3) + ")";
      ctx.lineWidth = halfW * 3.2;
      ctx.stroke();

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(214, 228, 246, " + (0.55 + meter * 0.34).toFixed(3) + ")";
      ctx.fill();
      ctx.strokeStyle = "rgba(8, 12, 24, 0.62)";
      ctx.lineWidth = lw * 0.9;
      ctx.stroke();

      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(232, 250, 255, " + (0.38 + meter * 0.42).toFixed(3) + ")";
      ctx.lineWidth = lw * 1.15;
      ctx.beginPath();
      for (var hi = 0; hi < 2; hi += 1) {
        var ha = hi === 0 ? angA : angB;
        var hox = Math.cos(ha);
        var hoy = Math.sin(ha);
        var hnx = -hoy;
        var hny = hox;
        var hbx = x + hox * pivotR;
        var hby = y + hoy * pivotR;
        ctx.moveTo(hbx + hox * bladeLen * 0.14 - hnx * halfW * 0.45, hby + hoy * bladeLen * 0.14 - hny * halfW * 0.45);
        ctx.lineTo(hbx + hox * bladeLen * 0.9 - hnx * halfW * 0.15, hby + hoy * bladeLen * 0.9 - hny * halfW * 0.15);
      }
      ctx.stroke();

      // 挥砍时补一道残光刀弧
      if (striking) {
        ctx.strokeStyle = "rgba(" + circuit + ", " + (0.2 + pulse * 0.24).toFixed(3) + ")";
        ctx.lineWidth = lw * 1.6;
        ctx.beginPath();
        ctx.arc(x, y, pivotR + bladeLen * 0.5, angB, angB + 0.55);
        ctx.stroke();
      }
      ctx.restore();
    } finally {
      ctx.restore();
    }
  }

  /* ══════════════════════════ cyrene / 昔涟 ══════════════════════════ */

  function heartPath(ctx, size) {
    // 心形轮廓：size ≈ 视觉半径。底部尖角 +0.9size，左右最宽 ±1.0size，上方两瓣 -0.6size，
    // 顶部中点内凹到 -0.36size，轮廓心形清晰可读。
    ctx.beginPath();
    ctx.moveTo(0, size * 0.9);
    ctx.bezierCurveTo(-size * 1.55, size * 0.1, -size * 1.15, -size * 1.1, 0, -size * 0.36);
    ctx.bezierCurveTo(size * 1.15, -size * 1.1, size * 1.55, size * 0.1, 0, size * 0.9);
  }

  function drawCyrene(ctx, fighter, t, api) {
    if (!ctx) return;
    var s = resolve(fighter, t, api);
    if (!s) return;

    var x = s.x;
    var y = s.y;
    var r = s.r;
    var scale = s.scale;
    var pal = s.palette || EMPTY_PALETTE;
    var pink = rgbOf(pal.hot, "255, 179, 224");
    var violet = rgbOf(pal.color, "199, 155, 255");
    var ice = rgbOf(pal.ice, "159, 224, 255");
    var meter = clamp(s.meterPct / 100, 0, 1);
    var pulse = s.pulse;
    var time = s.t;
    var casting = s.action === "cast";
    var gathering = s.action === "windup" || meter > 0.55;
    var lw = 1.15 * scale;

    ctx.save();
    try {
      /* 1. 心形涟漪环：3 层心形轮廓由内向外扩散，透明度随半径衰减。 */
      ctx.save();
      ctx.translate(x, y);
      ctx.lineCap = "round";
      ctx.globalCompositeOperation = "lighter";
      for (var i = 0; i < 3; i += 1) {
        var phase = (time * 0.16 + i / 3) % 1;
        if (phase < 0) phase += 1;
        var heartSize = r * (1.28 + phase * (0.95 + meter * 0.2) + (casting ? 0.16 : 0));
        var alpha = (1 - phase) * (0.38 + pulse * 0.18 + meter * 0.16);
        heartPath(ctx, heartSize);
        // 宽而淡的外晕 + 细而亮的心形描边，让轮廓在暗背景上清晰可读
        ctx.strokeStyle = "rgba(" + pink + ", " + (alpha * 0.34).toFixed(3) + ")";
        ctx.lineWidth = (3.1 - phase * 1.6) * scale;
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 226, 248, " + alpha.toFixed(3) + ")";
        ctx.lineWidth = (1.7 - phase * 0.8) * scale;
        ctx.stroke();
      }

      // 九朵玫瑰：环绕球体的九颗花苞光点（虚线圆环画出 9 个圆点），缓慢旋转。
      var budRadius = r * (1.26 + 0.035 * Math.sin(time * 1.3));
      ctx.strokeStyle = "rgba(" + violet + ", " + (0.4 + pulse * 0.22).toFixed(3) + ")";
      ctx.lineWidth = r * 0.14;
      ctx.setLineDash([0.01, (TAU * budRadius) / 9]);
      ctx.beginPath();
      ctx.arc(0, 0, budRadius, time * 0.2, time * 0.2 + TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      /* 2. 飘落玫瑰花瓣：6–8 片花瓣绕球旋转并上下浮动，粉紫渐变。 */
      ctx.globalCompositeOperation = "source-over";
      var petalGrad = ctx.createLinearGradient(x - r * 1.4, y - r * 1.1, x + r * 1.4, y + r * 1.3);
      petalGrad.addColorStop(0, "rgba(" + pink + ", 0.85)");
      petalGrad.addColorStop(0.55, "rgba(" + violet + ", 0.72)");
      petalGrad.addColorStop(1, "rgba(" + pink + ", 0.55)");
      ctx.fillStyle = petalGrad;
      ctx.beginPath();
      var petalCount = 7;
      for (var p = 0; p < petalCount; p += 1) {
        var pAngle = time * (0.26 + p * 0.012) + (p / petalCount) * TAU;
        var orbitR = r * (1.08 + (p % 3) * 0.24) * (casting ? 1.48 : 1);
        var bob = Math.sin(time * (0.85 + p * 0.06) + p * 1.7) * r * 0.42;
        var px = x + Math.cos(pAngle) * orbitR;
        var py = y + Math.sin(pAngle) * orbitR * 0.74 + bob;
        var rot = time * (0.7 + p * 0.09) + p;
        var pw = r * (0.16 + (p % 2) * 0.04);
        var ph = pw * 0.5;
        ctx.moveTo(px + Math.cos(rot) * pw, py + Math.sin(rot) * pw);
        ctx.ellipse(px, py, pw, ph, rot, 0, TAU);
      }
      ctx.fill();

      /* 3. 冰晶碎片：细小菱形，随 pulse 轻微闪烁；蓄力 / 高追忆时向内聚集。 */
      ctx.globalCompositeOperation = "lighter";
      var shardOrbit = r * (gathering ? 1.5 - meter * 0.2 : 1.85);
      ctx.fillStyle = "rgba(" + ice + ", " + (0.24 + pulse * 0.2 + meter * 0.16).toFixed(3) + ")";
      ctx.beginPath();
      for (var c = 0; c < 4; c += 1) {
        var cAngle = time * (0.5 + c * 0.03) + (c / 4) * TAU + c * 0.5;
        var cRadius = shardOrbit + Math.sin(time * 1.7 + c * 1.3) * r * 0.14;
        var cxp = x + Math.cos(cAngle) * cRadius;
        var cyp = y + Math.sin(cAngle) * cRadius * 0.86;
        var cLen = r * (0.1 + 0.035 * Math.sin(time * 2.1 + c));
        var cWid = cLen * 0.42;
        var twist = cAngle + Math.PI * 0.5 + Math.sin(time + c) * 0.22;
        var tux = Math.cos(twist);
        var tuy = Math.sin(twist);
        var nux = Math.cos(twist + Math.PI * 0.5);
        var nuy = Math.sin(twist + Math.PI * 0.5);
        ctx.moveTo(cxp + tux * cLen, cyp + tuy * cLen);
        ctx.lineTo(cxp + nux * cWid, cyp + nuy * cWid);
        ctx.lineTo(cxp - tux * cLen, cyp - tuy * cLen);
        ctx.lineTo(cxp - nux * cWid, cyp - nuy * cWid);
      }
      ctx.fill();

      // 冰晶高光闪烁：两颗小白点
      ctx.fillStyle = "rgba(245, 253, 255, " + (0.35 + 0.35 * Math.sin(time * 3.1)).toFixed(3) + ")";
      ctx.beginPath();
      for (var sp = 0; sp < 2; sp += 1) {
        var spAngle = time * 0.5 + sp * Math.PI + 0.7;
        var spRadius = shardOrbit * 0.98;
        var spx = x + Math.cos(spAngle) * spRadius;
        var spy = y + Math.sin(spAngle) * spRadius * 0.86;
        ctx.moveTo(spx + r * 0.02, spy);
        ctx.arc(spx, spy, r * 0.02, 0, TAU);
      }
      ctx.fill();

      /* 4. 忆灵「迷迷」：追忆 > 60% 时出现的粉色小光球，绕球运行并带拖影。 */
      if (s.meterPct > 60) {
        var memiAngle = time * 1.2;
        var memiR = r * 2.1;
        var mox = Math.cos(memiAngle) * memiR;
        var moy = Math.sin(memiAngle) * memiR * 0.76;
        ctx.fillStyle = "rgba(" + pink + ", " + (0.2 + pulse * 0.14).toFixed(3) + ")";
        ctx.beginPath();
        for (var tr = 1; tr <= 3; tr += 1) {
          var trailAngle = memiAngle - tr * 0.15;
          var trx = Math.cos(trailAngle) * memiR;
          var tryy = Math.sin(trailAngle) * memiR * 0.76;
          var trr = r * (0.1 - tr * 0.02);
          ctx.moveTo(trx + trr, tryy);
          ctx.arc(trx, tryy, trr, 0, TAU);
        }
        ctx.fill();

        var memiGlow = ctx.createRadialGradient(x + mox, y + moy, 0, x + mox, y + moy, r * 0.4);
        memiGlow.addColorStop(0, "rgba(255, 248, 253, 0.95)");
        memiGlow.addColorStop(0.45, "rgba(" + pink + ", 0.78)");
        memiGlow.addColorStop(1, "rgba(" + violet + ", 0)");
        ctx.fillStyle = memiGlow;
        ctx.beginPath();
        ctx.arc(x + mox, y + moy, r * 0.4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
        ctx.beginPath();
        ctx.arc(x + mox - r * 0.055, y + moy - r * 0.055, r * 0.045, 0, TAU);
        ctx.fill();
      }

      /* 5. cast 时花瓣已向外炸开一圈（见第 2 段 orbitR），此处补一圈记忆波纹。 */
      if (casting) {
        ctx.strokeStyle = "rgba(" + ice + ", " + (0.18 + pulse * 0.16).toFixed(3) + ")";
        ctx.lineWidth = lw * 1.4;
        ctx.beginPath();
        ctx.arc(x, y, r * (2.4 + pulse * 0.35), 0, TAU);
        ctx.stroke();
      }
    } finally {
      ctx.restore();
    }
  }

  /* ────────────────────────── 注册 ────────────────────────── */

  RENDERERS.archer = drawArcher;
  RENDERERS.cyrene = drawCyrene;

  // 角色重命名 / 别名引用时的兜底，保证 game.js 总能命中装饰层。
  if (!RENDERERS["red-a"]) RENDERERS["red-a"] = drawArcher;
  if (!RENDERERS.thorn) RENDERERS.thorn = drawArcher;
  if (!RENDERERS.aegis) RENDERERS.aegis = drawCyrene;

  // 供测试页检查
  RENDERERS.__ready = true;
})(typeof window !== "undefined" ? window : this);
