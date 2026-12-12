/* Ball Arena input layer.
   Owns semantic action bindings, gamepad polling and the input buffer.
   Keyboard events are still routed by game.js, which asks this module to
   translate a physical code into a semantic action. */
(function (global) {
  "use strict";

  const DEFAULT_BINDINGS = {
    attack: "KeyJ",
    skill: "KeyF",
    tactical: "KeyK",
    ultimate: "KeyL",
    domain: "KeyU",
    dodge: "ShiftLeft",
    guard: "KeyQ",
    lockOn: "Tab",
    teleport: "KeyH",
    combo: "KeyG",
    reset: "KeyR",
  };

  const MOVEMENT_BY_CODE = {
    KeyW: "up",
    ArrowUp: "up",
    KeyS: "down",
    ArrowDown: "down",
    KeyA: "left",
    ArrowLeft: "left",
    KeyD: "right",
    ArrowRight: "right",
  };

  // Standard gamepad layout (Xbox-style mapping).
  const GAMEPAD_BUTTONS = {
    0: "attack",
    1: "skill",
    2: "tactical",
    3: "ultimate",
    4: "guard",
    5: "dodge",
    6: "domain",
    7: "lockOn",
    8: "teleport",
  };

  const DEADZONE = 0.18;
  const BUFFER_MS = 150;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function applyDeadzone(x, y, deadzone) {
    const magnitude = Math.hypot(x, y);
    if (magnitude < deadzone) return { x: 0, y: 0, magnitude: 0 };
    const scaled = (magnitude - deadzone) / (1 - deadzone);
    return {
      x: (x / magnitude) * scaled,
      y: (y / magnitude) * scaled,
      magnitude: Math.min(1, scaled),
    };
  }

  class BallArenaInput {
    constructor(options = {}) {
      this.storageKey = options.storageKey || "ballArenaBindings";
      this.onAction = typeof options.onAction === "function" ? options.onAction : null;
      this.isBlocked = typeof options.isBlocked === "function" ? options.isBlocked : () => false;
      this.bindings = { ...DEFAULT_BINDINGS };
      this.buffers = new Map();
      this.padState = new Map();
      this.padConnected = false;
      this.lastAxis = { x: 0, y: 0 };
      this.lastAim = null;
      this.captureAction = null;
      this.listeners = [];
      this.load();
    }

    /* ---------------- bindings ---------------- */

    load() {
      try {
        const raw = global.localStorage?.getItem(this.storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return;
        for (const action of Object.keys(DEFAULT_BINDINGS)) {
          if (typeof parsed[action] === "string" && parsed[action]) {
            this.bindings[action] = parsed[action];
          }
        }
      } catch (error) {
        /* corrupt storage should never break input */
      }
    }

    save() {
      try {
        global.localStorage?.setItem(this.storageKey, JSON.stringify(this.bindings));
      } catch (error) {
        /* ignore quota / private-mode failures */
      }
    }

    getBindings() {
      return { ...this.bindings };
    }

    setBinding(action, code) {
      if (!(action in DEFAULT_BINDINGS) || !code) return false;
      // Drop the code from any other action so two actions never share a key.
      for (const other of Object.keys(this.bindings)) {
        if (other !== action && this.bindings[other] === code) {
          this.bindings[other] = "";
        }
      }
      this.bindings[action] = code;
      this.save();
      return true;
    }

    resetBindings() {
      this.bindings = { ...DEFAULT_BINDINGS };
      this.save();
    }

    actionForCode(code) {
      if (!code) return null;
      for (const action of Object.keys(this.bindings)) {
        if (this.bindings[action] === code) return action;
      }
      return null;
    }

    movementForCode(code) {
      return MOVEMENT_BY_CODE[code] || null;
    }

    labelForCode(code) {
      if (!code) return "未绑定";
      return String(code)
        .replace(/^Key/, "")
        .replace(/^Digit/, "")
        .replace(/^Arrow/, "方向 ")
        .replace("Left", " 左")
        .replace("Right", " 右")
        .replace("Shift", "Shift")
        .replace("Space", "空格")
        .replace("Tab", "Tab");
    }

    /* ---------------- input buffer ---------------- */

    buffer(action, ttl = BUFFER_MS) {
      if (!action) return;
      this.buffers.set(action, performance.now() + ttl);
    }

    peekBuffer(action) {
      const expiry = this.buffers.get(action);
      if (!expiry) return false;
      if (performance.now() > expiry) {
        this.buffers.delete(action);
        return false;
      }
      return true;
    }

    consumeBuffer(action) {
      if (!this.peekBuffer(action)) return false;
      this.buffers.delete(action);
      return true;
    }

    clearBuffers() {
      this.buffers.clear();
    }

    /* ---------------- gamepad ---------------- */

    update() {
      const pads = global.navigator?.getGamepads ? global.navigator.getGamepads() : [];
      let pad = null;
      for (const candidate of pads) {
        if (candidate && candidate.connected) {
          pad = candidate;
          break;
        }
      }
      if (!pad) {
        if (this.padConnected) {
          this.padConnected = false;
          this.lastAxis = { x: 0, y: 0 };
          this.lastAim = null;
        }
        return;
      }
      this.padConnected = true;

      const stick = applyDeadzone(pad.axes[0] || 0, pad.axes[1] || 0, DEADZONE);
      this.lastAxis = { x: stick.x, y: stick.y };

      const aimStick = applyDeadzone(pad.axes[2] || 0, pad.axes[3] || 0, DEADZONE);
      this.lastAim = aimStick.magnitude > 0 ? { x: aimStick.x, y: aimStick.y } : null;

      for (const index of Object.keys(GAMEPAD_BUTTONS)) {
        const action = GAMEPAD_BUTTONS[index];
        const pressed = !!pad.buttons[Number(index)]?.pressed;
        const wasPressed = this.padState.get(action) || false;
        if (pressed && !wasPressed) {
          this.buffer(action);
          if (this.onAction && !this.isBlocked()) this.onAction(action, { source: "gamepad" });
        }
        this.padState.set(action, pressed);
      }
    }

    axis() {
      return this.lastAxis;
    }

    aim() {
      return this.lastAim;
    }

    hasGamepad() {
      return this.padConnected;
    }

    /* ---------------- key capture for rebinding ---------------- */

    beginCapture(action) {
      this.captureAction = action;
    }

    cancelCapture() {
      this.captureAction = null;
    }

    // Returns true when the event was consumed by the rebinding capture.
    handleCaptureEvent(event) {
      if (!this.captureAction) return false;
      event.preventDefault();
      const action = this.captureAction;
      this.captureAction = null;
      if (event.code !== "Escape") this.setBinding(action, event.code);
      for (const listener of this.listeners) listener();
      return true;
    }

    onChange(listener) {
      if (typeof listener === "function") this.listeners.push(listener);
    }

    /* ---------------- movement merge ---------------- */

    // Combine keyboard flags with the gamepad stick into a single direction.
    direction(keyboard) {
      let x = 0;
      let y = 0;
      if (keyboard) {
        if (keyboard.up) y -= 1;
        if (keyboard.down) y += 1;
        if (keyboard.left) x -= 1;
        if (keyboard.right) x += 1;
      }
      const stick = this.lastAxis;
      if (Math.hypot(stick.x, stick.y) > 0.01) {
        x += stick.x;
        y += stick.y;
      }
      const magnitude = Math.hypot(x, y);
      if (magnitude < 0.001) return { x: 0, y: 0, magnitude: 0 };
      if (magnitude > 1) {
        x /= magnitude;
        y /= magnitude;
      }
      return { x, y, magnitude: Math.min(1, magnitude) };
    }
  }

  BallArenaInput.DEFAULT_BINDINGS = DEFAULT_BINDINGS;
  BallArenaInput.clamp = clamp;
  global.BallArenaInput = BallArenaInput;
})(window);
