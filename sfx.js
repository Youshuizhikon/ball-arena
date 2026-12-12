/* Combat audio: local Mixkit samples through Howler, with a procedural
   WebAudio fallback if a sample is unavailable. Audio starts after a gesture. */
(function (global) {
  "use strict";

  class BallArenaSFX {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.enabled = true;
      this.noise = null;
      this.howls = null;
      this.unlocked = false;
      this.buttonArmed = false;
      this.cued = Object.create(null);
      this.last = Object.create(null);
    }

    unlock() {
      if (!this.enabled) return;
      this.initHowls();
      if (global.Howler && global.Howler.ctx && global.Howler.ctx.state === "suspended") {
        global.Howler.ctx.resume().catch(() => {});
      }
      const AudioCtor = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtor) return;
      if (!this.ctx) {
        this.ctx = new AudioCtor();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.15;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.unlocked) {
        this.unlocked = true;
        global.BallArenaCore?.bus?.emit("audio:unlocked");
      }
    }

    initHowls() {
      if (this.howls || !global.Howl || !global.BALL_ARENA_SFX_BANK) return;
      const bank = global.BALL_ARENA_SFX_BANK;
      const make = (key, volume) => {
        if (!bank[key]) return null;
        try {
          return new global.Howl({
            src: [bank[key]],
            volume,
            preload: true,
            html5: true,
            pool: 8,
            // A missing voice clip must stay silent instead of throwing.
            onloaderror: () => {},
            onplayerror: () => {},
          });
        } catch (_) {
          return null;
        }
      };
      this.howls = {
        hit: make("hit", 0.42),
        slash: make("slash", 0.42),
        beam: make("beam", 0.5),
        magicBeam: make("magicBeam", 0.55),
        domain: make("domain", 0.5),
        domainRiser: make("domainRiser", 0.54),
        impact: make("impact", 0.55),
        ultimate: make("ultimate", 0.7),
        blackFlash: make("blackFlash", 0.72),
        darkSweep: make("darkSweep", 0.42),
        voiceSukunaDomain: make("voiceSukunaDomain", 0.95),
        voiceGojoDomain: make("voiceGojoDomain", 0.92),
        voiceSaberExcalibur: make("voiceSaberExcalibur", 0.95),
        voiceAcheronUltimate: make("voiceAcheronUltimate", 0.92),
        voiceGojoHe: make("voiceGojoHe", 0.92),
        voiceGojoPurple: make("voiceGojoPurple", 0.94),
        voiceSukunaFuga: make("voiceSukunaFuga", 0.94),
        voiceArcherHound: make("voiceArcherHound", 0.94),
        voiceArcherUbw: make("voiceArcherUbw", 0.96),
        voiceCyreneField: make("voiceCyreneField", 0.94),
        voiceCyreneUltimate: make("voiceCyreneUltimate", 0.95),
        gojoCang: make("gojoCang", 0.45),
        gojoHe: make("gojoHe", 0.55),
        gojoPurple: make("gojoPurple", 0.52),
        gojoTeleport: make("gojoTeleport", 0.4),
        sukunaDismantle: make("sukunaDismantle", 0.45),
        sukunaFire: make("sukunaFire", 0.56),
        sukunaSummon: make("sukunaSummon", 0.52),
        archerHound: make("archerHound", 0.48),
        archerCaladbolg: make("archerCaladbolg", 0.62),
        archerUbw: make("archerUbw", 0.6),
        archerRhoAias: make("archerRhoAias", 0.5),
        cyreneField: make("cyreneField", 0.52),
        cyreneUltimate: make("cyreneUltimate", 0.58),
        cyreneGuard: make("cyreneGuard", 0.5),
        chant: make("chant", 0.34),
        saberCharge: make("saberCharge", 0.4),
      };
      this.voiceHowl = null;
    }

    skill(name, duration = 0.6, throttleMs = 80) {
      const howl = this.howls && this.howls[name];
      if (!howl || !this.enabled || howl.state() === "unloaded") return false;
      if (!this.throttle(`skill-${name}`, throttleMs)) return false;
      const id = howl.play();
      if (duration > 0) {
        global.setTimeout(() => {
          if (howl.playing(id)) howl.stop(id);
        }, duration * 1000);
      }
      return true;
    }

    playVoice(name) {
      const howl = this.howls && this.howls[name];
      if (!howl || !this.enabled || howl.state() === "unloaded") return false;
      // Keep a separate voice channel per clip so overlapping calls do not stop
      // a line that is still playing. The music is never ducked or stopped.
      this.voiceHowl = howl;
      howl.play();
      return true;
    }

    wasCued(ability, windowMs = 4000) {
      const at = this.cued[ability];
      return !!at && performance.now() - at < windowMs;
    }

    cueAbility(ability, caster) {
      if (!ability) return false;
      this.cued[ability] = performance.now();
      if (ability === "domain.open") {
        this.domain(caster?.charId);
        return true;
      }
      if (ability === "gojo.he") {
        this.playVoice("voiceGojoHe");
        this.skill("gojoHe", 1.2, 0);
        return true;
      }
      if (ability === "gojo.purple" || ability === "gojo.fusion") {
        this.playVoice("voiceGojoPurple");
        this.skill("gojoPurple", 2.2, 0);
        return true;
      }
      if (ability === "sukuna.dismantle") {
        this.skill("sukunaDismantle", 0.5, 0);
        return true;
      }
      if (ability === "sukuna.fire") {
        this.playVoice("voiceSukunaFuga");
        this.skill("sukunaFire", 1.4, 0);
        return true;
      }
      if (ability === "gojo.cang") {
        this.skill("gojoCang", 0.45, 100);
        return true;
      }
      if (ability === "gojo.chargedCang") {
        this.skill("gojoCang", 0.9, 180);
        return true;
      }
      if (ability === "gojo.teleport") {
        this.skill("gojoTeleport", 0.35, 140);
        return true;
      }
      if (ability === "sukuna.summon") {
        this.skill("sukunaSummon", 2.0, 400);
        return true;
      }
      if (ability === "sukuna.chimera") {
        this.skill("sukunaSummon", 1.2, 300);
        return true;
      }
      if (ability === "sukuna.pierce") {
        this.skill("sukunaDismantle", 0.5, 150);
        return true;
      }
      if (ability === "archer.hound") {
        this.playVoice("voiceArcherHound");
        this.skill("archerHound", 0.55, 0);
        return true;
      }
      if (ability === "archer.caladbolg") {
        this.playVoice("voiceArcherHound");
        this.skill("archerCaladbolg", 1.1, 0);
        return true;
      }
      if (ability === "archer.ubw") {
        this.playVoice("voiceArcherUbw");
        this.skill("archerUbw", 2.4, 0);
        return true;
      }
      if (ability === "archer.rhoaias") {
        this.skill("archerRhoAias", 0.7, 0);
        return true;
      }
      if (ability === "cyrene.field") {
        this.playVoice("voiceCyreneField");
        this.skill("cyreneField", 0.9, 0);
        return true;
      }
      if (ability === "cyrene.ultimate") {
        this.playVoice("voiceCyreneUltimate");
        this.skill("cyreneUltimate", 2.4, 0);
        return true;
      }
      if (ability === "cyrene.guard") {
        this.skill("cyreneGuard", 0.6, 0);
        return true;
      }
      return false;
    }

    playHowl(name, delay = 0) {
      const howl = this.howls && this.howls[name];
      if (!howl || !this.enabled || howl.state() === "unloaded") return false;
      const play = () => {
        if (this.enabled) howl.play();
      };
      if (delay > 0) global.setTimeout(play, delay * 1000);
      else play();
      return true;
    }

    setEnabled(enabled) {
      this.enabled = !!enabled;
      if (this.master) {
        this.master.gain.setTargetAtTime(this.enabled ? 0.15 : 0.0001, this.ctx.currentTime, 0.03);
      }
      if (global.Howler) global.Howler.volume(this.enabled ? 1 : 0);
      if (this.enabled) this.unlock();
    }

    throttle(type, ms) {
      const now = performance.now();
      if (this.last[type] && now - this.last[type] < ms) return false;
      this.last[type] = now;
      return true;
    }

    getNoise() {
      if (this.noise) return this.noise;
      const length = Math.floor(this.ctx.sampleRate * 1.1);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noise = buffer;
      return buffer;
    }

    noiseBurst({ duration = 0.15, volume = 0.08, type = "highpass", frequency = 1600, q = 0.8, when = 0 }) {
      if (!this.ctx || !this.master || !this.enabled) return;
      const start = this.ctx.currentTime + when;
      const source = this.ctx.createBufferSource();
      source.buffer = this.getNoise();
      const filter = this.ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.setValueAtTime(frequency, start);
      filter.Q.value = q;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      source.start(start);
      source.stop(start + duration + 0.03);
    }

    tone({ from = 180, to = 48, duration = 0.18, volume = 0.06, type = "sine", when = 0 }) {
      if (!this.ctx || !this.master || !this.enabled) return;
      const start = this.ctx.currentTime + when;
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, from), start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + duration);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(start);
      osc.stop(start + duration + 0.03);
    }

    hit(kind = "melee", intensity = 1) {
      if (!this.enabled) return;
      if (!this.throttle(`hit-${kind}`, kind === "domain" ? 220 : 55)) return;
      if (kind === "blackFlash" && this.playHowl("blackFlash")) return;
      const howlName = kind === "technique" ? "slash" : kind === "ultimate" ? "ultimate" : "hit";
      if (this.playHowl(howlName)) return;
      if (!this.ctx || this.ctx.state !== "running") return;
      const power = Math.min(1, Math.max(0.25, intensity));
      if (kind === "domain") {
        this.tone({ from: 58, to: 34, duration: 0.45, volume: 0.035 * power, type: "sine" });
        this.noiseBurst({ duration: 0.24, volume: 0.025 * power, type: "lowpass", frequency: 280 });
        return;
      }
      if (kind === "ultimate") {
        this.tone({ from: 130, to: 32, duration: 0.5, volume: 0.09 * power, type: "triangle" });
        this.noiseBurst({ duration: 0.3, volume: 0.055 * power, type: "lowpass", frequency: 520 });
        return;
      }
      if (kind === "technique") {
        this.tone({ from: 260, to: 90, duration: 0.16, volume: 0.035 * power, type: "sawtooth" });
        this.noiseBurst({ duration: 0.12, volume: 0.035 * power, frequency: 2200 });
        return;
      }
      this.tone({ from: 170, to: 58, duration: 0.11, volume: 0.045 * power, type: "sine" });
      this.noiseBurst({ duration: 0.08, volume: 0.03 * power, frequency: 1800 });
    }

    slash() {
      if (!this.enabled) return;
      if (!this.throttle("slash", 70)) return;
      if (this.playHowl("slash")) return;
      if (!this.ctx || this.ctx.state !== "running") return;
      this.noiseBurst({ duration: 0.18, volume: 0.026, type: "bandpass", frequency: 2600, q: 0.7 });
      this.tone({ from: 520, to: 190, duration: 0.12, volume: 0.012, type: "triangle" });
    }

    beam() {
      if (!this.enabled) return;
      if (!this.throttle("beam", 400)) return;
      if (this.playHowl("beam")) {
        this.playHowl("magicBeam", 0.12);
        this.playHowl("impact", 2.8);
        return;
      }
      if (!this.ctx || this.ctx.state !== "running") return;
      this.tone({ from: 72, to: 280, duration: 0.48, volume: 0.06, type: "sawtooth" });
      this.tone({ from: 280, to: 42, duration: 0.75, volume: 0.07, type: "triangle", when: 0.12 });
      this.noiseBurst({ duration: 0.72, volume: 0.035, type: "lowpass", frequency: 900, when: 0.05 });
    }

    ultimate() {
      if (!this.enabled) return;
      if (!this.throttle("ultimate", 700)) return;
      this.playVoice("voiceAcheronUltimate");
      if (this.playHowl("darkSweep")) {
        this.playHowl("ultimate", 0.08);
        this.playHowl("impact", 2.9);
        return;
      }
      if (!this.ctx || this.ctx.state !== "running") return;
      this.tone({ from: 48, to: 28, duration: 0.9, volume: 0.07, type: "sine" });
      this.tone({ from: 180, to: 55, duration: 0.5, volume: 0.04, type: "triangle" });
      this.noiseBurst({ duration: 0.55, volume: 0.04, type: "lowpass", frequency: 400 });
    }

    domain(charId = "blaze") {
      if (!this.enabled) return;
      if (!this.throttle("domain", 900)) return;
      const domainVoice =
        charId === "frost"
          ? "voiceGojoDomain"
          : charId === "archer"
            ? "voiceArcherUbw"
            : "voiceSukunaDomain";
      this.playVoice(domainVoice);
      if (charId === "frost" || charId === "archer") {
        if (this.playHowl("beam")) {
          this.playHowl("domain", 0.28);
          this.playHowl("impact", 3.15);
          return;
        }
      } else if (this.playHowl("domainRiser")) {
        this.playHowl("domain", 0.45);
        this.playHowl("impact", 5.0);
        return;
      }
      if (!this.ctx || this.ctx.state !== "running") return;
      this.tone({ from: 44, to: 30, duration: 1.1, volume: 0.06, type: "sine" });
      this.tone({ from: 88, to: 60, duration: 0.9, volume: 0.03, type: "triangle", when: 0.06 });
      this.noiseBurst({ duration: 0.65, volume: 0.02, type: "lowpass", frequency: 240 });
    }
  }

  global.BallArenaSFX = BallArenaSFX;
})(window);
