/* PixiJS foreground layer + GSAP timelines for Saber's high-energy effects. */
(function (global) {
  "use strict";

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  // "255, 92, 103" -> 0xff5c67
  function hexToNumber(rgb) {
    const parts = String(rgb || "255, 255, 255")
      .split(",")
      .map((part) => clamp(Math.round(Number(part.trim()) || 0), 0, 255));
    return (parts[0] << 16) | (parts[1] << 8) | parts[2];
  }

  class BallArenaPixiFX {
    constructor(canvas) {
      this.canvas = canvas;
      this.app = null;
      this.world = null;
      this.effectLayer = null;
      this.screenLayer = null;
      this.glow = null;
      this.ok = false;
      this.enabled = false;
      this.paused = false;
      this.width = 0;
      this.height = 0;
      this.tweens = [];
    }

    init() {
      if (!this.canvas || !global.PIXI || !global.gsap) return false;
      try {
        const resolution = Math.min(2, global.devicePixelRatio || 1);
        const app = new PIXI.Application({
          view: this.canvas,
          width: 640,
          height: 360,
          backgroundAlpha: 0,
          antialias: true,
          autoStart: false,
          resolution,
          autoDensity: true,
          powerPreference: "high-performance",
        });
        app.ticker.stop();
        app.renderer.background.color = 0x000000;
        app.renderer.background.alpha = 0;
        this.app = app;
        this.world = new PIXI.Container();
        this.effectLayer = new PIXI.Container();
        this.screenLayer = new PIXI.Container();
        this.world.addChild(this.effectLayer);
        app.stage.addChild(this.world);
        app.stage.addChild(this.screenLayer);
        this.glow = this.makeGlowTexture();
        this.canvas.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          this.ok = false;
          this.enabled = false;
          this.canvas.hidden = true;
        });
        this.ok = true;
        this.enabled = true;
        this.canvas.hidden = true;
        return true;
      } catch (error) {
        this.ok = false;
        this.enabled = false;
        if (this.canvas) this.canvas.hidden = true;
        return false;
      }
    }

    makeGlowTexture() {
      const graphic = new PIXI.Graphics();
      graphic.beginFill(0xffffff, 1);
      graphic.drawCircle(32, 32, 32);
      graphic.endFill();
      const texture = this.app.renderer.generateTexture(graphic, { resolution: 2 });
      graphic.destroy();
      return texture;
    }

    resize(view) {
      if (!this.app) return;
      const width = Math.max(1, Math.round(view.w));
      const height = Math.max(1, Math.round(view.h));
      if (width === this.width && height === this.height) return;
      this.width = width;
      this.height = height;
      this.app.renderer.resize(width, height);
    }

    setEnabled(enabled) {
      this.enabled = !!enabled && this.ok;
      if (this.canvas) this.canvas.hidden = !this.enabled;
    }

    setPaused(paused) {
      const next = !!paused;
      if (this.paused === next) return;
      this.paused = next;
      if (!global.gsap) return;
      if (next) global.gsap.globalTimeline.pause();
      else global.gsap.globalTimeline.resume();
    }

    render({ camera, view, shake = 0 }) {
      if (!this.ok || !this.enabled) {
        if (this.canvas) this.canvas.hidden = true;
        return;
      }
      if (!this.effectLayer.children.length && !this.screenLayer.children.length) {
        if (this.canvas) this.canvas.hidden = true;
        return;
      }
      this.resize(view);
      const shakeX = (Math.random() - 0.5) * shake * 0.55;
      const shakeY = (Math.random() - 0.5) * shake * 0.4;
      this.world.position.set(view.w / 2 + shakeX - camera.x, view.h / 2 + shakeY - camera.y);
      this.app.renderer.render(this.app.stage);
      this.canvas.hidden = false;
    }

    /* ------------------------------------------------------------------
       Domain overture
       A short, character-specific full-screen performance that plays the
       moment a domain opens: falling slashes for Sukuna, collapsing
       information rings for Gojo, and so on.
       ------------------------------------------------------------------ */
    domainOverture(charId = "blaze", paletteRgb = "255, 92, 103") {
      if (!this.ok || !this.enabled) return;
      const width = this.width || 640;
      const height = this.height || 360;
      const container = new PIXI.Container();
      const tint = hexToNumber(paletteRgb);
      const cx = width / 2;
      const cy = height / 2;

      if (charId === "frost") {
        // 無量空処 — rings of information collapsing inward.
        for (let i = 0; i < 7; i += 1) {
          const ring = new PIXI.Graphics();
          ring.lineStyle(1.6, i % 2 ? 0x8fd6ff : 0xffffff, 0.75);
          ring.drawRect(-90 - i * 26, -34 - i * 9, 180 + i * 52, 68 + i * 18);
          ring.position.set(cx, cy);
          ring.alpha = 0;
          container.addChild(ring);
          global.gsap.to(ring, {
            alpha: 0.9,
            duration: 0.16,
            delay: i * 0.045,
          });
          global.gsap.to(ring, {
            scaleX: 0.16,
            scaleY: 0.16,
            alpha: 0,
            duration: 0.62,
            delay: i * 0.045 + 0.16,
            ease: "power3.in",
          });
        }
        const flash = new PIXI.Graphics();
        flash.beginFill(0xdff2ff, 1);
        flash.drawRect(0, 0, width, height);
        flash.alpha = 0;
        container.addChild(flash);
        global.gsap
          .timeline()
          .to(flash, { alpha: 0.5, duration: 0.1 })
          .to(flash, { alpha: 0, duration: 0.5, ease: "power2.out" });
      } else if (charId === "volt") {
        // Golden column of light.
        const column = new PIXI.Graphics();
        column.beginFill(0xffe08a, 1);
        column.drawRect(-30, -height, 60, height * 2);
        column.position.set(cx, cy);
        column.alpha = 0;
        container.addChild(column);
        const core = new PIXI.Graphics();
        core.beginFill(0xffffff, 1);
        core.drawRect(-8, -height, 16, height * 2);
        core.position.set(cx, cy);
        core.alpha = 0;
        container.addChild(core);
        global.gsap
          .timeline()
          .to(column, { alpha: 0.85, scaleX: 4.5, duration: 0.42, ease: "power2.out" })
          .to(column, { alpha: 0, duration: 0.4 })
          .to(core, { alpha: 1, scaleX: 0.4, duration: 0.2 }, 0.1)
          .to(core, { alpha: 0, duration: 0.35 }, 0.34);
      } else if (charId === "umbra") {
        // Petals of the lingering dream swirling in.
        for (let i = 0; i < 26; i += 1) {
          const petal = new PIXI.Sprite(this.glow);
          petal.anchor.set(0.5);
          petal.tint = i % 3 === 0 ? 0xffffff : i % 2 === 0 ? 0xff6a96 : 0xc77bff;
          petal.scale.set(0.16 + Math.random() * 0.2);
          const a = (i / 26) * Math.PI * 2;
          const radius = 260 + Math.random() * 180;
          petal.position.set(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius * 0.6);
          petal.alpha = 0;
          container.addChild(petal);
          global.gsap.to(petal, {
            x: cx + Math.cos(a + 2.4) * 26,
            y: cy + Math.sin(a + 2.4) * 18,
            alpha: 0.95,
            duration: 0.5,
            delay: i * 0.018,
            ease: "power2.in",
          });
          global.gsap.to(petal, {
            alpha: 0,
            duration: 0.35,
            delay: i * 0.018 + 0.5,
          });
        }
      } else if (charId === "thorn") {
        // Brambles racing outward from the caster.
        for (let i = 0; i < 12; i += 1) {
          const a = (i / 12) * Math.PI * 2;
          const branch = new PIXI.Graphics();
          branch.lineStyle(2.4, 0x8bf0a8, 0.9);
          branch.moveTo(0, 0);
          branch.lineTo(Math.cos(a) * 150, Math.sin(a) * 150);
          branch.position.set(cx, cy);
          branch.scale.set(0.05, 1);
          container.addChild(branch);
          global.gsap.to(branch, {
            scaleX: 1,
            duration: 0.42,
            delay: i * 0.02,
            ease: "power3.out",
          });
          global.gsap.to(branch, { alpha: 0, duration: 0.4, delay: 0.45 + i * 0.02 });
        }
      } else {
        // 伏魔御厨子 — a rain of slashes falling from above.
        for (let i = 0; i < 18; i += 1) {
          const streak = new PIXI.Graphics();
          streak.beginFill(i % 4 === 0 ? 0xffffff : tint, 1);
          streak.drawRect(-2.5, 0, 5, 120);
          streak.position.set((i / 18) * width + Math.random() * 40 - 20, -140);
          streak.rotation = 0.28;
          streak.alpha = 0;
          container.addChild(streak);
          global.gsap.to(streak, {
            y: height + 160,
            alpha: 0.95,
            duration: 0.4 + Math.random() * 0.22,
            delay: i * 0.028,
            ease: "power2.in",
          });
          global.gsap.to(streak, { alpha: 0, duration: 0.14, delay: 0.44 + i * 0.028 });
        }
        const surge = new PIXI.Graphics();
        surge.beginFill(0xffffff, 1);
        surge.drawRect(0, 0, width, height);
        surge.alpha = 0;
        container.addChild(surge);
        global.gsap
          .timeline()
          .to(surge, { alpha: 0.34, duration: 0.09 })
          .to(surge, { alpha: 0, duration: 0.42, ease: "power2.out" });
      }

      this.screenLayer.addChild(container);
      const timer = global.gsap.delayedCall(1.6, () => {
        if (container.parent) container.parent.removeChild(container);
        container.destroy({ children: true });
        this.tweens = this.tweens.filter((item) => item !== timer);
      });
      this.tweens.push(timer);
    }

    /* Black flash: horizontal glitch slices plus a hard white cut. */
    blackFlashOverture(paletteRgb = "255, 92, 103") {
      if (!this.ok || !this.enabled) return;
      const width = this.width || 640;
      const height = this.height || 360;
      const container = new PIXI.Container();
      const tint = hexToNumber(paletteRgb);
      for (let i = 0; i < 12; i += 1) {
        const slice = new PIXI.Graphics();
        slice.beginFill(i % 3 === 0 ? 0xffffff : tint, 1);
        // Broken segments rather than full-width bars, so it reads as a glitch.
        const segWidth = width * (0.12 + Math.random() * 0.4);
        slice.drawRect(0, 0, segWidth, 2 + Math.random() * 6);
        slice.x = Math.random() * (width - segWidth);
        slice.y = Math.random() * height;
        slice.alpha = 0;
        container.addChild(slice);
        global.gsap.to(slice, {
          alpha: 0.5,
          x: slice.x + (Math.random() - 0.5) * 90,
          duration: 0.04,
          delay: i * 0.016,
        });
        global.gsap.to(slice, {
          alpha: 0,
          x: slice.x + (Math.random() - 0.5) * 90,
          duration: 0.13,
          delay: i * 0.016 + 0.05,
        });
      }
      // One hard white cut that flashes for a single beat.
      const cut = new PIXI.Graphics();
      cut.beginFill(0xffffff, 1);
      cut.drawRect(0, height * 0.5 - 3, width, 6);
      cut.alpha = 0;
      container.addChild(cut);
      global.gsap
        .timeline()
        .to(cut, { alpha: 0.75, duration: 0.04 })
        .to(cut, { alpha: 0, duration: 0.12, ease: "power2.out" });
      this.screenLayer.addChild(container);
      const timer = global.gsap.delayedCall(0.6, () => {
        if (container.parent) container.parent.removeChild(container);
        container.destroy({ children: true });
        this.tweens = this.tweens.filter((item) => item !== timer);
      });
      this.tweens.push(timer);
    }

    addEffect(container, duration, onComplete) {
      this.effectLayer.addChild(container);
      const timer = global.gsap.delayedCall(duration, () => {
        if (container.parent) container.parent.removeChild(container);
        container.destroy({ children: true });
        this.tweens = this.tweens.filter((item) => item !== timer);
        if (onComplete) onComplete();
      });
      this.tweens.push(timer);
      return timer;
    }

    screenFlash(color, duration = 0.5, peak = 0.55) {
      if (!this.ok || !this.enabled) return;
      const flash = new PIXI.Graphics();
      flash.beginFill(color, 1);
      flash.drawRect(0, 0, this.width, this.height);
      flash.endFill();
      flash.alpha = 0;
      flash.blendMode = PIXI.BLEND_MODES.ADD;
      this.screenLayer.addChild(flash);
      const tl = global.gsap.timeline({
        onComplete: () => {
          if (flash.parent) flash.parent.removeChild(flash);
          flash.destroy();
        },
      });
      tl.to(flash, { alpha: peak, duration: 0.05, ease: "power2.out" })
        .to(flash, { alpha: 0, duration, ease: "power2.in" });
    }

    spark(x, y, color, size = 12, life = 0.32, vx = 0, vy = 0) {
      if (!this.ok || !this.enabled) return null;
      const sprite = new PIXI.Sprite(this.glow);
      sprite.anchor.set(0.5);
      sprite.tint = color;
      sprite.blendMode = PIXI.BLEND_MODES.ADD;
      sprite.position.set(x, y);
      sprite.scale.set((size / 64) * 1.1);
      this.effectLayer.addChild(sprite);
      global.gsap.to(sprite, {
        x: x + vx,
        y: y + vy,
        alpha: 0,
        scale: (size / 64) * 0.2,
        duration: life,
        ease: "power2.out",
        onComplete: () => {
          if (sprite.parent) sprite.parent.removeChild(sprite);
          sprite.destroy();
        },
      });
      return sprite;
    }

    saberSlash(x, y, angle, color = 0x9fbcff) {
      if (!this.ok || !this.enabled) return;
      const container = new PIXI.Container();
      container.position.set(x, y);
      container.rotation = angle;
      container.alpha = 0;
      const arc = new PIXI.Graphics();
      arc.lineStyle(3.5, color, 0.9);
      arc.arc(0, 0, 48, -1.05, 1.05);
      arc.lineStyle(1.4, 0xfff4cf, 0.95);
      arc.arc(0, 0, 44, -0.9, 0.9);
      arc.blendMode = PIXI.BLEND_MODES.ADD;
      container.addChild(arc);
      this.effectLayer.addChild(container);
      const tl = global.gsap.timeline({
        onComplete: () => {
          if (container.parent) container.parent.removeChild(container);
          container.destroy({ children: true });
        },
      });
      tl.to(container, { alpha: 1, duration: 0.04 })
        .fromTo(arc.scale, { x: 0.45, y: 0.8 }, { x: 1.45, y: 1.1, duration: 0.18, ease: "power3.out" }, 0)
        .to(container, { alpha: 0, duration: 0.2, ease: "power2.in" }, 0.12);
      for (let i = 0; i < 7; i += 1) {
        const a = angle + (Math.random() - 0.5) * 1.5;
        this.spark(x, y, i % 2 ? color : 0xfff2c8, 3 + Math.random() * 5, 0.22, Math.cos(a) * 90, Math.sin(a) * 90);
      }
    }

    saberCharge(caster) {
      if (!this.ok || !this.enabled || !caster) return;
      const container = new PIXI.Container();
      container.position.set(caster.x, caster.y);
      container.alpha = 0;
      const rings = [];
      for (let i = 0; i < 3; i += 1) {
        const ring = new PIXI.Graphics();
        ring.lineStyle(2.4 - i * 0.5, i % 2 ? 0x6f9bff : 0xffe08a, 0.75);
        ring.drawCircle(0, 0, 34 + i * 12);
        ring.blendMode = PIXI.BLEND_MODES.ADD;
        ring.scale.set(1.6 + i * 0.18);
        ring.alpha = 0;
        rings.push(ring);
        container.addChild(ring);
      }
      const motes = [];
      for (let i = 0; i < 22; i += 1) {
        const sprite = new PIXI.Sprite(this.glow);
        const angle = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
        const radius = 70 + Math.random() * 55;
        sprite.anchor.set(0.5);
        sprite.tint = i % 3 === 0 ? 0xffffff : i % 2 === 0 ? 0xffe08a : 0x6f9bff;
        sprite.blendMode = PIXI.BLEND_MODES.ADD;
        sprite.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius);
        sprite.scale.set(0.7 + Math.random() * 0.9);
        sprite.alpha = 0;
        motes.push({ sprite, angle, radius });
        container.addChild(sprite);
      }
      this.effectLayer.addChild(container);
      const tl = global.gsap.timeline({
        onComplete: () => {
          if (container.parent) container.parent.removeChild(container);
          container.destroy({ children: true });
        },
      });
      tl.to(container, { alpha: 1, duration: 0.12 });
      for (const ring of rings) {
        tl.to(ring, { alpha: 0.9, duration: 0.1 }, 0)
          .to(ring.scale, { x: 0.55, y: 0.55, duration: 0.7, ease: "power2.in" }, 0)
          .to(ring, { alpha: 0, duration: 0.3, ease: "power2.in" }, 0.58)
          .to(ring.scale, { x: 0.25, y: 0.25, duration: 0.3, ease: "power2.in" }, 0.58);
      }
      for (const mote of motes) {
        tl.to(
          mote.sprite,
          {
            x: Math.cos(mote.angle) * 18,
            y: Math.sin(mote.angle) * 18,
            alpha: 0.95,
            duration: 0.55,
            ease: "power2.in",
          },
          0,
        ).to(mote.sprite, { alpha: 0, scale: 0.2, duration: 0.25, ease: "power2.in" }, 0.56);
      }
      tl.to(container, { alpha: 0, duration: 0.25, ease: "power2.in" }, 0.72);
    }

    windBurst(x, y, angle) {
      if (!this.ok || !this.enabled) return;
      for (let i = 0; i < 12; i += 1) {
        const a = angle + (i - 5.5) * 0.1;
        this.spark(x, y, i % 2 ? 0x6f9bff : 0xffe08a, 4 + Math.random() * 6, 0.34, Math.cos(a) * 170, Math.sin(a) * 170);
      }
    }

    excalibur(attacker, target, scale = 1) {
      if (!this.ok || !this.enabled) return;
      const angle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
      const dist = Math.hypot(target.x - attacker.x, target.y - attacker.y);
      const length = Math.max(420, dist + 620 * scale);
      const width = 88 * scale;
      const container = new PIXI.Container();
      container.position.set(attacker.x, attacker.y);
      container.rotation = angle;
      container.alpha = 0;
      container.scale.x = 0.02;
      container.blendMode = PIXI.BLEND_MODES.ADD;

      const halo = new PIXI.Graphics();
      halo.beginFill(0x3159c8, 0.18);
      halo.drawRect(0, -width * 1.15, length, width * 2.3);
      halo.endFill();
      halo.beginFill(0xffe08a, 0.48);
      halo.drawRect(0, -width * 0.67, length, width * 1.34);
      halo.endFill();
      halo.beginFill(0xffffff, 0.96);
      halo.drawRect(0, -width * 0.22, length, width * 0.44);
      halo.endFill();
      halo.blendMode = PIXI.BLEND_MODES.ADD;
      halo.filters = [new PIXI.BlurFilter(7, 2)];
      container.addChild(halo);

      const core = new PIXI.Graphics();
      core.beginFill(0xffffff, 0.88);
      core.drawRect(0, -2.2 * scale, length, 4.4 * scale);
      core.endFill();
      core.blendMode = PIXI.BLEND_MODES.ADD;
      container.addChild(core);
      this.effectLayer.addChild(container);

      const muzzle = new PIXI.Graphics();
      muzzle.position.set(attacker.x, attacker.y);
      muzzle.blendMode = PIXI.BLEND_MODES.ADD;
      muzzle.lineStyle(4, 0xfff4cf, 1);
      muzzle.drawCircle(0, 0, attacker.r * 2.6);
      muzzle.lineStyle(1.5, 0x6f9bff, 0.8);
      muzzle.drawCircle(0, 0, attacker.r * 4.2);
      this.effectLayer.addChild(muzzle);

      const targetRing = new PIXI.Graphics();
      targetRing.position.set(target.x, target.y);
      targetRing.blendMode = PIXI.BLEND_MODES.ADD;
      targetRing.lineStyle(3, 0xffe08a, 0.95);
      targetRing.drawCircle(0, 0, target.r * 1.5);
      targetRing.lineStyle(1.2, 0xffffff, 0.8);
      targetRing.drawCircle(0, 0, target.r * 2.8);
      this.effectLayer.addChild(targetRing);

      this.screenFlash(0xffd77a, 0.55, 0.34);
      for (let i = 0; i < 74; i += 1) {
        const t = Math.random() * length;
        const spread = (Math.random() - 0.5) * width * 1.8;
        const px = attacker.x + Math.cos(angle) * t - Math.sin(angle) * spread;
        const py = attacker.y + Math.sin(angle) * t + Math.cos(angle) * spread;
        this.spark(
          px,
          py,
          i % 4 === 0 ? 0xffffff : i % 3 === 0 ? 0xffe08a : 0x6f9bff,
          3 + Math.random() * 7,
          0.28 + Math.random() * 0.55,
          Math.cos(angle) * (70 + Math.random() * 180) + (Math.random() - 0.5) * 60,
          Math.sin(angle) * (70 + Math.random() * 180) + (Math.random() - 0.5) * 60,
        );
      }

      const tl = global.gsap.timeline({
        onComplete: () => {
          for (const node of [container, muzzle, targetRing]) {
            if (node.parent) node.parent.removeChild(node);
            node.destroy({ children: true });
          }
        },
      });
      tl.to(container, { alpha: 1, scaleX: 1, duration: 0.2, ease: "power4.out" }, 0)
        .fromTo(muzzle.scale, { x: 0.35, y: 0.35 }, { x: 1.8, y: 1.8, duration: 0.3, ease: "power3.out" }, 0)
        .to(muzzle, { alpha: 0, duration: 0.45, ease: "power2.in" }, 0.25)
        .fromTo(targetRing.scale, { x: 0.4, y: 0.4 }, { x: 2.2, y: 2.2, duration: 0.42, ease: "power3.out" }, 0.05)
        .to(targetRing, { alpha: 0, duration: 0.38, ease: "power2.in" }, 0.28)
        .to(container, { alpha: 0, duration: 1.2, ease: "power2.in" }, 1.55);
    }
  }

  global.BallArenaPixiFX = BallArenaPixiFX;
})(window);
