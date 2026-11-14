/* Core primitives shared by the simulation, renderer and UI.
   Loaded before the gameplay engine and effect modules. */
(function (global) {
  "use strict";

  class EventBus {
    constructor() {
      this.listeners = new Map();
      this.history = [];
      this.historyLimit = 240;
    }

    on(type, listener) {
      if (typeof listener !== "function") return () => {};
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(listener);
      return () => this.off(type, listener);
    }

    once(type, listener) {
      const off = this.on(type, (payload) => {
        off();
        listener(payload);
      });
      return off;
    }

    off(type, listener) {
      const set = this.listeners.get(type);
      if (!set) return;
      set.delete(listener);
      if (!set.size) this.listeners.delete(type);
    }

    emit(type, payload = {}) {
      this.history.push({ type, time: performance.now() });
      if (this.history.length > this.historyLimit) this.history.shift();
      const set = this.listeners.get(type);
      if (!set) return;
      for (const listener of [...set]) {
        try {
          listener(payload);
        } catch (error) {
          // A broken visual/audio listener must never stop the simulation.
          if (global.console && console.warn) console.warn(`[events] ${type}`, error);
        }
      }
    }
  }

  class RNG {
    constructor(seed = 0x9e3779b9) {
      this.seed = seed >>> 0;
      this.state = this.seed || 0x9e3779b9;
    }

    reseed(seed) {
      this.seed = seed >>> 0;
      this.state = this.seed || 0x9e3779b9;
    }

    next() {
      let t = (this.state += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    range(min, max) {
      return min + this.next() * (max - min);
    }

    int(min, max) {
      return Math.floor(this.range(min, max + 1));
    }

    pick(list) {
      if (!list || !list.length) return undefined;
      return list[Math.floor(this.next() * list.length)];
    }

    chance(probability) {
      return this.next() < probability;
    }
  }

  class Settings {
    constructor(prefix = "ballArena") {
      this.prefix = prefix;
    }

    key(name) {
      return `${this.prefix}:${name}`;
    }

    get(name, fallback = null) {
      try {
        const raw = localStorage.getItem(this.key(name));
        if (raw == null) return fallback;
        return JSON.parse(raw);
      } catch (_) {
        return fallback;
      }
    }

    set(name, value) {
      try {
        localStorage.setItem(this.key(name), JSON.stringify(value));
      } catch (_) {
        // file:// / private mode may refuse storage; runtime state still works.
      }
      return value;
    }

    remove(name) {
      try {
        localStorage.removeItem(this.key(name));
      } catch (_) {
        // Ignore storage restrictions.
      }
    }
  }

  function resolveSeed() {
    try {
      const fromUrl = new URLSearchParams(global.location?.search || "").get("seed");
      if (fromUrl && /^\d+$/.test(fromUrl)) return Number(fromUrl) >>> 0;
    } catch (_) {
      // Ignore malformed URL.
    }
    try {
      const bytes = new Uint32Array(1);
      global.crypto.getRandomValues(bytes);
      return bytes[0] >>> 0;
    } catch (_) {
      return (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0;
    }
  }

  const bus = new EventBus();
  const rng = new RNG(resolveSeed());
  const settings = new Settings();

  global.BallArenaCore = {
    EventBus,
    RNG,
    bus,
    rng,
    settings,
    seed: rng.seed,
  };
})(window);
