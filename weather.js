/*!
 * weather.js — 天气与时段视觉模块（classic script，非 ES module）
 *
 * 契约（game.js 调用）：
 *   var weather = new window.BallArenaWeather({ seed: 123 });
 *   weather.setKind("rain");         // "clear" | "rain" | "storm" | "night" | "sand"
 *   weather.next();                  // 顺序切到下一个：clear → rain → storm → night → sand → clear
 *   weather.update(dt);              // 每帧推进：过渡淡入、闪电计时、涟漪扩散
 *   weather.drawBack(ctx, view, t);  // 画在角色【背后】：地面湿痕 / 雾 / 夜色
 *   weather.drawFront(ctx, view, t); // 画在角色【前面】：雨丝 / 沙尘 / 闪电 / 暗角
 *   weather.modifiers();             // { lightningRange, accuracy, visibility }
 *
 * ctx 已经是屏幕坐标（调用方已在世界坐标 restore 之后），0,0 ~ view.w/view.h 即战场可视区。
 * 所有绘制都在函数内 ctx.save() / ctx.restore()，不污染外部状态。
 * 对 ctx / view / t 缺失全部兜底；粒子只在天气切换时重建；固定种子伪随机，同 seed 可复现。
 * 每帧粒子量：rain 90 · storm 130 · sand 120 · night 18（全部 < 150）。
 */
