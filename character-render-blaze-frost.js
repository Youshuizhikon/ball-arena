/*!
 * character-render-blaze-frost.js — 球体装饰层渲染模块（classic script，非 ES module）
 *
 * 契约（由 game.js 的 drawFighter 调用）：
 *   window.BallArenaRenderers[charId](ctx, fighter, t, api)
 *
 * 只绘制「装饰层」：不画球体本体、不画表情、不画血条。
 * 每个渲染函数内部自行 ctx.save() / ctx.restore()，不污染外部状态。
 * 尺寸基准是球半径 api.r（世界像素，已含 view.scale）；线宽与独立像素偏移乘以 api.scale。
 * 单角色每帧 ctx 调用控制在约 130 次以内，不在帧内分配大数组。
 * 模块自包含，不依赖 game.js 内的任何工具函数，对缺失字段全部兜底。
 *
 * 注意绘制顺序：装饰层在球体本体「之前」绘制，落在 r 以内的笔画会被球体自然压住，
 * 所以外发光只取 r 之外的环带，贴边纹样则刻意从 r 略微外扩，观感像刻在球壳上。
 *
 * 角色：
 *   blaze — 宿傩 / SUKUNA：双层血焰尖舌、咒力刺青弧与刺钩、斩击残痕、四目暗光；
 *           前摇 / 挥砍时火焰沿速度方向拉长拖曳。
 *   frost — 五条悟 / GOJO：无下限涟漪、六眼断续光环、斥力微粒、术式残影；
 *           cast 时所有环收缩回弹、attack 时甩出一道亮弧。
 */
