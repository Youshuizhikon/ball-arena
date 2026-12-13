/*!
 * arena-hazards.js — 球球竞技场「可互动竞技场」模块（classic script，非 ES module）
 *
 * 契约（由 game.js 这样使用）：
 *   const arena = new window.BallArenaArena({ seed: 7 });
 *   arena.build(view);          // view = { w, h } 屏幕像素，仅决定布局密度
 *   arena.update(dt, t);        // 每帧：脉动相位、受击高亮衰减、碎裂计时、粒子
 *   arena.drawBack(ctx, t);     // 地面层：地形、危险区、墙体地面光、掩体阴影、上浮粒子
 *   arena.drawFront(ctx, t);    // 前景层：反射墙本体、掩体本体 + 高光、碎裂残骸
 *   arena.reflect(shot);        // 世界坐标 {x,y,vx,vy,r}；反弹时就地改 vx/vy/x/y 并返回 true
 *   arena.hazardAt(x, y);       // { type, dps, slow } | null
 *   arena.damageAt(x, y, radius); // 附近仍存活的掩体数组（供调用方扣血）
 *   arena.hitPanel(x, y, radius, amount?); // 命中最近掩体、扣血，返回掩体对象 | null
 *
 * 约定：
 *   - 世界坐标固定为 1400 × 900（原点在战场中心），与 build(view) 的屏幕尺寸无关；
 *     view.w / view.h 只用来算 density，从而在契约允许区间内选择元素数量与尺寸。
 *   - 所有绘制函数内部 ctx.save() / ctx.restore()，绝不污染外部上下文；绘制不修改模拟状态。
 *   - reflect() 用「上一帧位置 → 当前位置」的扫掠线段做碰撞，能处理高速弹道穿透；
 *     上一帧位置记录在内部 WeakMap（以 shot 对象为键），不需要调用方传 prevX/prevY。
 *   - 固定种子（mulberry32）保证同 seed + 同 view 的布局逐像素可复现。
 *   - 粒子全局上限 120（含危险区余烬、掩体碎片、反弹火花、碎裂冲击环）。
 *   - 模块自包含，不依赖 game.js / core.js 的任何工具函数；所有对外入口对 null / NaN 兜底。
 */