(function (global) {
  "use strict";

  var TAU = Math.PI * 2;

  var KINDS = ["clear", "rain", "storm", "night", "sand"];
  var KIND_INDEX = { clear: 0, rain: 1, storm: 2, night: 3, sand: 4 };

  var TRANSITION_SECONDS = 0.6;

  // 雨丝约 12° 倾角：向下坠落的同时向右偏移。
  var RAIN_TILT = (12 * Math.PI) / 180;
  var RAIN_SIN = Math.sin(RAIN_TILT);
  var RAIN_COS = Math.cos(RAIN_TILT);
  var RAIN_SLANT = Math.tan(RAIN_TILT);

  // 透明度分档：同档雨丝 / 沙尘批量成一条路径，减少每帧状态切换。
  var RAIN_ALPHAS = [0.1, 0.16, 0.22, 0.28];
  var STORM_ALPHAS = [0.12, 0.19, 0.26, 0.32];
  var SAND_ALPHAS = [0.18, 0.27, 0.36];
  var SAND_COLORS = ["217, 180, 122", "236, 208, 162", "188, 146, 92"];

  var RAIN_COUNT = 90;
  var STORM_COUNT = 130;
  var SAND_COUNT = 120;
  var NIGHT_DOT_COUNT = 18;
  var RIPPLE_SLOTS = 3;
  var RIPPLE_LIFE = 1.3;

  // 一次全屏白闪约 0.16s：前 2 帧最亮（≈1–2 帧），随后迅速衰减。
  var FLASH_HOLD = 0.034;
  var FLASH_DECAY = 0.12;

  var MODIFIERS = {
    clear: { lightningRange: 1, accuracy: 1, visibility: 1 },
    rain: { lightningRange: 1, accuracy: 1, visibility: 0.85 },
    storm: { lightningRange: 1.25, accuracy: 1, visibility: 0.7 },
    night: { lightningRange: 1, accuracy: 1, visibility: 0.55 },
    sand: { lightningRange: 1, accuracy: 0.82, visibility: 0.6 }
  };

  /* ────────────────────────── 小工具 ────────────────────────── */

  function num(value, fallback) {
    return typeof value === "number" && isFinite(value) ? value : fallback;
  }

  function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
  }

  // 0..1 的平滑曲线，用于 0.6s 过渡淡入。
  function smoothFade(value) {
    var f = clamp(num(value, 1), 0, 1);
    return f * f * (3 - 2 * f);
  }

  // mulberry32：固定种子伪随机，速度快、跨实例可复现。
  function createRng(seed) {
    var state = (Math.floor(num(seed, 1)) >>> 0) || 1;
    return function () {
      state = (state + 0x6d2b79f5) | 0;
      var t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rgba(rgb, alpha) {
    return "rgba(" + rgb + ", " + alpha.toFixed(3) + ")";
  }

  /* ══════════════════════════ 构造 / 状态 ══════════════════════════ */

  function BallArenaWeather(options) {
    if (!(this instanceof BallArenaWeather)) return new BallArenaWeather(options);
    var opts = options && typeof options === "object" ? options : {};

    this.seed = Math.floor(num(opts.seed, 1)) || 1;
    this.kind = "clear";
    this.index = 0;

    this._rng = createRng(this.seed);
    this._clock = 0;
    this._everUpdated = false;
    this._transition = 1; // 初始直接完整显示，避免首帧空白

    // 粒子只在天气切换时重建，这里全部是容器引用。
    this._streaks = null;
    this._sand = null;
    this._dots = null;
    this._bands = null;
    this._particleCount = 0;
    this._particleSig = 0;

    // 矩形涟漪槽位固定 3 个，运行时只改字段，不再分配。
    this._ripples = new Array(RIPPLE_SLOTS);
    for (var i = 0; i < RIPPLE_SLOTS; i += 1) {
      this._ripples[i] = { active: false, x: 0, y: 0, age: 0, spread: 0 };
    }
    this._rippleTimer = 0;

    // 闪电几何：归一化坐标，切换到 storm 时原地填点。
    this._flash = 0;
    this._flashAge = 0;
    this._lightningTimer = 0;
    this._boltX = new Array(10);
    this._boltY = new Array(10);
    this._boltBranchX = [new Array(5), new Array(5), new Array(5)];
    this._boltBranchY = [new Array(5), new Array(5), new Array(5)];
    this._boltBranchCount = 0;
    this._boltReady = false;

    this._buildWeather(0);
  }

  // 切换天气时重建该天气的粒子 / 装饰数据（每帧不分配）。
  BallArenaWeather.prototype._buildWeather = function (index) {
    var kind = KINDS[index];
    var rng = createRng((this.seed ^ ((index + 1) * 0x9e3779b1)) >>> 0);
    var sig = (this.seed ^ ((index + 1) * 2654435761)) >>> 0;

    this._streaks = null;
    this._sand = null;
    this._dots = null;
    this._bands = null;
    this._particleCount = 0;

    if (kind === "rain" || kind === "storm") {
      var count = kind === "rain" ? RAIN_COUNT : STORM_COUNT;
      var streaks = new Array(count);
      for (var i = 0; i < count; i += 1) {
        var streak = {
          x: rng(),
          off: rng(),
          // 速度单位是「屏幕高度 / 秒」
          speed: kind === "rain" ? 0.55 + rng() * 0.4 : 0.72 + rng() * 0.52,
          len: kind === "rain" ? 10 + rng() * 16 : 12 + rng() * 18,
          bucket: (rng() * 4) | 0
        };
        sig = (Math.imul(sig, 31) + Math.round(streak.x * 10000) + Math.round(streak.off * 10000) +
          Math.round(streak.speed * 1000) + Math.round(streak.len * 10) + streak.bucket) | 0;
        streaks[i] = streak;
      }
      this._streaks = streaks;
      this._particleCount = count;

      var bandCount = kind === "rain" ? 5 : 6;
      var bands = new Array(bandCount);
      for (var b = 0; b < bandCount; b += 1) {
        bands[b] = {
          y: 0.64 + rng() * 0.3,
          halfW: 0.16 + rng() * 0.26,
          halfH: 2 + rng() * 2.8,
          alpha: kind === "rain" ? 0.06 + rng() * 0.06 : 0.09 + rng() * 0.09,
          phase: rng() * TAU,
          rate: 0.4 + rng() * 0.9
        };
        sig = (Math.imul(sig, 31) + Math.round(bands[b].y * 1000) + Math.round(bands[b].alpha * 1000)) | 0;
      }
      this._bands = bands;
    } else if (kind === "sand") {
      var particles = new Array(SAND_COUNT);
      for (var s = 0; s < SAND_COUNT; s += 1) {
        var p = {
          x: rng(),
          y: 0.12 + rng() * 0.86,
          speed: 0.14 + rng() * 0.3, // 屏幕宽度 / 秒
          size: 1.2 + rng() * 1.8,
          bucket: (rng() * SAND_ALPHAS.length) | 0,
          amp: 1.5 + rng() * 7,
          wob: 0.6 + rng() * 2.2,
          phase: rng() * TAU
        };
        sig = (Math.imul(sig, 31) + Math.round(p.x * 10000) + Math.round(p.y * 10000) +
          Math.round(p.speed * 1000) + Math.round(p.size * 100) + p.bucket +
          Math.round(p.amp * 100) + Math.round(p.wob * 100) + Math.round(p.phase * 100)) | 0;
        particles[s] = p;
      }
      this._sand = particles;
      this._particleCount = SAND_COUNT;
    } else if (kind === "night") {
      var dots = new Array(NIGHT_DOT_COUNT);
      for (var d = 0; d < NIGHT_DOT_COUNT; d += 1) {
        dots[d] = {
          x: rng(),
          y: 0.55 + rng() * 0.4,
          r: 1.1 + rng() * 2.1,
          phase: rng() * TAU,
          rate: 0.8 + rng() * 2.6
        };
        sig = (Math.imul(sig, 31) + Math.round(dots[d].x * 10000) + Math.round(dots[d].y * 10000) +
          Math.round(dots[d].r * 100) + Math.round(dots[d].phase * 100)) | 0;
      }
      this._dots = dots;
      this._particleCount = NIGHT_DOT_COUNT;
    }

    this._particleSig = sig;

    // 天气专属计时器：只用实例级 RNG，保证同 seed 同调用顺序可复现。
    this._flash = 0;
    this._flashAge = 0;
    this._boltReady = false;
    this._boltBranchCount = 0;

    if (kind === "storm") {
      this._lightningTimer = 2 + this._rng() * 4; // 每隔 2–6 秒一次闪电
    } else {
      this._lightningTimer = 0;
    }

    if (kind === "rain") {
      for (var r = 0; r < RIPPLE_SLOTS; r += 1) this._ripples[r].active = false;
      this._rippleTimer = 3 + this._rng() * 2; // 每 3–5 秒一道涟漪
    } else {
      this._rippleTimer = 0;
    }
  };

  /* ────────────────────────── 对外 API ────────────────────────── */

  BallArenaWeather.prototype.setKind = function (kind) {
    if (typeof kind !== "string") return false;
    var idx = KIND_INDEX[kind];
    if (typeof idx !== "number") return false;
    if (idx === this.index) return true; // 同一种天气不重复重建

    this.index = idx;
    this.kind = KINDS[idx];
    this._transition = 0; // 0.6s 过渡淡入起点
    this._buildWeather(idx);
    return true;
  };

  BallArenaWeather.prototype.next = function () {
    var idx = (this.index + 1) % KINDS.length;
    this.setKind(KINDS[idx]);
    return this.kind;
  };

  BallArenaWeather.prototype.update = function (dt) {
    // 大 dt（切标签页回来）只推进一小步，避免闪电 / 过渡瞬间跳完。
    var step = clamp(num(dt, 0), 0, 0.25);
    this._everUpdated = true;
    this._clock += step;

    if (this._transition < 1) {
      this._transition = Math.min(1, this._transition + step / TRANSITION_SECONDS);
    }

    // 闪电衰减：hold 段满亮，随后 0.12s 内熄灭。
    if (this._flash > 0) {
      this._flashAge += step;
      if (this._flashAge <= FLASH_HOLD) {
        this._flash = 1;
      } else if (this._flashAge < FLASH_HOLD + FLASH_DECAY) {
        this._flash = 1 - (this._flashAge - FLASH_HOLD) / FLASH_DECAY;
      } else {
        this._flash = 0;
        this._boltReady = false;
      }
    }

    // 涟漪老化：所有天气下都推进，切走后不会留下残影。
    var ripples = this._ripples;
    for (var i = 0; i < ripples.length; i += 1) {
      var ripple = ripples[i];
      if (!ripple.active) continue;
      ripple.age += step;
      if (ripple.age >= RIPPLE_LIFE) {
        ripple.active = false;
        ripple.age = 0;
      }
    }

    if (this.kind === "rain") {
      this._rippleTimer -= step;
      if (this._rippleTimer <= 0) {
        this._rippleTimer = 3 + this._rng() * 2;
        this._spawnRipple();
      }
    } else if (this.kind === "storm") {
      this._lightningTimer -= step;
      if (this._lightningTimer <= 0) {
        this._lightningTimer = 2 + this._rng() * 4;
        this._strike();
      }
    }
  };

  BallArenaWeather.prototype.modifiers = function () {
    var mods = MODIFIERS[this.kind] || MODIFIERS.clear;
    // 每次返回新对象，调用方随便改不会污染内部值。
    return {
      lightningRange: mods.lightningRange,
      accuracy: mods.accuracy,
      visibility: mods.visibility
    };
  };

  // 供测试页核对（不属于游戏契约）：过渡值 / 闪电强度 / 粒子签名等。
  BallArenaWeather.prototype.debugState = function () {
    var activeRipples = 0;
    var maxRippleAge = 0;
    for (var i = 0; i < this._ripples.length; i += 1) {
      var ripple = this._ripples[i];
      if (!ripple.active) continue;
      activeRipples += 1;
      if (ripple.age > maxRippleAge) maxRippleAge = ripple.age;
    }
    return {
      kind: this.kind,
      index: this.index,
      transition: this._transition,
      time: this._clock,
      flash: this._flash,
      particles: this._particleCount,
      particleSig: this._particleSig,
      ripples: activeRipples,
      rippleAge: maxRippleAge,
      lightningTimer: this._lightningTimer
    };
  };

  /* ────────────────────────── 事件：涟漪 / 闪电 ────────────────────────── */

  BallArenaWeather.prototype._spawnRipple = function () {
    for (var i = 0; i < this._ripples.length; i += 1) {
      var ripple = this._ripples[i];
      if (ripple.active) continue;
      ripple.active = true;
      ripple.x = 0.08 + this._rng() * 0.84;
      ripple.y = 0.68 + this._rng() * 0.24;
      ripple.age = 0;
      ripple.spread = 8 + this._rng() * 26;
      return;
    }
  };

  // 生成一次分叉闪电：归一化坐标，绘制时再乘 view.w / view.h。
  BallArenaWeather.prototype._strike = function () {
    this._flash = 1;
    this._flashAge = 0;
    this._boltReady = true;

    var rng = this._rng;
    var mainX = this._boltX;
    var mainY = this._boltY;
    var n = mainX.length;
    var endY = 0.55 + rng() * 0.36;
    var x = 0.18 + rng() * 0.64;

    for (var i = 0; i < n; i += 1) {
      if (i > 0) x = clamp(x + (rng() - 0.5) * 0.14, 0.04, 0.96);
      mainX[i] = x;
      mainY[i] = -0.05 + (endY + 0.05) * (i / (n - 1)) + (rng() - 0.5) * 0.015;
    }

    var branches = 2 + (rng() < 0.6 ? 1 : 0);
    this._boltBranchCount = branches;
    for (var b = 0; b < branches; b += 1) {
      var start = 2 + ((rng() * 4) | 0); // 从主电光中段分叉
      var bx = this._boltBranchX[b];
      var by = this._boltBranchY[b];
      var px = mainX[start];
      var py = mainY[start];
      var dir = rng() < 0.5 ? -1 : 1;
      for (var j = 0; j < bx.length; j += 1) {
        if (j > 0) {
          px = clamp(px + dir * (0.04 + rng() * 0.08), 0.02, 0.98);
          py += 0.05 + rng() * 0.1;
        }
        bx[j] = px;
        by[j] = py;
      }
    }
  };

  /* ══════════════════════════ 背后层 ══════════════════════════ */

  BallArenaWeather.prototype.drawBack = function (ctx, view, t) {
    if (!ctx || typeof ctx !== "object") return;
    var w = view && typeof view === "object" ? num(view.w, 0) : 0;
    var h = view && typeof view === "object" ? num(view.h, 0) : 0;
    if (!(w > 0) || !(h > 0)) return;

    var time = num(t, this._clock);
    var fade = this._everUpdated ? smoothFade(this._transition) : 1;
    var kind = this.kind;

    ctx.save();
    try {
      if (kind === "rain") this._drawRainBack(ctx, w, h, time, fade);
      else if (kind === "storm") this._drawStormBack(ctx, w, h, time, fade);
      else if (kind === "night") this._drawNightBack(ctx, w, h, time, fade);
      else if (kind === "sand") this._drawSandBack(ctx, w, h, time, fade);
      else this._drawClearBack(ctx, w, h, time, fade);
    } finally {
      ctx.restore();
    }
  };

  BallArenaWeather.prototype._drawClearBack = function (ctx, w, h, time, fade) {
    if (fade <= 0.002) return;
    ctx.globalCompositeOperation = "source-over";

    // 极淡的暖色天光：只在大面积留白上铺一层几乎察觉不到的暖调。
    var warm = ctx.createRadialGradient(w * 0.5, -h * 0.15, 0, w * 0.5, h * 0.35, h * 0.95);
    warm.addColorStop(0, rgba("255, 226, 168", 0.1 * fade));
    warm.addColorStop(0.55, rgba("255, 196, 138", 0.04 * fade));
    warm.addColorStop(1, rgba("255, 180, 120", 0));
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, w, h);

    // 地平线附近一条更淡的暖光带。
    var horizon = ctx.createLinearGradient(0, h * 0.46, 0, h * 0.8);
    horizon.addColorStop(0, rgba("255, 206, 150", 0));
    horizon.addColorStop(0.55, rgba("255, 206, 150", 0.055 * fade));
    horizon.addColorStop(1, rgba("255, 206, 150", 0));
    ctx.fillStyle = horizon;
    ctx.fillRect(0, h * 0.44, w, h * 0.4);
  };

  BallArenaWeather.prototype._drawRainBack = function (ctx, w, h, time, fade) {
    if (fade <= 0.002) return;
    ctx.globalCompositeOperation = "source-over";

    // 1. 远处雾气：从地平线爬升的蓝白色雾带。
    var fog = ctx.createLinearGradient(0, h * 0.18, 0, h * 0.92);
    fog.addColorStop(0, rgba("150, 188, 228", 0));
    fog.addColorStop(0.45, rgba("150, 188, 228", 0.085 * fade));
    fog.addColorStop(1, rgba("120, 158, 205", 0.035 * fade));
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, w, h);

    // 2. 地面湿润反光：底部偏冷的反光渐变，越高越淡。
    var wet = ctx.createLinearGradient(0, h * 0.56, 0, h);
    wet.addColorStop(0, rgba("122, 178, 232", 0));
    wet.addColorStop(0.55, rgba("122, 178, 232", 0.075 * fade));
    wet.addColorStop(1, rgba("88, 140, 205", 0.14 * fade));
    ctx.fillStyle = wet;
    ctx.fillRect(0, h * 0.55, w, h * 0.45);

    // 3. 横向拉伸的淡蓝高光带 = 地面水痕的反光。
    this._drawWetBands(ctx, w, h, time, fade);
  };

  BallArenaWeather.prototype._drawStormBack = function (ctx, w, h, time, fade) {
    if (fade <= 0.002) return;
    ctx.globalCompositeOperation = "source-over";

    // 1. 比 rain 更暗的冷色调。
    var dark = ctx.createLinearGradient(0, 0, 0, h);
    dark.addColorStop(0, rgba("4, 7, 18", 0.58 * fade));
    dark.addColorStop(0.5, rgba("6, 11, 26", 0.34 * fade));
    dark.addColorStop(1, rgba("9, 16, 34", 0.22 * fade));
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, w, h);

    // 2. 云层压暗：顶部厚云 + 中段第二层云带。
    var cloudTop = ctx.createLinearGradient(0, 0, 0, h * 0.42);
    cloudTop.addColorStop(0, rgba("2, 4, 12", 0.5 * fade));
    cloudTop.addColorStop(0.55, rgba("4, 8, 20", 0.22 * fade));
    cloudTop.addColorStop(1, rgba("4, 8, 20", 0));
    ctx.fillStyle = cloudTop;
    ctx.fillRect(0, 0, w, h * 0.42);

    var cloudMid = ctx.createLinearGradient(0, h * 0.16, 0, h * 0.58);
    cloudMid.addColorStop(0, rgba("3, 6, 16", 0));
    cloudMid.addColorStop(0.5, rgba("3, 6, 16", 0.18 * fade));
    cloudMid.addColorStop(1, rgba("3, 6, 16", 0));
    ctx.fillStyle = cloudMid;
    ctx.fillRect(0, h * 0.16, w, h * 0.42);

    // 3. 湿地反光比 rain 更强。
    var wet = ctx.createLinearGradient(0, h * 0.5, 0, h);
    wet.addColorStop(0, rgba("110, 168, 228", 0));
    wet.addColorStop(0.55, rgba("110, 168, 228", 0.1 * fade));
    wet.addColorStop(1, rgba("84, 138, 205", 0.18 * fade));
    ctx.fillStyle = wet;
    ctx.fillRect(0, h * 0.5, w, h * 0.5);

    this._drawWetBands(ctx, w, h, time, fade);
  };

  BallArenaWeather.prototype._drawNightBack = function (ctx, w, h, time, fade) {
    if (fade <= 0.002) return;
    ctx.globalCompositeOperation = "source-over";

    // 1. 整体压暗：深蓝黑叠层，alpha 约 0.45。
    ctx.fillStyle = rgba("5, 9, 24", 0.45 * fade);
    ctx.fillRect(0, 0, w, h);

    // 2. 顶部再压一点，避免夜色发灰。
    var sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, rgba("2, 4, 14", 0.16 * fade));
    sky.addColorStop(1, rgba("2, 4, 14", 0));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.62);

    // 3. 地面零星冷光点，缓慢明灭。
    var dots = this._dots;
    if (!dots) return;
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < dots.length; i += 1) {
      var dot = dots[i];
      var twinkle = 0.5 + 0.5 * Math.sin(time * dot.rate + dot.phase);
      var alpha = (0.14 + 0.28 * twinkle) * fade;
      if (alpha <= 0.002) continue;
      ctx.fillStyle = rgba("148, 203, 255", alpha);
      ctx.beginPath();
      ctx.arc(w * dot.x, h * dot.y, dot.r * (0.75 + 0.35 * twinkle), 0, TAU);
      ctx.fill();
    }
  };

  BallArenaWeather.prototype._drawSandBack = function (ctx, w, h, time, fade) {
    if (fade <= 0.002) return;
    ctx.globalCompositeOperation = "source-over";

    // 1. 暖黄色雾层：整体染一层土黄，越靠地面越浓。
    var fog = ctx.createLinearGradient(0, h * 0.08, 0, h);
    fog.addColorStop(0, rgba("206, 170, 110", 0.085 * fade));
    fog.addColorStop(0.55, rgba("216, 182, 124", 0.155 * fade));
    fog.addColorStop(1, rgba("200, 158, 96", 0.24 * fade));
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, w, h);

    // 2. 地平线附近更浓的一层沙霾，压住远景能见度。
    var haze = ctx.createLinearGradient(0, h * 0.42, 0, h * 0.82);
    haze.addColorStop(0, rgba("224, 190, 132", 0));
    haze.addColorStop(0.5, rgba("224, 190, 132", 0.1 * fade));
    haze.addColorStop(1, rgba("224, 190, 132", 0));
    ctx.fillStyle = haze;
    ctx.fillRect(0, h * 0.4, w, h * 0.44);
  };

  // 地面湿痕高光带（rain / storm 共用）：用横向拉伸的径向渐变做柔边高光。
  BallArenaWeather.prototype._drawWetBands = function (ctx, w, h, time, fade) {
    var bands = this._bands;
    if (!bands) return;
    ctx.globalCompositeOperation = "source-over";
    for (var i = 0; i < bands.length; i += 1) {
      var band = bands[i];
      var shine = 0.7 + 0.3 * Math.sin(time * band.rate + band.phase);
      var alpha = band.alpha * shine * fade;
      if (alpha <= 0.002) continue;
      var rx = w * band.halfW;
      if (!(rx > 1)) continue;
      ctx.save();
      ctx.translate(w * 0.5, h * band.y);
      ctx.scale(1, band.halfH / rx);
      var glow = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      glow.addColorStop(0, rgba("196, 226, 255", alpha));
      glow.addColorStop(0.5, rgba("170, 208, 255", alpha * 0.55));
      glow.addColorStop(1, rgba("150, 190, 245", 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  };

  /* ══════════════════════════ 前面层 ══════════════════════════ */

  BallArenaWeather.prototype.drawFront = function (ctx, view, t) {
    if (!ctx || typeof ctx !== "object") return;
    var w = view && typeof view === "object" ? num(view.w, 0) : 0;
    var h = view && typeof view === "object" ? num(view.h, 0) : 0;
    if (!(w > 0) || !(h > 0)) return;
    if (this.kind === "clear") return; // 晴天没有前景层

    var time = num(t, this._clock);
    var fade = this._everUpdated ? smoothFade(this._transition) : 1;
    var kind = this.kind;

    ctx.save();
    try {
      if (kind === "rain") this._drawRainFront(ctx, w, h, time, fade);
      else if (kind === "storm") this._drawStormFront(ctx, w, h, time, fade);
      else if (kind === "night") this._drawNightFront(ctx, w, h, time, fade);
      else if (kind === "sand") this._drawSandFront(ctx, w, h, time, fade);
    } finally {
      ctx.restore();
    }
  };

  BallArenaWeather.prototype._drawRainFront = function (ctx, w, h, time, fade) {
    if (fade <= 0.002) return;

    // 1. 地面涟漪：细椭圆环，扩散并淡出。
    var ripples = this._ripples;
    ctx.globalCompositeOperation = "source-over";
    ctx.lineWidth = 1;
    for (var i = 0; i < ripples.length; i += 1) {
      var ripple = ripples[i];
      if (!ripple.active) continue;
      var k = clamp(ripple.age / RIPPLE_LIFE, 0, 1);
      var radius = 6 + k * (26 + ripple.spread);
      var alpha = (1 - k) * (0.26 + 0.12 * Math.sin(k * Math.PI)) * fade;
      if (alpha <= 0.002) continue;
      ctx.strokeStyle = rgba("188, 222, 255", alpha);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(w * ripple.x, h * ripple.y, radius, radius * 0.26, 0, 0, TAU);
      ctx.stroke();
    }

    // 2. 斜向雨丝（约 12° 倾角，4 档透明度批量描边）。
    this._drawStreaks(ctx, w, h, time, fade, RAIN_ALPHAS, "186, 216, 255");
  };

  BallArenaWeather.prototype._drawStormFront = function (ctx, w, h, time, fade) {
    if (fade <= 0.002) return;

    // 1. 更密的雨丝。
    this._drawStreaks(ctx, w, h, time, fade, STORM_ALPHAS, "178, 204, 240");

    // 2. 闪电：全屏白闪 + 主电光 + 分叉。
    if (this._flash > 0.005) {
      var flash = this._flash * fade;
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = rgba("226, 238, 255", 0.6 * flash);
      ctx.fillRect(0, 0, w, h);

      if (this._boltReady && flash > 0.05) {
        var mx = this._boltX;
        var my = this._boltY;
        var n = mx.length;
        var i;

        // 外层蓝白辉光
        ctx.strokeStyle = rgba("148, 192, 255", 0.36 * flash);
        ctx.lineWidth = 7;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(mx[0] * w, my[0] * h);
        for (i = 1; i < n; i += 1) ctx.lineTo(mx[i] * w, my[i] * h);
        ctx.stroke();

        // 白色芯线 + 分叉
        ctx.strokeStyle = rgba("246, 251, 255", 0.95 * flash);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(mx[0] * w, my[0] * h);
        for (i = 1; i < n; i += 1) ctx.lineTo(mx[i] * w, my[i] * h);
        for (var b = 0; b < this._boltBranchCount; b += 1) {
          var bx = this._boltBranchX[b];
          var by = this._boltBranchY[b];
          ctx.moveTo(bx[0] * w, by[0] * h);
          for (var j = 1; j < bx.length; j += 1) ctx.lineTo(bx[j] * w, by[j] * h);
        }
        ctx.stroke();
      }
    }
  };

  BallArenaWeather.prototype._drawNightFront = function (ctx, w, h, time, fade) {
    if (fade <= 0.002) return;
    ctx.globalCompositeOperation = "source-over";

    // 只保留一圈更强的暗角，让角色像被黑暗包围。
    var cx = w * 0.5;
    var cy = h * 0.5;
    var outer = Math.sqrt(w * w + h * h) * 0.62;
    var inner = Math.max(8, Math.min(w, h) * 0.3);
    var vignette = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
    vignette.addColorStop(0, rgba("0, 0, 0", 0));
    vignette.addColorStop(0.55, rgba("2, 4, 12", 0.18 * fade));
    vignette.addColorStop(1, rgba("0, 0, 0", 0.7 * fade));
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  };

  BallArenaWeather.prototype._drawSandFront = function (ctx, w, h, time, fade) {
    if (fade <= 0.002) return;
    var particles = this._sand;
    if (!particles) return;

    ctx.globalCompositeOperation = "source-over";
    var span = w + 80;
    for (var b = 0; b < SAND_ALPHAS.length; b += 1) {
      var alpha = SAND_ALPHAS[b] * fade;
      if (alpha <= 0.003) continue;
      ctx.fillStyle = rgba(SAND_COLORS[b], alpha);
      ctx.beginPath();
      for (var i = 0; i < particles.length; i += 1) {
        var p = particles[i];
        if (p.bucket !== b) continue;
        var x = (p.x * span + time * p.speed * w) % span;
        if (x < 0) x += span;
        var y = h * p.y + Math.sin(time * p.wob + p.phase) * p.amp;
        ctx.rect(x - 40, y, p.size, p.size * 0.72);
      }
      ctx.fill();
    }
  };

  // 雨丝批量绘制：按透明度分档，每档一次 beginPath + stroke。
  BallArenaWeather.prototype._drawStreaks = function (ctx, w, h, time, fade, alphas, color) {
    var streaks = this._streaks;
    if (!streaks) return;

    ctx.globalCompositeOperation = "source-over";
    ctx.lineCap = "round";
    ctx.lineWidth = 1.15;

    var span = h + 180;
    var xSpan = w + 140;
    for (var b = 0; b < alphas.length; b += 1) {
      var alpha = alphas[b] * fade;
      if (alpha <= 0.003) continue;
      ctx.strokeStyle = rgba(color, alpha);
      ctx.beginPath();
      for (var i = 0; i < streaks.length; i += 1) {
        var p = streaks[i];
        if (p.bucket !== b) continue;
        var fall = (p.off * span + time * p.speed * h) % span;
        var y = fall - 80;
        var x = (p.x * xSpan + fall * RAIN_SLANT) % xSpan;
        if (x < 0) x += xSpan;
        x -= 70;
        ctx.moveTo(x, y);
        ctx.lineTo(x - RAIN_SIN * p.len, y - RAIN_COS * p.len);
      }
      ctx.stroke();
    }
  };

  /* ────────────────────────── 注册 ────────────────────────── */

  BallArenaWeather.KINDS = KINDS.slice();
  BallArenaWeather.__ready = true;

  global.BallArenaWeather = BallArenaWeather;
})(typeof window !== "undefined" ? window : this);
