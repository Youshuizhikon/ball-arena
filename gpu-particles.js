/* WebGL2 GPU particle layer. Particles are simulated in the vertex shader,
   so the CPU only appends spawn data. One draw call for the whole layer. */
(function (global) {
  "use strict";

  const VERT = `#version 300 es
  layout(location = 0) in vec2 aOrigin;
  layout(location = 1) in vec2 aVelocity;
  layout(location = 2) in vec2 aAcceleration;
  layout(location = 3) in float aBirth;
  layout(location = 4) in float aLife;
  layout(location = 5) in float aSize;
  layout(location = 6) in vec3 aColor;
  layout(location = 7) in float aShape;

  uniform vec2 uCamera;
  uniform vec2 uViewport;
  uniform float uTime;
  uniform float uDpr;
  uniform float uShake;

  out vec3 vColor;
  out float vShape;
  out float vStrength;

  void main() {
    float age = uTime - aBirth;
    float life = max(aLife, 0.0001);
    if (age < 0.0 || age >= life) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      return;
    }
    float k = age / life;
    vec2 pos = aOrigin + aVelocity * age + 0.5 * aAcceleration * age * age;
    float shake = uShake * 0.22;
    pos += vec2(sin(uTime * 63.0), cos(uTime * 57.0)) * shake;
    vec2 clip = (pos - uCamera) / (uViewport * 0.5);
    gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
    gl_PointSize = max(1.0, aSize * uDpr * (1.0 - k * 0.56));
    vColor = aColor;
    vShape = aShape;
    vStrength = (1.0 - k) * (1.0 - smoothstep(0.72, 1.0, k));
  }`;

  const FRAG = `#version 300 es
  precision highp float;
  in vec3 vColor;
  in float vShape;
  in float vStrength;
  out vec4 outColor;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float alpha = 0.0;
    if (vShape < 0.5) {
      alpha = smoothstep(0.5, 0.02, d);
    } else if (vShape < 1.5) {
      float petal = abs(uv.x) * 1.75 + abs(uv.y);
      alpha = smoothstep(0.62, 0.03, petal);
    } else if (vShape < 2.5) {
      alpha = smoothstep(0.48, 0.35, d) * smoothstep(0.18, 0.31, d);
    } else {
      float star = max(0.0, 1.0 - abs(uv.x) * 9.0) + max(0.0, 1.0 - abs(uv.y) * 9.0);
      alpha = clamp(star, 0.0, 1.0) * smoothstep(0.5, 0.08, d);
    }
    float a = alpha * vStrength;
    if (a < 0.003) discard;
    outColor = vec4(vColor * a * 0.62, a);
  }`;

  const STRIDE = 13;
  const SHAPE = { spark: 0, petal: 1, ring: 2, star: 3 };

  function parseColor(value) {
    if (Array.isArray(value)) return value;
    const text = String(value || "#ffffff").trim();
    if (text.startsWith("#")) {
      const hex = text.slice(1);
      const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
      const number = parseInt(full, 16);
      return [((number >> 16) & 255) / 255, ((number >> 8) & 255) / 255, (number & 255) / 255];
    }
    const match = text.match(/rgba?\(([^)]+)\)/i);
    if (match) {
      const parts = match[1].split(",").map((part) => Number(part.trim()));
      return [(parts[0] || 255) / 255, (parts[1] || 255) / 255, (parts[2] || 255) / 255];
    }
    return [1, 1, 1];
  }

  class BallArenaGPUParticles {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = null;
      this.ok = false;
      this.enabled = false;
      this.max = 4200;
      this.cursor = 0;
      this.dirty = true;
      this.time = 0;
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.data = new Float32Array(this.max * STRIDE);
      for (let i = 0; i < this.max; i += 1) {
        this.data[i * STRIDE + 3] = -1000;
      }
    }

    init() {
      if (!this.canvas) return false;
      const gl = this.canvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        powerPreference: "high-performance",
      });
      if (!gl) {
        this.canvas.hidden = true;
        return false;
      }
      this.gl = gl;
      this.canvas.hidden = true;
      this.canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        this.ok = false;
        this.enabled = false;
        this.canvas.hidden = true;
      });
      try {
        this.program = this.createProgram(VERT, FRAG);
        this.buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        const attribute = (index, size, offset) => {
          gl.enableVertexAttribArray(index);
          gl.vertexAttribPointer(index, size, gl.FLOAT, false, STRIDE * 4, offset * 4);
        };
        attribute(0, 2, 0);
        attribute(1, 2, 2);
        attribute(2, 2, 4);
        attribute(3, 1, 6);
        attribute(4, 1, 7);
        attribute(5, 1, 8);
        attribute(6, 3, 9);
        attribute(7, 1, 12);
        this.vao = vao;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.disable(gl.DEPTH_TEST);
        this.ok = true;
        this.enabled = true;
        return true;
      } catch (error) {
        this.ok = false;
        this.enabled = false;
        this.canvas.hidden = true;
        return false;
      }
    }

    createProgram(vertexSource, fragmentSource) {
      const gl = this.gl;
      const compile = (type, source) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          throw new Error(gl.getShaderInfoLog(shader) || "gpu particle shader compile failed");
        }
        return shader;
      };
      const vertex = compile(gl.VERTEX_SHADER, vertexSource);
      const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
      const program = gl.createProgram();
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || "gpu particle program link failed");
      }
      const uniforms = {};
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i += 1) {
        const info = gl.getActiveUniform(program, i);
        if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
      }
      return { program, uniforms };
    }

    spawn(x, y, options = {}) {
      if (!this.ok) return;
      const index = this.cursor % this.max;
      this.cursor = (this.cursor + 1) % this.max;
      const offset = index * STRIDE;
      const data = this.data;
      data[offset] = x;
      data[offset + 1] = y;
      data[offset + 2] = options.vx || 0;
      data[offset + 3] = options.vy || 0;
      data[offset + 4] = options.ax || 0;
      data[offset + 5] = options.ay || 0;
      data[offset + 6] = options.birth ?? this.time;
      data[offset + 7] = options.life || 0.6;
      data[offset + 8] = options.size || 3;
      const color = parseColor(options.color);
      data[offset + 9] = color[0];
      data[offset + 10] = color[1];
      data[offset + 11] = color[2];
      data[offset + 12] = SHAPE[options.shape] ?? 0;
      this.dirty = true;
    }

    burst(x, y, colors, count = 12, speed = 120, options = {}) {
      if (!this.ok || !this.enabled) return;
      const palette = (Array.isArray(colors) ? colors : [colors]).filter(Boolean);
      const total = Math.max(1, Math.min(80, Math.round(count)));
      for (let i = 0; i < total; i += 1) {
        const angle = options.angle == null ? randAngle() : options.angle + randRange(-options.spread || 0, options.spread || 0);
        const velocity = speed * randRange(0.22, 1);
        const shape = options.shape || (i % 5 === 0 ? "star" : i % 3 === 0 ? "spark" : "petal");
        this.spawn(
          x + randRange(-1, 1) * (options.radius || 3),
          y + randRange(-1, 1) * (options.radius || 3),
          {
            vx: Math.cos(angle) * velocity,
            vy: Math.sin(angle) * velocity + (options.lift || 0),
            ax: 0,
            ay: options.gravity || 0,
            birth: this.time,
            life: randRange(0.22, 0.72) * (options.life || 1),
            size: randRange(1.8, 5.4) * (options.size || 1),
            color: palette[i % palette.length],
            shape,
          },
        );
      }
    }

    beam(x, y, angle, length, colors, count = 70) {
      if (!this.ok || !this.enabled) return;
      const palette = colors.filter(Boolean);
      for (let i = 0; i < count; i += 1) {
        const t = (i / count) * length + randRange(-16, 16);
        const spread = randRange(-1, 1) * 7;
        const px = x + Math.cos(angle) * t - Math.sin(angle) * spread;
        const py = y + Math.sin(angle) * t + Math.cos(angle) * spread;
        const side = randRange(-1, 1);
        this.spawn(px, py, {
          vx: Math.cos(angle) * randRange(50, 210) - Math.sin(angle) * side * 65,
          vy: Math.sin(angle) * randRange(50, 210) + Math.cos(angle) * side * 65,
          birth: this.time,
          life: randRange(0.18, 0.55),
          size: randRange(2, 6),
          color: palette[i % palette.length],
          shape: i % 3 === 0 ? "star" : "spark",
        });
      }
    }

    petals(x, y, count = 24) {
      if (!this.ok || !this.enabled) return;
      const colors = ["#fff1fb", "#ff3f62", "#c77bff"];
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2 + randRange(-0.2, 0.2);
        const radius = randRange(14, 60);
        this.spawn(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, {
          vx: Math.cos(angle) * randRange(16, 55),
          vy: Math.sin(angle) * randRange(16, 55) - randRange(4, 22),
          ay: 8,
          birth: this.time,
          life: randRange(0.9, 1.8),
          size: randRange(4, 10),
          color: colors[i % 3],
          shape: "petal",
        });
      }
    }

    resize(view) {
      const gl = this.gl;
      const dpr = Math.min(2, global.devicePixelRatio || 1);
      const width = Math.max(1, Math.round(view.w * dpr));
      const height = Math.max(1, Math.round(view.h * dpr));
      if (width === this.width && height === this.height) return;
      this.width = width;
      this.height = height;
      this.dpr = dpr;
      this.canvas.width = width;
      this.canvas.height = height;
      gl.viewport(0, 0, width, height);
    }

    render({ time = 0, camera, view, shake = 0 }) {
      if (!this.ok || !this.enabled) {
        if (this.canvas) this.canvas.hidden = true;
        return;
      }
      this.time = time;
      this.resize(view);
      const gl = this.gl;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (this.dirty) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data);
        this.dirty = false;
      }
      gl.useProgram(this.program.program);
      gl.uniform2f(this.program.uniforms.uCamera, camera.x, camera.y);
      gl.uniform2f(this.program.uniforms.uViewport, view.w, view.h);
      gl.uniform1f(this.program.uniforms.uTime, time);
      gl.uniform1f(this.program.uniforms.uDpr, this.dpr);
      gl.uniform1f(this.program.uniforms.uShake, shake);
      gl.bindVertexArray(this.vao);
      gl.drawArrays(gl.POINTS, 0, this.max);
      this.canvas.hidden = false;
    }

    setEnabled(enabled) {
      this.enabled = !!enabled && this.ok;
      if (this.canvas) this.canvas.hidden = !this.enabled;
    }
  }

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function randAngle() {
    return Math.random() * Math.PI * 2;
  }

  global.BallArenaGPUParticles = BallArenaGPUParticles;
})(window);