(function (global) {
  "use strict";

  var TAU = Math.PI * 2;

  /* ────────────────────────── 世界与规则常量 ────────────────────────── */

  var WORLD_W = 1400;
  var WORLD_H = 900;
  var HALF_W = WORLD_W / 2;
  var HALF_H = WORLD_H / 2;

  var MAX_PARTICLES = 120;       // 每帧粒子硬上限
  var WALL_FLASH_TIME = 0.3;     // 反射墙受击高亮时长（契约要求 0.3s）
  var COVER_MAX_HP = 60;         // 掩体血量（契约约 60）
  var SHATTER_TIME = 0.6;        // 碎裂动画时长，结束后 dead = true
  var DEFAULT_HIT_DAMAGE = 20;   // hitPanel 未传 amount 时的默认伤害（三下打碎 60 HP）
  var DEFAULT_SHOT_R = 6;        // 弹道半径缺省值
  var TELEPORT_DISTANCE = 420;   // 单帧位移超过即视为「弹道对象被复用/传送」，不做扫掠

  var WALL_THICK = 16;
  var WALL_DEFS = [
    { id: "mirror-west", x: -558, y: 0, len: 500, angle: Math.PI / 2 },
    { id: "mirror-east", x: 558, y: 0, len: 500, angle: Math.PI / 2 },
    { id: "mirror-north", x: 0, y: -362, len: 580, angle: 0 },
    { id: "mirror-south", x: 0, y: 362, len: 580, angle: 0 },
  ];

  var HAZARD_BASES = [
    { type: "lava", x: -320, y: 190, r: 112 },
    { type: "void", x: 320, y: -190, r: 100 },
    { type: "void", x: 0, y: 262, r: 92 },
  ];

  var COVER_FALLBACKS = [
    [-420, -190], [-418, 196], [420, -196], [418, 192],
    [-170, -250], [178, -244], [-206, 252], [202, 248],
  ];

  var COLORS = {
    wallCore: "214, 250, 255",
    wallEdge: "120, 220, 255",
    wallAccent: "255, 126, 148",
    coverRim: "132, 222, 255",
    coverDeep: "#070d16",
    coverBody: "#182a3d",
    coverBodyMid: "#0e1826",
    lava: "255, 128, 56",
    lavaCore: "255, 226, 168",
    lavaEmber: "255, 150, 70",
    voidMain: "156, 100, 255",
    voidCore: "98, 48, 168",
    voidEmber: "188, 138, 255",
  };

  /* ────────────────────────── 小工具（自包含） ────────────────────────── */

  function num(value, fallback) {
    return typeof value === "number" && isFinite(value) ? value : fallback;
  }

  function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
  }

  function signOf(value) {
    return value > 0 ? 1 : value < 0 ? -1 : 0;
  }

  // mulberry32：固定种子伪随机，布局可复现。
  function mulberry32(seed) {
    var a = (seed | 0) >>> 0;
    if (a === 0) a = 0x9e3779b9;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function distancePointSegment(px, py, ax, ay, bx, by) {
    var dx = bx - ax;
    var dy = by - ay;
    var lengthSq = dx * dx + dy * dy;
    if (lengthSq <= 0.0001) return Math.hypot(px - ax, py - ay);
    var t = clamp(((px - ax) * dx + (py - ay) * dy) / lengthSq, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function rgba(rgb, alpha) {
    return "rgba(" + rgb + ", " + alpha + ")";
  }

  /* ══════════════════════════════ 模块主体 ══════════════════════════════ */

  function BallArenaArena(options) {
    var opts = options && typeof options === "object" ? options : {};
    var seed = num(opts.seed, 7) | 0;
    this.seed = (seed >>> 0) || 7;

    this.walls = [];
    this.covers = [];
    this.hazards = [];
    this.particles = [];
    this.rubble = [];

    this.world = { w: WORLD_W, h: WORLD_H, halfW: HALF_W, halfH: HALF_H };
    this.view = { w: 1200, h: 760 };
    this.density = 1;

    this._rng = mulberry32(this.seed);
    this._prev = typeof WeakMap === "function" ? new WeakMap() : null;
    this._built = false;
    this._time = 0;
    this._cracks = [];
  }

  /* ────────────────────────── build：一次性生成布局 ────────────────────────── */

  BallArenaArena.prototype.build = function (view) {
    var vw = 1200;
    var vh = 760;
    if (view && typeof view === "object") {
      vw = num(view.w, vw);
      vh = num(view.h, vh);
    }
    this.view = { w: clamp(vw, 320, 8192), h: clamp(vh, 240, 8192) };
    // 屏幕越大 → 布局密度越高（元素数量/尺寸在契约区间内浮动）。
    this.density = clamp(Math.sqrt((this.view.w * this.view.h) / (1200 * 760)), 0.78, 1.65);

    this._rng = mulberry32(this.seed);
    this._prev = typeof WeakMap === "function" ? new WeakMap() : null;
    this._time = 0;
    this.particles.length = 0;
    this.rubble.length = 0;

    this._cracks = this._makeCracks();
    this.walls = this._makeWalls();
    this.hazards = this._makeHazards();
    this.covers = this._makeCovers();

    this._built = true;
    return this;
  };

  BallArenaArena.prototype._makeWalls = function () {
    var out = [];
    for (var i = 0; i < WALL_DEFS.length; i += 1) {
      var def = WALL_DEFS[i];
      var cos = Math.cos(def.angle);
      var sin = Math.sin(def.angle);
      out.push({
        id: def.id,
        x: def.x,
        y: def.y,
        len: def.len,
        thick: WALL_THICK,
        angle: def.angle,
        dirX: cos,
        dirY: sin,
        nx: -sin,
        ny: cos,
        flash: 0,
        hits: 0,
        hitU: 0,
        hitSide: 1,
      });
    }
    return out;
  };

  // 反射墙顶点的世界坐标（供内部距离检查 / 测试页绘制用）。
  BallArenaArena.prototype._wallEndpoints = function (wall) {
    var half = wall.len * 0.5;
    return {
      ax: wall.x - wall.dirX * half,
      ay: wall.y - wall.dirY * half,
      bx: wall.x + wall.dirX * half,
      by: wall.y + wall.dirY * half,
    };
  };

  BallArenaArena.prototype._makeHazards = function () {
    var rng = this._rng;
    var count = this.density >= 1.35 ? 3 : 2;
    var out = [];
    for (var i = 0; i < count; i += 1) {
      var base = HAZARD_BASES[i % HAZARD_BASES.length];
      var radius = clamp(base.r + (rng() - 0.5) * 14, 90, 130);
      var x = clamp(base.x + (rng() - 0.5) * 36, -545 + radius, 545 - radius);
      var y = clamp(base.y + (rng() - 0.5) * 30, -344 + radius, 344 - radius);
      out.push({
        type: base.type,
        x: x,
        y: y,
        r: radius,
        dps: base.type === "lava" ? 6 : 5,
        slow: base.type === "void" ? 0.3 : 0,
        phase: rng() * TAU,
        spin: (base.type === "lava" ? 1 : -1) * (0.16 + rng() * 0.14),
        spawnAcc: rng() * 0.12,
      });
    }
    return out;
  };

  BallArenaArena.prototype._makeCovers = function () {
    var rng = this._rng;
    var count = clamp(6 + Math.round((this.density - 0.85) * 4), 6, 8);
    var out = [];
    var tries = 0;
    while (out.length < count && tries < 600) {
      tries += 1;
      var r = 30 + rng() * 14;
      var x = (rng() * 2 - 1) * (545 - r);
      var y = (rng() * 2 - 1) * (344 - r);
      if (!this._coverSpotFree(x, y, r, out)) continue;
      out.push(this._makeCover(x, y, r, rng, "cover-" + out.length));
    }
    // 兜底：固定候选点（仍走同样的合法性检查，保持确定性）。
    for (var i = 0; i < COVER_FALLBACKS.length && out.length < count; i += 1) {
      var fx = COVER_FALLBACKS[i][0];
      var fy = COVER_FALLBACKS[i][1];
      var fr = 30 + rng() * 13;
      if (!this._coverSpotFree(fx, fy, fr, out)) continue;
      out.push(this._makeCover(fx, fy, fr, rng, "cover-" + out.length));
    }
    // 极端情况仍不足：放宽互斥距离补足，绝不返回少于 6 个。
    var extra = 0;
    while (out.length < count && extra < 64) {
      extra += 1;
      var ex = (rng() * 2 - 1) * 360;
      var ey = (rng() * 2 - 1) * 200;
      var er = 27 + rng() * 11;
      var ok = true;
      for (var h = 0; h < this.hazards.length; h += 1) {
        if (Math.hypot(this.hazards[h].x - ex, this.hazards[h].y - ey) < this.hazards[h].r + er + 24) {
          ok = false;
          break;
        }
      }
      if (ok) out.push(this._makeCover(ex, ey, er, rng, "cover-" + out.length));
    }
    return out;
  };

  BallArenaArena.prototype._coverSpotFree = function (x, y, r, placed) {
    // 中央出生区留空。
    if (Math.hypot(x, y) < 165) return false;
    // 不压危险区。
    for (var i = 0; i < this.hazards.length; i += 1) {
      var hz = this.hazards[i];
      if (Math.hypot(x - hz.x, y - hz.y) < hz.r + r + 34) return false;
    }
    // 不压反射墙。
    for (var w = 0; w < this.walls.length; w += 1) {
      var wall = this.walls[w];
      var ends = this._wallEndpoints(wall);
      if (distancePointSegment(x, y, ends.ax, ends.ay, ends.bx, ends.by) < wall.thick * 0.5 + r + 44) return false;
    }
    // 掩体之间留出缝隙（击碎残骸、角色穿行）。
    for (var c = 0; c < placed.length; c += 1) {
      if (Math.hypot(x - placed[c].x, y - placed[c].y) < placed[c].r + r + 42) return false;
    }
    return true;
  };

  BallArenaArena.prototype._makeCover = function (x, y, r, rng, id) {
    var verts = [];
    var n = 7 + Math.floor(rng() * 3);
    for (var i = 0; i < n; i += 1) {
      var a = (i / n) * TAU + (rng() - 0.5) * 0.22;
      var rad = r * (0.8 + rng() * 0.28);
      verts.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad });
    }
    var cracks = [];
    for (var k = 0; k < 3; k += 1) {
      var baseAng = rng() * TAU;
      var pts = [];
      for (var j = 0; j < 3; j += 1) {
        var rr = r * (0.14 + j * 0.34);
        var aa = baseAng + (rng() - 0.5) * 0.7;
        pts.push({ x: Math.cos(aa) * rr, y: Math.sin(aa) * rr });
      }
      cracks.push(pts);
    }
    return {
      id: id,
      x: x,
      y: y,
      r: r,
      radius: r,
      hp: COVER_MAX_HP,
      maxHp: COVER_MAX_HP,
      dead: false,
      broken: false,
      shatterT: 0,
      flash: 0,
      rot: (rng() - 0.5) * 0.5,
      verts: verts,
      cracks: cracks,
      debrisScale: 0.85 + rng() * 0.35,
    };
  };

  // 地面裂纹（纯地形装饰），在 build 时一次性生成。
  BallArenaArena.prototype._makeCracks = function () {
    var rng = this._rng;
    var out = [];
    for (var i = 0; i < 6; i += 1) {
      var x = (rng() * 2 - 1) * 560;
      var y = (rng() * 2 - 1) * 330;
      var a = rng() * TAU;
      var pts = [{ x: x, y: y }];
      var segs = 3 + Math.floor(rng() * 4);
      for (var j = 0; j < segs; j += 1) {
        a += (rng() - 0.5) * 1.25;
        var step = 18 + rng() * 42;
        x = clamp(x + Math.cos(a) * step, -HALF_W + 40, HALF_W - 40);
        y = clamp(y + Math.sin(a) * step, -HALF_H + 40, HALF_H - 40);
        pts.push({ x: x, y: y });
      }
      out.push(pts);
    }
    return out;
  };

  /* ────────────────────────── update：每帧状态推进 ────────────────────────── */

  BallArenaArena.prototype.update = function (dt, t) {
    if (!this._built) return this;
    var step = clamp(num(dt, 0), 0, 0.1);
    var time = num(t, this._time + step);
    this._time = time;

    // 反射墙受击高亮衰减（内部状态，0.3s）。
    for (var i = 0; i < this.walls.length; i += 1) {
      var wall = this.walls[i];
      if (wall.flash > 0) wall.flash = Math.max(0, wall.flash - step);
    }
    // 掩体：受击闪烁 + 碎裂动画计时。
    for (var c = 0; c < this.covers.length; c += 1) {
      var cover = this.covers[c];
      if (cover.flash > 0) cover.flash = Math.max(0, cover.flash - step);
      if (cover.broken && !cover.dead) {
        cover.shatterT += step;
        if (cover.shatterT >= SHATTER_TIME) {
          cover.shatterT = SHATTER_TIME;
          cover.dead = true;
        }
      }
    }
    // 危险区：脉动由 t 驱动；这里只补环境上浮粒子的节流生成。
    for (var h = 0; h < this.hazards.length; h += 1) {
      var haz = this.hazards[h];
      haz.spawnAcc += step;
      var interval = haz.type === "lava" ? 0.145 : 0.16;
      while (haz.spawnAcc >= interval) {
        haz.spawnAcc -= interval;
        this._spawnEmber(haz, time);
      }
    }

    this._updateParticles(step, time);
    return this;
  };

  /* ────────────────────────── 粒子（上限 120） ────────────────────────── */

  BallArenaArena.prototype._pushParticle = function (p) {
    if (this.particles.length >= MAX_PARTICLES) return false;
    this.particles.push(p);
    return true;
  };

  BallArenaArena.prototype._spawnEmber = function (haz, time) {
    if (this.particles.length >= MAX_PARTICLES) return;
    var rng = this._rng;
    var ang = rng() * TAU;
    var rad = haz.r * Math.sqrt(rng()) * 0.86;
    var isLava = haz.type === "lava";
    this._pushParticle({
      kind: "ember",
      x: haz.x + Math.cos(ang) * rad,
      y: haz.y + Math.sin(ang) * rad,
      vx: (rng() - 0.5) * 26,
      vy: -(16 + rng() * 30),
      life: 1.3 + rng() * 1.1,
      maxLife: 2.4,
      size: 1.2 + rng() * 2.4,
      phase: rng() * TAU,
      rgb: isLava ? COLORS.lavaEmber : COLORS.voidEmber,
    });
    // maxLife 跟随实际寿命，避免透明度比例失真。
    this.particles[this.particles.length - 1].maxLife = this.particles[this.particles.length - 1].life;
  };

  BallArenaArena.prototype._spawnSparks = function (x, y, nx, ny) {
    var rng = this._rng;
    var count = 3 + Math.floor(rng() * 3);
    for (var i = 0; i < count; i += 1) {
      if (this.particles.length >= MAX_PARTICLES) return;
      var ang = rng() * TAU;
      var speed = 60 + rng() * 150;
      this._pushParticle({
        kind: "spark",
        x: x + (rng() - 0.5) * 6,
        y: y + (rng() - 0.5) * 6,
        vx: Math.cos(ang) * speed + nx * 40,
        vy: Math.sin(ang) * speed + ny * 40,
        life: 0.16 + rng() * 0.24,
        maxLife: 0.4,
        size: 0.9 + rng() * 1.6,
        rgb: "190, 246, 255",
      });
      this.particles[this.particles.length - 1].maxLife = this.particles[this.particles.length - 1].life;
    }
  };

  BallArenaArena.prototype._spawnDebris = function (cover) {
    var rng = this._rng;
    var count = 8 + Math.floor(rng() * 5); // 8–12 块
    for (var i = 0; i < count; i += 1) {
      if (this.particles.length >= MAX_PARTICLES) break;
      var ang = rng() * TAU;
      var speed = 90 + rng() * 175;
      var size = cover.r * (0.2 + rng() * 0.26) * cover.debrisScale;
      var tri = [];
      for (var v = 0; v < 3; v += 1) {
        var ta = (v / 3) * TAU + rng() * 0.9;
        var tr = size * (0.7 + rng() * 0.7);
        tri.push({ x: Math.cos(ta) * tr, y: Math.sin(ta) * tr });
      }
      this._pushParticle({
        kind: "debris",
        x: cover.x + Math.cos(ang) * cover.r * 0.45,
        y: cover.y + Math.sin(ang) * cover.r * 0.45,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        life: 1.15 + rng() * 0.65,
        maxLife: 1.8,
        size: size,
        rot: rng() * TAU,
        spin: (rng() - 0.5) * 11,
        tri: tri,
      });
      this.particles[this.particles.length - 1].maxLife = this.particles[this.particles.length - 1].life;
    }

    // 地面残留：暗色碎屑堆 + 几块静止碎片（drawBack 长期保留，直到 build 重建）。
    var rubbleShards = [];
    var shardCount = 5 + Math.floor(rng() * 3);
    for (var rs = 0; rs < shardCount; rs += 1) {
      var ra = rng() * TAU;
      var rrad = cover.r * (0.15 + rng() * 0.55);
      var rsize = cover.r * (0.1 + rng() * 0.16);
      var rtri = [];
      for (var rv = 0; rv < 3; rv += 1) {
        var rta = (rv / 3) * TAU + rng() * 0.8;
        var rtr = rsize * (0.7 + rng() * 0.7);
        rtri.push({ x: Math.cos(rta) * rtr, y: Math.sin(rta) * rtr });
      }
      rubbleShards.push({ x: Math.cos(ra) * rrad, y: Math.sin(ra) * rrad, rot: rng() * TAU, tri: rtri });
    }
    this.rubble.push({ x: cover.x, y: cover.y, r: cover.r, shards: rubbleShards });
    if (this.rubble.length > 12) this.rubble.shift();

    // 碎裂冲击环。
    if (this.particles.length < MAX_PARTICLES) {
      this._pushParticle({
        kind: "ring",
        x: cover.x,
        y: cover.y,
        vx: 0,
        vy: 0,
        life: 0.36,
        maxLife: 0.36,
        size: cover.r * 0.55,
        grow: cover.r * 3.4,
        rgb: COLORS.coverRim,
      });
    }
  };

  BallArenaArena.prototype._updateParticles = function (dt, time) {
    var arr = this.particles;
    for (var i = arr.length - 1; i >= 0; i -= 1) {
      var p = arr[i];
      p.life -= dt;
      if (p.life <= 0) {
        // 交换删除，避免每帧 splice 造成的数组搬移。
        arr[i] = arr[arr.length - 1];
        arr.pop();
        continue;
      }
      if (p.kind === "ring") {
        p.size += p.grow * dt;
        continue;
      }
      var drag = p.kind === "debris" ? 2.4 : p.kind === "spark" ? 4.6 : 0.85;
      var damp = clamp(1 - drag * dt, 0, 1);
      p.vx *= damp;
      p.vy *= damp;
      if (p.kind === "ember") p.vx += Math.sin(time * 1.7 + p.phase) * 10 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === "debris") p.rot += p.spin * dt;
    }
  };

  BallArenaArena.prototype.getParticleCount = function () {
    return this.particles.length;
  };

  /* ══════════════════════════ 反射墙：扫掠 + 镜面反射 ══════════════════════════ */

  // 线段 (px,py)→(x,y) 与「扩张后的墙矩形」求交；命中返回推出后的位置/速度/法线。
  // 本地坐标：u 沿墙长方向，v 沿墙法线方向；扩张量 = 弹道半径 r。
  BallArenaArena.prototype._sweepWall = function (wall, px, py, x, y, vx, vy, r) {
    var dx = wall.dirX;
    var dy = wall.dirY;
    var nx = wall.nx;
    var ny = wall.ny;
    var halfLen = wall.len * 0.5;
    var halfThick = wall.thick * 0.5;
    var eLen = halfLen + r;
    var eThick = halfThick + r;

    var p0u = (px - wall.x) * dx + (py - wall.y) * dy;
    var p0v = (px - wall.x) * nx + (py - wall.y) * ny;
    var p1u = (x - wall.x) * dx + (y - wall.y) * dy;
    var p1v = (x - wall.x) * nx + (y - wall.y) * ny;

    // 弹道对象被复用/传送：放弃跨帧扫掠，只做当前位置的穿透推出。
    if (Math.abs(x - px) > TELEPORT_DISTANCE || Math.abs(y - py) > TELEPORT_DISTANCE) {
      p0u = p1u;
      p0v = p1v;
    }

    var inside0 = Math.abs(p0u) <= eLen && Math.abs(p0v) <= eThick;
    var inside1 = Math.abs(p1u) <= eLen && Math.abs(p1v) <= eThick;

    // ① 已嵌在墙体（或扩张矩形）内：沿法线推出，必要时反射。
    if (inside0 || inside1) {
      var side;
      if (Math.abs(p0v) > 1e-6) side = p0v > 0 ? 1 : -1;
      else if (Math.abs(p1v) > 1e-6) side = p1v > 0 ? 1 : -1;
      else side = -signOf(vx * nx + vy * ny) || 1;

      var vn = vx * nx + vy * ny;
      var doReflect = vn * side < -1e-6;
      var outU = clamp(p1u, -halfLen, halfLen);
      var outV = side * (eThick + 0.75);
      var ox = wall.x + dx * outU + nx * outV;
      var oy = wall.y + dy * outU + ny * outV;
      return {
        x: ox,
        y: oy,
        vx: doReflect ? vx - 2 * vn * nx : vx,
        vy: doReflect ? vy - 2 * vn * ny : vy,
        nx: nx * side,
        ny: ny * side,
        side: side,
        u: outU,
        hitX: ox,
        hitY: oy,
        reflect: doReflect,
        hit: true,
      };
    }

    // ② 扫掠：Cyrus–Beck slab 求交（prev 到 cur 是否穿过扩张矩形）。
    var du = p1u - p0u;
    var dv = p1v - p0v;
    var t0 = 0;
    var t1 = 1;
    var axis = 0; // 1 = 端面（u），2 = 立面（v）
    var sideSign = 0;

    if (Math.abs(du) < 1e-9) {
      if (p0u < -eLen || p0u > eLen) return null;
    } else {
      var invU = 1 / du;
      var ua = (-eLen - p0u) * invU;
      var ub = (eLen - p0u) * invU;
      var uNear = Math.min(ua, ub);
      var uFar = Math.max(ua, ub);
      if (uNear > t0) {
        t0 = uNear;
        axis = 1;
        sideSign = du > 0 ? -1 : 1;
      }
      if (uFar < t1) t1 = uFar;
      if (t0 > t1) return null;
    }

    if (Math.abs(dv) < 1e-9) {
      if (p0v < -eThick || p0v > eThick) return null;
    } else {
      var invV = 1 / dv;
      var va = (-eThick - p0v) * invV;
      var vb = (eThick - p0v) * invV;
      var vNear = Math.min(va, vb);
      var vFar = Math.max(va, vb);
      if (vNear > t0) {
        t0 = vNear;
        axis = 2;
        sideSign = dv > 0 ? -1 : 1;
      }
      if (vFar < t1) t1 = vFar;
      if (t0 > t1) return null;
    }

    if (axis === 0) return null;

    var hu = p0u + du * t0;
    var hv = p0v + dv * t0;
    var hitX = wall.x + dx * hu + nx * hv;
    var hitY = wall.y + dy * hu + ny * hv;

    var nX;
    var nY;
    var outX;
    var outY;
    if (axis === 2) {
      nX = nx * sideSign;
      nY = ny * sideSign;
      outX = wall.x + dx * hu + nx * sideSign * (eThick + 0.75);
      outY = wall.y + dy * hu + ny * sideSign * (eThick + 0.75);
    } else {
      nX = dx * sideSign;
      nY = dy * sideSign;
      outX = wall.x + dx * sideSign * (eLen + 0.75) + nx * hv;
      outY = wall.y + dy * sideSign * (eLen + 0.75) + ny * hv;
    }

    // 镜面反射：v' = v - 2·(v·n)·n（n 为墙面单位法线，符号不影响结果）。
    var dot = vx * nX + vy * nY;
    return {
      x: outX,
      y: outY,
      vx: vx - 2 * dot * nX,
      vy: vy - 2 * dot * nY,
      nx: nX,
      ny: nY,
      side: sideSign,
      u: hu,
      hitX: hitX,
      hitY: hitY,
      reflect: true,
      hit: true,
    };
  };

  BallArenaArena.prototype.reflect = function (shot) {
    if (!shot || typeof shot !== "object") return false;
    var x = num(shot.x, NaN);
    var y = num(shot.y, NaN);
    var vx = num(shot.vx, NaN);
    var vy = num(shot.vy, NaN);
    if (!isFinite(x) || !isFinite(y) || !isFinite(vx) || !isFinite(vy)) return false;
    if (!this._built || this.walls.length === 0) return false;

    var r = clamp(num(shot.r, DEFAULT_SHOT_R), 0, 90);
    var previous = this._prev ? this._prev.get(shot) : null;
    var px = previous && isFinite(previous.x) ? previous.x : x;
    var py = previous && isFinite(previous.y) ? previous.y : y;

    var hitWall = null;
    var hit = null;
    for (var i = 0; i < this.walls.length; i += 1) {
      var wall = this.walls[i];
      var res = this._sweepWall(wall, px, py, x, y, vx, vy, r);
      if (!res) continue;
      hitWall = wall;
      hit = res;
      break;
    }

    if (!hitWall) {
      if (this._prev) this._prev.set(shot, { x: x, y: y });
      return false;
    }

    shot.x = hit.x;
    shot.y = hit.y;
    shot.vx = hit.vx;
    shot.vy = hit.vy;
    if (this._prev) this._prev.set(shot, { x: shot.x, y: shot.y });

    hitWall.flash = WALL_FLASH_TIME;
    hitWall.hits += 1;
    hitWall.hitU = clamp(hit.u, -hitWall.len * 0.5, hitWall.len * 0.5);
    hitWall.hitSide = hit.side;
    this._spawnSparks(hit.hitX, hit.hitY, hit.nx, hit.ny);
    return true;
  };

  /* ────────────────────────── 查询接口 ────────────────────────── */

  BallArenaArena.prototype.hazardAt = function (x, y) {
    if (!this._built) return null;
    var px = num(x, NaN);
    var py = num(y, NaN);
    if (!isFinite(px) || !isFinite(py)) return null;
    for (var i = 0; i < this.hazards.length; i += 1) {
      var haz = this.hazards[i];
      var dx = px - haz.x;
      var dy = py - haz.y;
      if (dx * dx + dy * dy <= haz.r * haz.r) {
        return { type: haz.type, dps: haz.dps, slow: haz.slow };
      }
    }
    return null;
  };

  BallArenaArena.prototype.damageAt = function (x, y, radius) {
    var out = [];
    if (!this._built) return out;
    var px = num(x, NaN);
    var py = num(y, NaN);
    if (!isFinite(px) || !isFinite(py)) return out;
    var rr = clamp(num(radius, 0), 0, 500);
    for (var i = 0; i < this.covers.length; i += 1) {
      var cover = this.covers[i];
      if (cover.hp <= 0 || cover.dead || cover.broken) continue;
      var reach = cover.r + rr;
      if (Math.hypot(cover.x - px, cover.y - py) <= reach) out.push(cover);
    }
    return out;
  };

  BallArenaArena.prototype.hitPanel = function (x, y, radius, amount) {
    if (!this._built) return null;
    var px = num(x, NaN);
    var py = num(y, NaN);
    if (!isFinite(px) || !isFinite(py)) return null;
    var rr = clamp(num(radius, 0), 0, 500);
    var dmg = clamp(num(amount, DEFAULT_HIT_DAMAGE), 0, 100000);

    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < this.covers.length; i += 1) {
      var cover = this.covers[i];
      if (cover.hp <= 0 || cover.dead || cover.broken) continue;
      var dist = Math.hypot(cover.x - px, cover.y - py);
      if (dist > cover.r + rr) continue;
      if (dist < bestDist) {
        bestDist = dist;
        best = cover;
      }
    }
    if (!best) return null;

    best.hp = Math.max(0, best.hp - dmg);
    best.flash = 0.18;
    if (best.hp <= 0 && !best.broken) {
      best.broken = true;
      best.shatterT = 0.0001; // >0 表示进入碎裂动画；update 累计到 0.6s 后 dead
      this._spawnDebris(best);
    }
    return best;
  };

  /* ══════════════════════════ drawBack：地面层 ══════════════════════════ */

  BallArenaArena.prototype.drawBack = function (ctx, t) {
    if (!ctx || typeof ctx.save !== "function" || !this._built) return;
    var time = num(t, 0);
    ctx.save();
    try {
      this._drawTerrain(ctx);
      for (var w = 0; w < this.walls.length; w += 1) this._drawWallGround(ctx, this.walls[w], time);
      this._drawRubble(ctx);
      for (var h = 0; h < this.hazards.length; h += 1) this._drawHazardBody(ctx, this.hazards[h], time);
      for (var c = 0; c < this.covers.length; c += 1) this._drawCoverShadow(ctx, this.covers[c]);
      this._drawEmbers(ctx);
    } finally {
      ctx.restore();
    }
  };

  BallArenaArena.prototype._drawTerrain = function (ctx) {
    ctx.save();
    // 网格
    ctx.strokeStyle = "rgba(116, 166, 214, 0.055)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    var gx;
    for (gx = -HALF_W + 100; gx <= HALF_W - 100; gx += 100) {
      ctx.moveTo(gx, -HALF_H + 20);
      ctx.lineTo(gx, HALF_H - 20);
    }
    for (var gy = -HALF_H + 90; gy <= HALF_H - 90; gy += 90) {
      ctx.moveTo(-HALF_W + 20, gy);
      ctx.lineTo(HALF_W - 20, gy);
    }
    ctx.stroke();

    // 中央竞技环
    ctx.strokeStyle = "rgba(140, 200, 255, 0.07)";
    ctx.setLineDash([7, 13]);
    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([3, 11]);
    ctx.beginPath();
    ctx.arc(0, 0, 194, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 292, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    // 外沿
    ctx.strokeStyle = "rgba(128, 200, 255, 0.09)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.rect(-HALF_W + 14, -HALF_H + 14, WORLD_W - 28, WORLD_H - 28);
    ctx.stroke();

    // 地面裂纹：暗底 + 冷光反射
    for (var i = 0; i < this._cracks.length; i += 1) {
      var pts = this._cracks[i];
      if (!pts || pts.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (var p = 1; p < pts.length; p += 1) ctx.lineTo(pts[p].x, pts[p].y);
      ctx.strokeStyle = "rgba(0, 0, 0, 0.30)";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = "rgba(126, 210, 255, 0.055)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  };

  BallArenaArena.prototype._drawWallGround = function (ctx, wall, time) {
    var halfLen = wall.len * 0.5;
    var flash = clamp(wall.flash / WALL_FLASH_TIME, 0, 1);
    ctx.save();
    ctx.translate(wall.x, wall.y);
    ctx.rotate(wall.angle);

    // 墙脚在地面上的光带（法线方向 = 本地 y）。
    // 沿墙长方向切成 10 段并用 globalAlpha 做两端渐隐，避免出现硬边矩形。
    var bandLen = wall.len + 92;
    var bandX = -halfLen - 46;
    var grad = ctx.createLinearGradient(0, -74, 0, 74);
    grad.addColorStop(0, "rgba(90, 196, 255, 0)");
    grad.addColorStop(0.5, "rgba(128, 224, 255, " + (0.1 + flash * 0.22).toFixed(3) + ")");
    grad.addColorStop(1, "rgba(255, 120, 148, 0)");
    var slices = 10;
    ctx.fillStyle = grad;
    for (var s = 0; s < slices; s += 1) {
      var mid = (s + 0.5) / slices;
      ctx.globalAlpha = Math.pow(Math.sin(mid * Math.PI), 1.25);
      ctx.fillRect(bandX + (bandLen * s) / slices, -74, bandLen / slices + 0.7, 148);
    }
    ctx.globalAlpha = 1;

    // 墙体在地面的落影
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.fillRect(-halfLen, wall.thick * 0.5 + 2, wall.len, 5);

    // 受击时地面出现反光
    if (flash > 0.01) {
      var hx = clamp(wall.hitU, -halfLen, halfLen);
      var fg = ctx.createRadialGradient(hx, 0, 4, hx, 0, 112);
      fg.addColorStop(0, "rgba(210, 250, 255, " + (0.25 * flash).toFixed(3) + ")");
      fg.addColorStop(0.45, "rgba(130, 226, 255, " + (0.12 * flash).toFixed(3) + ")");
      fg.addColorStop(1, "rgba(130, 226, 255, 0)");
      ctx.fillStyle = fg;
      ctx.fillRect(hx - 112, -112, 224, 224);
    }
    ctx.restore();
  };

  BallArenaArena.prototype._drawHazardBody = function (ctx, haz, time) {
    var isLava = haz.type === "lava";
    var pulse = 0.5 + 0.5 * Math.sin(time * 1.55 + haz.phase);
    var rr = haz.r * (0.985 + 0.028 * pulse);
    var main = isLava ? COLORS.lava : COLORS.voidMain;

    ctx.save();
    ctx.translate(haz.x, haz.y);

    // 外层热浪
    var glow = ctx.createRadialGradient(0, 0, rr * 0.18, 0, 0, rr * 1.58);
    glow.addColorStop(0, rgba(main, 0.2));
    glow.addColorStop(0.55, rgba(main, 0.075));
    glow.addColorStop(1, rgba(main, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, rr * 1.58, 0, TAU);
    ctx.fill();

    // 主圆域
    var body = ctx.createRadialGradient(0, 0, rr * 0.08, 0, 0, rr);
    if (isLava) {
      body.addColorStop(0, "rgba(255, 178, 88, " + (0.72 + 0.12 * pulse).toFixed(3) + ")");
      body.addColorStop(0.42, "rgba(255, 92, 32, 0.52)");
      body.addColorStop(0.82, "rgba(122, 26, 10, 0.38)");
      body.addColorStop(1, "rgba(46, 10, 5, 0.16)");
    } else {
      body.addColorStop(0, "rgba(32, 8, 52, 0.92)");
      body.addColorStop(0.52, "rgba(56, 18, 92, 0.72)");
      body.addColorStop(0.86, "rgba(96, 44, 160, 0.34)");
      body.addColorStop(1, "rgba(30, 8, 48, 0.14)");
    }
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, TAU);
    ctx.fill();

    // 缓慢旋转的纹路
    ctx.save();
    ctx.rotate(haz.phase + time * haz.spin);
    var ink = isLava ? "255, 196, 120" : "188, 140, 255";
    ctx.strokeStyle = rgba(ink, 0.3 + 0.18 * pulse);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([11, 15]);
    ctx.lineDashOffset = -time * 20;
    ctx.beginPath();
    ctx.arc(0, 0, rr * 0.82, 0.2, TAU * 0.72);
    ctx.stroke();
    ctx.setLineDash([4, 9]);
    ctx.lineDashOffset = time * 26;
    ctx.beginPath();
    ctx.arc(0, 0, rr * 0.61, 2.4, 2.4 + TAU * 0.56);
    ctx.stroke();
    ctx.setLineDash([]);

    // 三条旋臂
    ctx.lineWidth = 2.1;
    for (var arm = 0; arm < 3; arm += 1) {
      ctx.beginPath();
      var a0 = (arm / 3) * TAU + 0.4;
      for (var s = 0; s <= 12; s += 1) {
        var ang = a0 + s * 0.17;
        var rad = rr * (0.16 + s * 0.062);
        var px = Math.cos(ang) * rad;
        var py = Math.sin(ang) * rad;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = rgba(ink, 0.1 + 0.1 * pulse);
      ctx.stroke();
    }
    ctx.restore();

    // 边缘符文刻度
    ctx.save();
    ctx.rotate(-time * haz.spin * 0.55 + haz.phase);
    ctx.strokeStyle = rgba(main, 0.36 + 0.22 * pulse);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (var tick = 0; tick < 14; tick += 1) {
      var ta = (tick / 14) * TAU;
      var inner = rr * 0.9;
      var outer = rr * (tick % 2 === 0 ? 0.985 : 0.955);
      ctx.moveTo(Math.cos(ta) * inner, Math.sin(ta) * inner);
      ctx.lineTo(Math.cos(ta) * outer, Math.sin(ta) * outer);
    }
    ctx.stroke();
    ctx.restore();

    // 边缘发光
    ctx.strokeStyle = rgba(main, 0.42 + 0.24 * pulse);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, TAU);
    ctx.stroke();

    // void 的漆黑核心
    if (!isLava) {
      var core = ctx.createRadialGradient(0, 0, 0, 0, 0, rr * 0.46);
      core.addColorStop(0, "rgba(4, 0, 10, 0.9)");
      core.addColorStop(0.7, "rgba(10, 2, 22, 0.5)");
      core.addColorStop(1, "rgba(10, 2, 22, 0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, rr * 0.46, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };

  // 被击碎掩体留下的地面残骸（暗色碎屑 + 边缘冷光），build 时清空。
  BallArenaArena.prototype._drawRubble = function (ctx) {
    if (!this.rubble.length) return;
    ctx.save();
    for (var i = 0; i < this.rubble.length; i += 1) {
      var pile = this.rubble[i];
      var g = ctx.createRadialGradient(pile.x, pile.y, pile.r * 0.1, pile.x, pile.y, pile.r * 1.15);
      g.addColorStop(0, "rgba(0, 0, 0, 0.42)");
      g.addColorStop(0.7, "rgba(0, 0, 0, 0.22)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(pile.x, pile.y, pile.r * 1.1, pile.r * 0.78, 0, 0, TAU);
      ctx.fill();
      for (var s = 0; s < pile.shards.length; s += 1) {
        var shard = pile.shards[s];
        ctx.save();
        ctx.translate(pile.x + shard.x, pile.y + shard.y);
        ctx.rotate(shard.rot);
        ctx.beginPath();
        ctx.moveTo(shard.tri[0].x, shard.tri[0].y);
        ctx.lineTo(shard.tri[1].x, shard.tri[1].y);
        ctx.lineTo(shard.tri[2].x, shard.tri[2].y);
        ctx.closePath();
        ctx.fillStyle = "rgba(24, 38, 54, 0.95)";
        ctx.fill();
        ctx.strokeStyle = "rgba(132, 222, 255, 0.22)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  };

  BallArenaArena.prototype._drawCoverShadow = function (ctx, cover) {
    if (!cover || cover.dead) return;
    var progress = cover.broken ? clamp(cover.shatterT / SHATTER_TIME, 0, 1) : 0;
    var scale = 1 - 0.65 * progress;
    ctx.save();
    ctx.globalAlpha = 0.8 * (1 - progress * 0.8);
    var g = ctx.createRadialGradient(
      cover.x + 7,
      cover.y + 14,
      cover.r * 0.15,
      cover.x + 7,
      cover.y + 14,
      cover.r * 1.55
    );
    g.addColorStop(0, "rgba(0, 0, 0, 0.62)");
    g.addColorStop(0.6, "rgba(0, 0, 0, 0.30)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cover.x + 7, cover.y + 14, cover.r * 1.22 * scale, cover.r * 0.68 * scale, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  BallArenaArena.prototype._drawEmbers = function (ctx) {
    if (!this.particles.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < this.particles.length; i += 1) {
      var p = this.particles[i];
      if (p.kind !== "ember") continue;
      var ratio = clamp(p.life / p.maxLife, 0, 1);
      var alpha = 0.5 * ratio;
      ctx.fillStyle = rgba(p.rgb, alpha.toFixed(3));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.6 + ratio * 0.7), 0, TAU);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, " + (alpha * 0.45).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.38, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };

  /* ══════════════════════════ drawFront：前景层 ══════════════════════════ */

  BallArenaArena.prototype.drawFront = function (ctx, t) {
    if (!ctx || typeof ctx.save !== "function" || !this._built) return;
    var time = num(t, 0);
    ctx.save();
    try {
      for (var w = 0; w < this.walls.length; w += 1) this._drawWallBody(ctx, this.walls[w], time);
      for (var c = 0; c < this.covers.length; c += 1) this._drawCoverBody(ctx, this.covers[c], time);
      this._drawFrontParticles(ctx);
    } finally {
      ctx.restore();
    }
  };

  BallArenaArena.prototype._drawWallBody = function (ctx, wall, time) {
    var halfLen = wall.len * 0.5;
    var halfThick = wall.thick * 0.5;
    var flash = clamp(wall.flash / WALL_FLASH_TIME, 0, 1);
    var lit = 0.5 + 0.5 * Math.sin(time * 2.2 + wall.x * 0.01 + wall.y * 0.013);

    ctx.save();
    ctx.translate(wall.x, wall.y);
    ctx.rotate(wall.angle);

    // 外层辉光
    var halo = ctx.createLinearGradient(0, -halfThick - 17, 0, halfThick + 17);
    halo.addColorStop(0, "rgba(84, 200, 255, 0)");
    halo.addColorStop(0.38, "rgba(84, 200, 255, " + (0.09 + lit * 0.03 + flash * 0.2).toFixed(3) + ")");
    halo.addColorStop(0.5, "rgba(206, 248, 255, " + (0.26 + lit * 0.08 + flash * 0.4).toFixed(3) + ")");
    halo.addColorStop(0.62, "rgba(255, 126, 148, " + (0.06 + flash * 0.18).toFixed(3) + ")");
    halo.addColorStop(1, "rgba(255, 126, 148, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(-halfLen - 6, -halfThick - 17, wall.len + 12, wall.thick + 34);

    // 半透明能量墙本体
    var body = ctx.createLinearGradient(0, -halfThick, 0, halfThick);
    body.addColorStop(0, "rgba(146, 232, 255, 0.06)");
    body.addColorStop(0.5, "rgba(204, 248, 255, " + (0.15 + lit * 0.05 + flash * 0.28).toFixed(3) + ")");
    body.addColorStop(1, "rgba(146, 232, 255, 0.06)");
    ctx.fillStyle = body;
    ctx.fillRect(-halfLen, -halfThick, wall.len, wall.thick);

    ctx.globalCompositeOperation = "lighter";

    // 沿墙流动的光纹（4 条不同速度的光带；竖向墙上即为竖向流动）
    for (var band = 0; band < 4; band += 1) {
      var speed = 84 + band * 52;
      var span = wall.len + 180;
      var pos = ((time * speed + band * 131) % span) - 90;
      var bandGrad = ctx.createLinearGradient(pos - 64, 0, pos + 64, 0);
      bandGrad.addColorStop(0, "rgba(196, 248, 255, 0)");
      bandGrad.addColorStop(0.5, "rgba(226, 252, 255, " + (0.26 - band * 0.045).toFixed(3) + ")");
      bandGrad.addColorStop(1, "rgba(196, 248, 255, 0)");
      ctx.fillStyle = bandGrad;
      ctx.fillRect(pos - 64, -halfThick * 0.74, 128, wall.thick * 0.74);
    }

    // 中央虚线流（两股相反方向）
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = "rgba(228, 252, 255, " + (0.48 + flash * 0.3).toFixed(3) + ")";
    ctx.setLineDash([15, 13]);
    ctx.lineDashOffset = -time * 92;
    ctx.beginPath();
    ctx.moveTo(-halfLen, -halfThick * 0.5);
    ctx.lineTo(halfLen, -halfThick * 0.5);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 150, 172, " + (0.2 + flash * 0.2).toFixed(3) + ")";
    ctx.lineDashOffset = time * 58;
    ctx.beginPath();
    ctx.moveTo(-halfLen, 0);
    ctx.lineTo(halfLen, 0);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalCompositeOperation = "source-over";

    // 边缘高光
    ctx.strokeStyle = "rgba(196, 250, 255, " + (0.56 + lit * 0.14 + flash * 0.35).toFixed(3) + ")";
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-halfLen, -halfThick);
    ctx.lineTo(halfLen, -halfThick);
    ctx.stroke();
    ctx.strokeStyle = "rgba(196, 250, 255, " + (0.4 + lit * 0.12 + flash * 0.3).toFixed(3) + ")";
    ctx.beginPath();
    ctx.moveTo(-halfLen, halfThick);
    ctx.lineTo(halfLen, halfThick);
    ctx.stroke();

    // 端帽
    ctx.fillStyle = "rgba(212, 250, 255, 0.7)";
    ctx.beginPath();
    ctx.arc(-halfLen, 0, 2.6, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(halfLen, 0, 2.6, 0, TAU);
    ctx.fill();

    // 受击高亮（0.3s 内部状态）
    if (flash > 0.01) {
      var hx = clamp(wall.hitU, -halfLen, halfLen);
      var hitGrad = ctx.createRadialGradient(hx, 0, 2, hx, 0, 92);
      hitGrad.addColorStop(0, "rgba(255, 255, 255, " + (0.45 * flash).toFixed(3) + ")");
      hitGrad.addColorStop(0.35, "rgba(190, 246, 255, " + (0.24 * flash).toFixed(3) + ")");
      hitGrad.addColorStop(1, "rgba(120, 220, 255, 0)");
      ctx.fillStyle = hitGrad;
      ctx.fillRect(hx - 92, -92, 184, 184);
      ctx.strokeStyle = "rgba(255, 255, 255, " + (0.72 * flash).toFixed(3) + ")";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(hx - 28, 0);
      ctx.lineTo(hx + 28, 0);
      ctx.stroke();
    }
    ctx.restore();
  };

  BallArenaArena.prototype._drawCoverBody = function (ctx, cover, time) {
    if (!cover || cover.dead) return;
    var progress = cover.broken ? clamp(cover.shatterT / SHATTER_TIME, 0, 1) : 0;
    var shrink = 1 - 0.78 * progress;
    var damage = 1 - clamp(cover.hp / cover.maxHp, 0, 1);
    var flash = clamp(cover.flash / 0.18, 0, 1);

    ctx.save();
    ctx.translate(cover.x, cover.y);
    ctx.rotate(cover.rot + progress * 0.45);
    ctx.scale(shrink, shrink);
    ctx.globalAlpha = 1 - progress * 0.5;

    // 多边形本体
    ctx.beginPath();
    for (var i = 0; i < cover.verts.length; i += 1) {
      var v = cover.verts[i];
      if (i === 0) ctx.moveTo(v.x, v.y);
      else ctx.lineTo(v.x, v.y);
    }
    ctx.closePath();

    var bodyGrad = ctx.createLinearGradient(-cover.r, -cover.r, cover.r, cover.r);
    bodyGrad.addColorStop(0, COLORS.coverBody);
    bodyGrad.addColorStop(0.55, COLORS.coverBodyMid);
    bodyGrad.addColorStop(1, COLORS.coverDeep);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // 内部棱面
    ctx.strokeStyle = "rgba(96, 150, 196, 0.16)";
    ctx.lineWidth = 1;
    for (var f = 1; f < 3; f += 1) {
      var fv = cover.verts[(f * 3 + 1) % cover.verts.length];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(fv.x * 0.82, fv.y * 0.82);
      ctx.stroke();
    }

    // 边缘冷光：受损越重越亮（能量从裂缝里漏出来）
    ctx.strokeStyle = "rgba(" + COLORS.coverRim + ", " +
      clamp(0.32 + damage * 0.5 + flash * 0.4, 0, 1).toFixed(3) + ")";
    ctx.lineWidth = 1.5 + damage * 0.9 + flash * 1.2;
    ctx.stroke();

    // 左上高光（spec：掩体高光在前景层，裁剪在多边形内部）
    ctx.save();
    ctx.beginPath();
    for (var hi = 0; hi < cover.verts.length; hi += 1) {
      var hv = cover.verts[hi];
      if (hi === 0) ctx.moveTo(hv.x, hv.y);
      else ctx.lineTo(hv.x, hv.y);
    }
    ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = "rgba(214, 246, 255, " + (0.3 + flash * 0.3).toFixed(3) + ")";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-cover.r * 0.22, -cover.r * 0.22, cover.r * 0.72, Math.PI * 1.08, Math.PI * 1.62);
    ctx.stroke();
    ctx.restore();

    // 损伤裂纹
    if (damage > 0.01) {
      // 受损后整体泛出一点暖色内光（重新铺一遍多边形路径）
      ctx.beginPath();
      for (var pi = 0; pi < cover.verts.length; pi += 1) {
        var pv = cover.verts[pi];
        if (pi === 0) ctx.moveTo(pv.x, pv.y);
        else ctx.lineTo(pv.x, pv.y);
      }
      ctx.closePath();
      var leak = ctx.createRadialGradient(0, 0, cover.r * 0.1, 0, 0, cover.r);
      leak.addColorStop(0, "rgba(255, 150, 90, " + (damage * 0.16).toFixed(3) + ")");
      leak.addColorStop(1, "rgba(255, 120, 70, 0)");
      ctx.fillStyle = leak;
      ctx.fill();

      // 裂纹里漏出的暖光
      ctx.strokeStyle = "rgba(255, 176, 112, " + (damage * 0.85).toFixed(3) + ")";
      ctx.lineWidth = 1.2;
      for (var ck = 0; ck < cover.cracks.length; ck += 1) {
        var path = cover.cracks[ck];
        ctx.beginPath();
        for (var p = 0; p < path.length; p += 1) {
          if (p === 0) ctx.moveTo(path[p].x, path[p].y);
          else ctx.lineTo(path[p].x, path[p].y);
        }
        ctx.stroke();
      }
    }

    // 碎裂瞬间的白光
    if (cover.broken && progress < 0.45) {
      ctx.fillStyle = "rgba(228, 250, 255, " + (0.55 * (1 - progress / 0.45)).toFixed(3) + ")";
      ctx.fill();
    }

    // 残余能量核心
    if (cover.hp > 0) {
      var coreAlpha = 0.1 + damage * 0.18 + Math.sin(time * 2.4 + cover.rot) * 0.03;
      ctx.fillStyle = "rgba(" + COLORS.coverRim + ", " + Math.max(0, coreAlpha).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(0, 0, cover.r * 0.22, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };

  BallArenaArena.prototype._drawFrontParticles = function (ctx) {
    if (!this.particles.length) return;
    ctx.save();
    for (var i = 0; i < this.particles.length; i += 1) {
      var p = this.particles[i];
      if (p.kind === "ember") continue;
      var ratio = clamp(p.life / p.maxLife, 0, 1);

      if (p.kind === "debris") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(p.tri[0].x, p.tri[0].y);
        ctx.lineTo(p.tri[1].x, p.tri[1].y);
        ctx.lineTo(p.tri[2].x, p.tri[2].y);
        ctx.closePath();
        ctx.fillStyle = "rgba(64, 96, 128, " + (0.95 * Math.min(1, ratio * 1.6)).toFixed(3) + ")";
        ctx.fill();
        ctx.strokeStyle = "rgba(" + COLORS.coverRim + ", " + (0.9 * ratio).toFixed(3) + ")";
        ctx.lineWidth = 1.3;
        ctx.stroke();
        // 碎片边缘的残余能量点
        ctx.fillStyle = "rgba(214, 248, 255, " + (0.5 * ratio).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0.8, p.size * 0.18), 0, TAU);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === "spark") {
        ctx.fillStyle = "rgba(" + p.rgb + ", " + (0.85 * ratio).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + ratio * 0.6), 0, TAU);
        ctx.fill();
      } else if (p.kind === "ring") {
        ctx.strokeStyle = "rgba(" + p.rgb + ", " + (0.45 * ratio).toFixed(3) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  /* ────────────────────────── 导出 ────────────────────────── */

  global.BallArenaArena = BallArenaArena;
  if (typeof module === "object" && module && module.exports) module.exports = BallArenaArena;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
