/* Unified visual-effects director.
   Gameplay only describes what happened through BallArenaCore.bus; this
   module owns the 2D post-process, GPU particle and Pixi foreground backends. */
(function (global) {
  "use strict";

  class BallArenaVfxDirector {
    constructor(refs) {
      this.refs = refs;
      this.post = null;
      this.particles = null;
      this.pixi = null;
      this.ok = false;
      this.enabled = false;
      this.unbind = [];
      this.bus = global.BallArenaCore?.bus;
    }

    init() {
      if (!this.refs?.gameCanvas || !this.refs?.fxCanvas) return false;
      if (global.BallArenaPostFX) {
        this.post = new global.BallArenaPostFX(this.refs.fxCanvas);
        this.post.init(this.refs.gameCanvas);
      }
      if (this.post?.ok && global.BallArenaGPUParticles && this.refs.particleCanvas) {
        this.particles = new global.BallArenaGPUParticles(this.refs.particleCanvas);
        if (!this.particles.init()) this.particles = null;
      }
      if (this.post?.ok && global.BallArenaPixiFX && global.PIXI && global.gsap && this.refs.pixiCanvas) {
        this.pixi = new global.BallArenaPixiFX(this.refs.pixiCanvas);
        if (!this.pixi.init()) this.pixi = null;
      }
      this.ok = !!this.post?.ok;
      this.enabled = this.ok;
      this.bindEvents();
      return this.ok;
    }

    bindEvents() {
      if (!this.bus) return;
      this.unbind.push(
        this.bus.on("combat:hit", (event) => this.onHit(event)),
        this.bus.on("combat:swing", (event) => this.onSwing(event)),
        this.bus.on("ability:cast", (event) => this.onAbility(event)),
      );
    }

    onHit(event) {
      if (!this.enabled || !this.particles || !event?.target?.palette) return;
      const target = event.target;
      const count = event.kind === "ultimate" ? 24 : event.kind === "domain" ? 3 : 0;
      if (!count) return;
      this.particles.burst(
        target.x,
        target.y,
        [target.palette.light, target.palette.color, target.palette.hot],
        count,
        event.kind === "ultimate" ? 260 : 90,
        { radius: target.r * 0.7, size: event.kind === "ultimate" ? 1.2 : 0.7 },
      );
    }

    onSwing(event) {
      if (!this.enabled || !this.pixi || event?.charId !== "volt" || !event.target) return;
      this.pixi.saberSlash(event.target.x, event.target.y, event.angle || 0, 0x9fbcff);
    }

    onAbility(event) {
      if (!this.enabled || !event) return;
      const { ability, caster, target } = event;
      if (ability === "saber.charge" && caster) {
        if (this.pixi) this.pixi.saberCharge(caster);
        if (this.particles) {
          this.particles.burst(
            caster.x,
            caster.y,
            ["#fffdf3", "#ffe08a", "#6f9bff"],
            30,
            35,
            { radius: caster.r * 1.8, size: 1, gravity: -8 },
          );
        }
      } else if (ability === "saber.excalibur" && caster && target) {
        if (this.pixi) this.pixi.excalibur(caster, target, event.scale || 1);
        if (this.particles) {
          const angle = Math.atan2(target.y - caster.y, target.x - caster.x);
          const length = Math.hypot(target.x - caster.x, target.y - caster.y) + 650 * (event.scale || 1);
          this.particles.beam(
            caster.x,
            caster.y,
            angle,
            length,
            ["#fffdf3", "#ffe08a", "#6f9bff", "#ffffff"],
            110,
          );
        }
      } else if (ability === "saber.tactical" && target) {
        if (this.pixi) this.pixi.saberSlash(target.x, target.y, event.angle || 0, 0xffe08a);
        if (this.particles) {
          this.particles.burst(
            target.x,
            target.y,
            ["#fffdf3", "#ffe08a", "#6f9bff"],
            26,
            260 * (event.scale || 1),
            { radius: target.r, size: 1.1 },
          );
        }
      } else if (ability === "saber.wind" && target) {
        if (this.pixi) this.pixi.windBurst(target.x, target.y, event.angle || 0);
      } else if (ability === "acheron.ultimate" && target) {
        if (this.particles) this.particles.petals(target.x, target.y, 42);
      } else if (ability === "domain.open" && caster) {
        if (this.pixi) {
          this.pixi.domainOverture(caster.charId, caster.palette.rgb);
        }
        if (this.particles) {
          this.particles.burst(
            caster.x,
            caster.y,
            [caster.palette.light, caster.palette.color, caster.palette.hot],
            56,
            260 * (event.scale || 1),
            { radius: caster.r * 1.3, size: 1.1, gravity: 20 * (event.scale || 1) },
          );
        }
      } else if (ability === "blackFlash" && caster) {
        if (this.pixi) {
          this.pixi.blackFlashOverture(caster.palette.rgb);
        }
      }
    }

    burst(x, y, colors, count, speed, options) {
      if (this.enabled && this.particles) this.particles.burst(x, y, colors, count, speed, options);
    }

    beam(x, y, angle, length, colors, count) {
      if (this.enabled && this.particles) this.particles.beam(x, y, angle, length, colors, count);
    }

    petals(x, y, count) {
      if (this.enabled && this.particles) this.particles.petals(x, y, count);
    }

    spawn(x, y, options) {
      if (this.enabled && this.particles) this.particles.spawn(x, y, options);
    }

    saberSlash(x, y, angle, color) {
      if (this.enabled && this.pixi) this.pixi.saberSlash(x, y, angle, color);
    }

    windBurst(x, y, angle) {
      if (this.enabled && this.pixi) this.pixi.windBurst(x, y, angle);
    }

    excalibur(caster, target, scale) {
      if (this.enabled && this.pixi) this.pixi.excalibur(caster, target, scale);
    }

    screenFlash(color, duration, peak) {
      if (this.enabled && this.pixi) this.pixi.screenFlash(color, duration, peak);
    }

    setEnabled(enabled) {
      this.enabled = !!enabled && this.ok;
      if (this.post) this.post.setEnabled(this.enabled);
      if (this.particles) this.particles.setEnabled(this.enabled);
      if (this.pixi) this.pixi.setEnabled(this.enabled);
    }

    setPaused(paused) {
      if (this.pixi) this.pixi.setPaused(paused);
    }

    render(options) {
      if (!this.ok || !this.enabled) return;
      if (this.post) this.post.render(this.refs.gameCanvas, options);
      if (this.particles) this.particles.render(options);
      if (this.pixi) this.pixi.render(options);
    }
  }

  global.BallArenaVfxDirector = BallArenaVfxDirector;
})(window);