(function (global) {
  "use strict";

  var TAU = Math.PI * 2;

  // 防御式取用共享注册表：character-render.js 可能先于本文件加载，也可能没有。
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

  // 把两个 "r, g, b" 按比例混合，用来从 palette 派生更深一档的血色。
  function mixRgb(a, b, amount) {
    var pa = String(a).split(",");
    var pb = String(b).split(",");
    var ar = parseInt(pa[0], 10);
    var ag = parseInt(pa[1], 10);
    var ab = parseInt(pa[2], 10);
    var br = parseInt(pb[0], 10);
    var bg = parseInt(pb[1], 10);
    var bb = parseInt(pb[2], 10);
    if (!isFinite(ar) || !isFinite(ag) || !isFinite(ab) || !isFinite(br) || !isFinite(bg) || !isFinite(bb)) {
      return a;
    }
    var k = clamp(amount, 0, 1);
    return Math.round(ar + (br - ar) * k) + ", "
      + Math.round(ag + (bg - ag) * k) + ", "
      + Math.round(ab + (bb - ab) * k);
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

  // 统一的收尾：无论中途发生什么，都不把 save / restore 计数和异常漏给外部。
  function beginFrame(ctx) {
    if (!ctx || typeof ctx.save !== "function" || typeof ctx.restore !== "function") return false;
    try {
      ctx.save();
      return true;
    } catch (error) {
      return false;
    }
  }

  function endFrame(ctx) {
    try {
      ctx.restore();
    } catch (error) {
      // 忽略：装饰层收尾失败也不能影响整帧渲染。
    }
  }

  /* ══════════════════════════ blaze / 宿傩 ══════════════════════════ */

  function drawBlaze(ctx, fighter, t, api) {
    if (!ctx) return;
    var s = resolve(fighter, t, api);
    if (!s) return;
    if (!beginFrame(ctx)) return;

    var x = s.x;
    var y = s.y;
    var r = s.r;
    var scale = s.scale;
    var pal = s.palette || EMPTY_PALETTE;
    var crimson = rgbOf(pal.color, "230, 63, 83");
    var ember = rgbOf(pal.hot, "255, 141, 104");
    var scar = rgbOf(pal.deep, "77, 7, 21");
    // 外焰用偏深的血红而不是亮红：lighter 叠加会让亮红越叠越粉，压深一档才是「血焰」。
    var blood = mixRgb(crimson, scar, 0.5);
    var meter = clamp(s.meterPct / 100, 0, 1);
    var pulse = s.pulse;
    var time = s.t;
    var action = s.action;
    var windup = action === "windup";
    var striking = action === "attack";
    var fury = striking ? 1 : windup ? 0.7 : 0;
    var lw = 1.15 * scale;

    try {
      /* 1. 血焰外焰：两层不规则尖端火舌（贝塞尔勾出的火焰轮廓），lighter 叠加；
       *    windup / attack 时整体沿 velocityAngle 拉长拖曳。
       *    外焰 = 6 条暗红宽舌，内焰 = 5 条 hot 暖色窄舌；两层反向旋转、舌长舌宽各自不同，
       *    再叠一层圆形血色体积光，避免把火焰读成一块规则多边形。 */
      var drag = 1 + fury * (0.2 + s.speedRatio * 0.38);
      var flameAngle = s.velocityAngle;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(flameAngle);
      ctx.scale(drag, 1 - fury * 0.05);
      ctx.rotate(-flameAngle);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // 血色体积光：圆形径向渐变，不跟随火舌轮廓。
      var bloodGlow = ctx.createRadialGradient(0, 0, r * 0.92, 0, 0, r * (1.95 + pulse * 0.1));
      bloodGlow.addColorStop(0, "rgba(" + crimson + ", " + (0.2 + pulse * 0.08).toFixed(3) + ")");
      bloodGlow.addColorStop(0.55, "rgba(" + crimson + ", " + (0.055 + pulse * 0.035).toFixed(3) + ")");
      bloodGlow.addColorStop(1, "rgba(" + crimson + ", 0)");
      ctx.fillStyle = bloodGlow;
      ctx.beginPath();
      ctx.arc(0, 0, r * (1.95 + pulse * 0.1), 0, TAU);
      ctx.fill();

      // 外焰：6 条舌长、舌宽、倾角都不同的暗红火舌。
      var outerStep = TAU / 6;
      var outerSpin = time * 0.3;
      ctx.strokeStyle = "rgba(" + blood + ", " + (0.34 + pulse * 0.12 + meter * 0.1).toFixed(3) + ")";
      ctx.lineWidth = r * 0.12;
      ctx.beginPath();
      for (var fa = 0; fa < 6; fa += 1) {
        var outA = fa * outerStep + outerSpin + 0.3 * Math.sin(time * 0.7 + fa * 2.4);
        var nextA = ((fa + 1) % 6) * outerStep + outerSpin + 0.3 * Math.sin(time * 0.7 + ((fa + 1) % 6) * 2.4);
        var outValley = r * (1.08 + 0.05 * Math.sin(time * 2.1 + fa * 1.3));
        var tipLen = r * (1.3
          + 0.42 * (0.5 + 0.5 * Math.sin(time * 3.3 + fa * 2.7))
          + 0.2 * (((fa * 5) % 4) / 3));
        var tipA = outA + outerStep * 0.5 + 0.24 * Math.sin(time * 1.9 + fa * 1.1) + (fa % 2 === 0 ? 0.08 : -0.1);
        var outX = Math.cos(outA) * outValley;
        var outY = Math.sin(outA) * outValley;
        var tipX = Math.cos(tipA) * tipLen;
        var tipY = Math.sin(tipA) * tipLen;
        var nextX = Math.cos(nextA) * outValley;
        var nextY = Math.sin(nextA) * outValley;
        var c1A = outA + outerStep * 0.17;
        var c2A = tipA - outerStep * 0.1;
        var c3A = tipA + outerStep * 0.1;
        var c4A = nextA - outerStep * 0.17;
        if (fa === 0) ctx.moveTo(outX, outY);
        ctx.bezierCurveTo(
          Math.cos(c1A) * outValley * 1.02, Math.sin(c1A) * outValley * 1.02,
          Math.cos(c2A) * tipLen * 0.62, Math.sin(c2A) * tipLen * 0.62,
          tipX, tipY
        );
        ctx.bezierCurveTo(
          Math.cos(c3A) * tipLen * 0.62, Math.sin(c3A) * tipLen * 0.62,
          Math.cos(c4A) * outValley * 1.02, Math.sin(c4A) * outValley * 1.02,
          nextX, nextY
        );
      }
      ctx.closePath();
      ctx.stroke();

      // 内焰：hot 暖色窄舌，反向旋转、半径更小，火舌尖从外焰缝隙里探出来。
      var innerStep = TAU / 5;
      var innerSpin = -time * 0.46;
      ctx.strokeStyle = "rgba(" + ember + ", " + (0.32 + pulse * 0.18 + meter * 0.08).toFixed(3) + ")";
      ctx.lineWidth = r * 0.062;
      ctx.beginPath();
      for (var fb = 0; fb < 5; fb += 1) {
        var inA = fb * innerStep + innerSpin + 0.26 * Math.sin(time * 1.2 + fb * 2.0);
        var inNextA = ((fb + 1) % 5) * innerStep + innerSpin + 0.26 * Math.sin(time * 1.2 + ((fb + 1) % 5) * 2.0);
        var inValley = r * (1.02 + 0.04 * Math.sin(time * 2.6 + fb * 1.7));
        var inTipLen = r * (1.1
          + 0.3 * (0.5 + 0.5 * Math.sin(time * 4.6 + fb * 2.1))
          + 0.14 * (((fb * 3) % 4) / 3));
        var inTipA = inA + innerStep * 0.5 + 0.2 * Math.sin(time * 2.7 + fb * 1.5) + (fb % 2 === 0 ? -0.07 : 0.09);
        var inX = Math.cos(inA) * inValley;
        var inY = Math.sin(inA) * inValley;
        var inTipX = Math.cos(inTipA) * inTipLen;
        var inTipY = Math.sin(inTipA) * inTipLen;
        var inNextX = Math.cos(inNextA) * inValley;
        var inNextY = Math.sin(inNextA) * inValley;
        var d1A = inA + innerStep * 0.17;
        var d2A = inTipA - innerStep * 0.1;
        var d3A = inTipA + innerStep * 0.1;
        var d4A = inNextA - innerStep * 0.17;
        if (fb === 0) ctx.moveTo(inX, inY);
        ctx.bezierCurveTo(
          Math.cos(d1A) * inValley * 1.02, Math.sin(d1A) * inValley * 1.02,
          Math.cos(d2A) * inTipLen * 0.64, Math.sin(d2A) * inTipLen * 0.64,
          inTipX, inTipY
        );
        ctx.bezierCurveTo(
          Math.cos(d3A) * inTipLen * 0.64, Math.sin(d3A) * inTipLen * 0.64,
          Math.cos(d4A) * inValley * 1.02, Math.sin(d4A) * inValley * 1.02,
          inNextX, inNextY
        );
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      /* 2. 咒力刺青：压在血焰之上的黑色弧线 + 向外挑出的刺钩，像刻在球壳上的纹样；
       *    弧线贴在球体边缘，被球体本体压掉内侧，只留贴着轮廓的深色刻痕。 */
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * 0.16);
      ctx.globalCompositeOperation = "source-over";
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(" + scar + ", " + (0.62 + pulse * 0.1 + meter * 0.1).toFixed(3) + ")";
      ctx.lineWidth = r * 0.12;
      ctx.beginPath();
      for (var m = 0; m < 3; m += 1) {
        var markStart = m * (TAU / 3) + 0.35;
        ctx.arc(0, 0, r * 1.07, markStart, markStart + 0.72 + (m % 3) * 0.2);
      }
      ctx.stroke();
      // 刺钩：从边缘向外弯出的细黑线，让纹样不只是一圈描边。
      ctx.strokeStyle = "rgba(" + scar + ", " + (0.5 + meter * 0.16).toFixed(3) + ")";
      ctx.lineWidth = Math.max(1, lw * 1.05);
      ctx.beginPath();
      for (var hook = 0; hook < 4; hook += 1) {
        var hookA = hook * (TAU / 4) + 0.6 + Math.sin(time * 0.4 + hook) * 0.1;
        var hookCtrlA = hookA + 0.16;
        var hookEndA = hookA + 0.3;
        ctx.moveTo(Math.cos(hookA) * r * 1.0, Math.sin(hookA) * r * 1.0);
        ctx.quadraticCurveTo(
          Math.cos(hookCtrlA) * r * 1.17,
          Math.sin(hookCtrlA) * r * 1.17,
          Math.cos(hookEndA) * r * 1.2,
          Math.sin(hookEndA) * r * 1.2
        );
      }
      ctx.stroke();
      ctx.restore();

      /* 3. 斩击残痕：三道细长斜向刀痕绕球缓慢漂移；残留浓度随咒力（meterPct）提高。 */
      var slashAlpha = 0.08 + meter * 0.62;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * 0.2);
      ctx.globalCompositeOperation = "lighter";
      // 刀痕本体：两头收尖的细长四边形。
      ctx.fillStyle = "rgba(255, 220, 212, " + (slashAlpha * 0.5).toFixed(3) + ")";
      ctx.beginPath();
      for (var si = 0; si < 3; si += 1) {
        var slashA = si * (TAU / 3) + 0.7 + Math.sin(time * 0.5 + si) * 0.12;
        var slashR = r * (1.45 + (si % 2) * 0.28);
        var slashX = Math.cos(slashA) * slashR;
        var slashY = Math.sin(slashA) * slashR;
        var slashDir = slashA + Math.PI * 0.5 + 0.55;
        var dirX = Math.cos(slashDir);
        var dirY = Math.sin(slashDir);
        var normX = -dirY;
        var normY = dirX;
        var slashLen = r * (0.85 + (si % 2) * 0.28);
        var slashHalf = r * 0.055;
        ctx.moveTo(slashX + dirX * slashLen, slashY + dirY * slashLen);
        ctx.lineTo(slashX + dirX * slashLen * 0.18 + normX * slashHalf, slashY + dirY * slashLen * 0.18 + normY * slashHalf);
        ctx.lineTo(slashX - dirX * slashLen * 0.82, slashY - dirY * slashLen * 0.82);
        ctx.lineTo(slashX + dirX * slashLen * 0.18 - normX * slashHalf, slashY + dirY * slashLen * 0.18 - normY * slashHalf);
      }
      ctx.fill();
      // 刀痕外晕：拉长的细线，让斩击轨迹像在空中停留。
      ctx.strokeStyle = "rgba(" + ember + ", " + (slashAlpha * 0.34).toFixed(3) + ")";
      ctx.lineWidth = Math.max(1, lw * 0.8);
      ctx.beginPath();
      for (var sj = 0; sj < 3; sj += 1) {
        var glowA = sj * (TAU / 3) + 0.7 + Math.sin(time * 0.5 + sj) * 0.12;
        var glowR = r * (1.45 + (sj % 2) * 0.28);
        var glowX = Math.cos(glowA) * glowR;
        var glowY = Math.sin(glowA) * glowR;
        var glowDir = glowA + Math.PI * 0.5 + 0.55;
        var glowDirX = Math.cos(glowDir);
        var glowDirY = Math.sin(glowDir);
        var glowLen = r * (1.15 + (sj % 2) * 0.35);
        ctx.moveTo(glowX - glowDirX * glowLen, glowY - glowDirY * glowLen);
        ctx.lineTo(glowX + glowDirX * glowLen, glowY + glowDirY * glowLen);
      }
      ctx.stroke();
      ctx.restore();

      /* 4. 四目暗示：球体上方左右各一点暗红光（不是眼睛，只是「四目」的压迫感）；attack 时短暂变亮。
       *    先铺 additive 的暗红光晕，再用 source-over 压一枚深色瞳点，让它从火焰里透出来而不是被点成粉色。 */
      var eyeGlow = clamp(0.28 + pulse * 0.16 + (striking ? 0.42 : 0) + (windup ? 0.2 : 0), 0, 1);
      var eyeR = r * (0.062 + fury * 0.018);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "rgba(" + blood + ", " + (eyeGlow * 0.5).toFixed(3) + ")";
      ctx.beginPath();
      for (var ei = 0; ei < 2; ei += 1) {
        var eyeA = -Math.PI * 0.5 + (ei === 0 ? -0.72 : 0.72);
        var eyeX = x + Math.cos(eyeA) * r * 1.2;
        var eyeY = y + Math.sin(eyeA) * r * 1.2;
        ctx.moveTo(eyeX + eyeR * 2.4, eyeY);
        ctx.arc(eyeX, eyeY, eyeR * 2.4, 0, TAU);
      }
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(" + scar + ", " + (0.6 + eyeGlow * 0.32).toFixed(3) + ")";
      ctx.beginPath();
      for (var ej = 0; ej < 2; ej += 1) {
        var coreEyesA = -Math.PI * 0.5 + (ej === 0 ? -0.72 : 0.72);
        var coreEyesX = x + Math.cos(coreEyesA) * r * 1.2;
        var coreEyesY = y + Math.sin(coreEyesA) * r * 1.2;
        ctx.moveTo(coreEyesX + eyeR, coreEyesY);
        ctx.arc(coreEyesX, coreEyesY, eyeR, 0, TAU);
      }
      ctx.fill();
      ctx.restore();
    } catch (error) {
      // 装饰层异常绝不能把整帧渲染带崩。
    } finally {
      endFrame(ctx);
    }
  }

  /* ══════════════════════════ frost / 五条悟 ══════════════════════════ */

  function drawFrost(ctx, fighter, t, api) {
    if (!ctx) return;
    var s = resolve(fighter, t, api);
    if (!s) return;
    if (!beginFrame(ctx)) return;

    var x = s.x;
    var y = s.y;
    var r = s.r;
    var scale = s.scale;
    var pal = s.palette || EMPTY_PALETTE;
    var ice = rgbOf(pal.rgb, "88, 207, 255");
    var pale = rgbOf(pal.hot, "159, 238, 255");
    var meter = clamp(s.meterPct / 100, 0, 1);
    var pulse = s.pulse;
    var time = s.t;
    var action = s.action;
    var casting = action === "cast";
    var striking = action === "attack";
    var lw = 1.15 * scale;
    // cast 时所有环按呼吸收缩一次再弹开（0.82 → 1.12），收招后回到 1。
    var breath = casting ? 0.82 + pulse * 0.3 : 1;

    try {
      /* 1. 无下限涟漪：三层极细同心圆由内向外扩散淡出，像空间被持续、轻微地推开。 */
      ctx.save();
      ctx.translate(x, y);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = Math.max(0.7, 0.62 * scale);
      ctx.strokeStyle = "rgba(" + pale + ", 1)";
      for (var i = 0; i < 3; i += 1) {
        var phase = (time * 0.24 + i / 3) % 1;
        if (phase < 0) phase += 1;
        ctx.globalAlpha = (1 - phase) * (0.26 + pulse * 0.14 + meter * 0.1);
        ctx.beginPath();
        ctx.arc(0, 0, r * (1.08 + phase * (1.05 + meter * 0.3)) * breath, 0, TAU);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      /* 2. 六眼光环：一圈断续的蓝色细环，按周向 6 等分切成弧段并缓慢自转，亮度随咒力提升。 */
      var ringR = r * 1.44 * breath;
      var seg = (TAU * ringR) / 6;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "butt";
      ctx.strokeStyle = "rgba(" + ice + ", " + (0.3 + meter * 0.44 + pulse * 0.08).toFixed(3) + ")";
      ctx.lineWidth = Math.max(1, 1.05 * scale);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, TAU);
      ctx.setLineDash([seg * 0.62, seg * 0.38]);
      ctx.lineDashOffset = -time * ringR * 0.5;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
      // 外侧再补一圈更淡的完整细环，给光环一点厚度。
      ctx.strokeStyle = "rgba(" + ice + ", " + (0.12 + meter * 0.18).toFixed(3) + ")";
      ctx.lineWidth = Math.max(1, 0.75 * scale);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.6 * breath, 0, TAU);
      ctx.stroke();
      ctx.restore();

      /* 3. 斥力微粒：6 颗细小蓝色光点绕球公转，比光环快一拍并带径向抖动（赫的斥力残响）。 */
      ctx.save();
      ctx.translate(x, y);
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "rgba(" + pale + ", " + (0.16 + pulse * 0.14).toFixed(3) + ")";
      ctx.beginPath();
      for (var p = 0; p < 6; p += 1) {
        var dotA = time * (0.95 + p * 0.04) + (p / 6) * TAU;
        var dotR = r * (1.5 + Math.sin(time * 2.4 + p * 1.9) * 0.16) * breath;
        var dotX = Math.cos(dotA) * dotR;
        var dotY = Math.sin(dotA) * dotR * 0.86;
        var haloR = r * 0.1;
        ctx.moveTo(dotX + haloR, dotY);
        ctx.arc(dotX, dotY, haloR, 0, TAU);
      }
      ctx.fill();
      ctx.fillStyle = "rgba(244, 253, 255, " + (0.5 + pulse * 0.32).toFixed(3) + ")";
      ctx.beginPath();
      for (var q = 0; q < 6; q += 1) {
        var coreA = time * (0.95 + q * 0.04) + (q / 6) * TAU;
        var coreR = r * (1.5 + Math.sin(time * 2.4 + q * 1.9) * 0.16) * breath;
        var coreX = Math.cos(coreA) * coreR;
        var coreY = Math.sin(coreA) * coreR * 0.86;
        var pinR = r * 0.038;
        ctx.moveTo(coreX + pinR, coreY);
        ctx.arc(coreX, coreY, pinR, 0, TAU);
      }
      ctx.fill();
      ctx.restore();

      /* 4. 术式残影：球体后方一个半透明圆环，朝 velocityAngle 反方向偏移，移动越快越明显。 */
      var backDist = r * (0.4 + s.speedRatio * 0.5);
      var backX = x + Math.cos(s.velocityAngle + Math.PI) * backDist;
      var backY = y + Math.sin(s.velocityAngle + Math.PI) * backDist;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(" + ice + ", " + (0.14 + s.speedRatio * 0.26 + meter * 0.06).toFixed(3) + ")";
      ctx.lineWidth = Math.max(1, lw * 1.1);
      ctx.beginPath();
      ctx.arc(backX, backY, r * 1.18, 0, TAU);
      ctx.stroke();
      ctx.restore();

      /* 5. attack：光环上甩出一道亮弧，对应咒力拳 / 苍的发力瞬间。 */
      if (striking) {
        var flashA = s.velocityAngle - 0.9;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "rgba(240, 252, 255, " + (0.42 + pulse * 0.34).toFixed(3) + ")";
        ctx.lineWidth = Math.max(1.4, 1.9 * scale);
        ctx.beginPath();
        ctx.arc(x, y, r * (1.52 + meter * 0.1) * breath, flashA, flashA + 1.15);
        ctx.stroke();
        ctx.restore();
      }
    } catch (error) {
      // 装饰层异常绝不能把整帧渲染带崩。
    } finally {
      endFrame(ctx);
    }
  }

  /* ────────────────────────── 注册 ────────────────────────── */

  // 只注册本模块负责的角色；character-render.js 已注册的 archer / cyrene 一律不碰。
  R.blaze = drawBlaze;
  R.frost = drawFrost;

  // 角色重命名 / 别名引用时的兜底，保证 game.js 总能命中装饰层（不覆盖已有键）。
  if (!R.sukuna) R.sukuna = drawBlaze;
  if (!R.gojo) R.gojo = drawFrost;

  // 供测试页检查
  R.__blazeFrostReady = true;
})(typeof window !== "undefined" ? window : this);
