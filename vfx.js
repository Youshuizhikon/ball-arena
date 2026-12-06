/* Lightweight WebGL2 post-processing layer for Ball Arena.
   Keeps the Canvas 2D game renderer intact, then adds bloom, chromatic
   aberration, impact warp and grain on a transparent overlay canvas. */
(function (global) {
  "use strict";

  const QUAD = new Float32Array([
    -1, -1, 0, 0,
    1, -1, 1, 0,
    -1, 1, 0, 1,
    -1, 1, 0, 1,
    1, -1, 1, 0,
    1, 1, 1, 1,
  ]);

  const VERT = `#version 300 es
  layout(location = 0) in vec2 aPos;
  layout(location = 1) in vec2 aUv;
  out vec2 vUv;
  void main() {
    vUv = aUv;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }`;

  const BRIGHT_FRAG = `#version 300 es
  precision highp float;
  uniform sampler2D uScene;
  uniform float uThreshold;
  in vec2 vUv;
  out vec4 outColor;
  void main() {
    vec3 c = texture(uScene, vUv).rgb;
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float amount = smoothstep(uThreshold, uThreshold + 0.22, luma);
    outColor = vec4(c * amount, 1.0);
  }`;

  const BLUR_FRAG = `#version 300 es
  precision highp float;
  uniform sampler2D uTexture;
  uniform vec2 uDirection;
  uniform vec2 uTexel;
  in vec2 vUv;
  out vec4 outColor;
  void main() {
    vec2 stepUv = uDirection * uTexel;
    vec3 sum = texture(uTexture, vUv).rgb * 0.227027;
    sum += texture(uTexture, vUv + stepUv * 1.384615).rgb * 0.316216;
    sum += texture(uTexture, vUv - stepUv * 1.384615).rgb * 0.316216;
    sum += texture(uTexture, vUv + stepUv * 3.230769).rgb * 0.070270;
    sum += texture(uTexture, vUv - stepUv * 3.230769).rgb * 0.070270;
    outColor = vec4(sum, 1.0);
  }`;

  const COMPOSITE_FRAG = `#version 300 es
  precision highp float;
  uniform sampler2D uScene;
  uniform sampler2D uBloom;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uImpact;
  uniform float uBloomStrength;
  uniform float uRadialBlur;
  uniform float uRays;
  uniform float uStreak;
  uniform float uSpeedLines;
  uniform float uDesat;
  in vec2 vUv;
  out vec4 outColor;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  // Scene sample with chromatic separation and optional radial motion blur.
  vec3 sampleScene(vec2 uv, vec2 center, float blur, float aberration) {
    if (blur < 0.001) {
      vec3 c;
      c.r = texture(uScene, uv + center * aberration).r;
      c.g = texture(uScene, uv).g;
      c.b = texture(uScene, uv - center * aberration).b;
      return c;
    }
    vec3 sum = vec3(0.0);
    float total = 0.0;
    for (int i = 0; i < 8; i++) {
      float f = float(i) / 7.0;
      float w = 1.0 - f * 0.7;
      vec2 o = uv - center * f * blur * 0.17;
      vec3 c;
      c.r = texture(uScene, o + center * aberration).r;
      c.g = texture(uScene, o).g;
      c.b = texture(uScene, o - center * aberration).b;
      sum += c * w;
      total += w;
    }
    return sum / total;
  }

  void main() {
    vec2 uv = vUv;
    vec2 center = uv - 0.5;
    float radial = length(center);
    float impact = clamp(uImpact, 0.0, 1.0);
    float blur = clamp(uRadialBlur, 0.0, 1.0);

    // A short radial shockwave, used only when a heavy hit lands.
    uv += center * sin(radial * 18.0 - uTime * 9.0) * 0.0022 * impact;

    // Chromatic separation grows with blur and impact.
    float aberration = 0.00055 + impact * 0.0028 + blur * 0.0042;
    vec3 scene = sampleScene(uv, center, blur, aberration);

    vec3 bloom = texture(uBloom, uv).rgb;

    // God rays: light shafts pulled inward from the bright bloom field.
    float rays = clamp(uRays, 0.0, 1.0);
    if (rays > 0.001) {
      vec3 acc = vec3(0.0);
      float total = 0.0;
      for (int i = 1; i <= 10; i++) {
        float f = float(i) / 10.0;
        float w = 1.0 - f * 0.8;
        acc += texture(uBloom, uv - center * f * 0.5).rgb * w;
        total += w;
      }
      bloom += acc / total * rays * 1.6;
    }

    // Anamorphic streak: the bloom field smeared horizontally.
    float streak = clamp(uStreak, 0.0, 1.0);
    if (streak > 0.001) {
      vec3 acc = vec3(0.0);
      for (int i = 1; i <= 6; i++) {
        float f = float(i) / 6.0;
        acc += texture(uBloom, uv + vec2(f * 0.07, 0.0)).rgb * (1.0 - f);
      }
      bloom += acc * streak * 0.9;
    }

    vec3 color = scene + bloom * uBloomStrength;

    // Gentle color separation and contrast so the bloom does not wash out.
    color = pow(max(color, vec3(0.0)), vec3(0.96));
    color = (color - 0.5) * 1.055 + 0.5;

    // Anime speed lines racing out of the focus point.
    float speed = clamp(uSpeedLines, 0.0, 1.0);
    if (speed > 0.001) {
      float aspect = uResolution.x / max(1.0, uResolution.y);
      float a = atan(center.y, center.x);
      float band = hash(vec2(floor(a * 54.0 * aspect), floor(uTime * 14.0)));
      float mask = smoothstep(0.88, 1.0, band) * smoothstep(0.28, 0.72, radial);
      color += vec3(mask * speed * 0.2);
    }

    float vig = 1.0 - smoothstep(0.34, 0.84, radial);
    color *= mix(1.0, vig, 0.2);

    float grain = hash(floor(gl_FragCoord.xy * 0.75) + floor(uTime * 24.0)) - 0.5;
    color += grain * (0.012 + impact * 0.008);

    // Impact frame: the picture drains of colour for a single hard beat.
    float desat = clamp(uDesat, 0.0, 1.0);
    if (desat > 0.001) {
      float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
      color = mix(color, vec3(luma), desat * 0.55);
      color += vec3(desat * 0.05);
    }

    outColor = vec4(max(color, vec3(0.0)), 1.0);
  }`;

  class BallArenaPostFX {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = null;
      this.ok = false;
      this.enabled = false;
      this.source = null;
      this.width = 0;
      this.height = 0;
      this.targets = null;
      this.sceneTexture = null;
      this.programs = null;
      this.quad = null;
      this.maxWidth = 2200;
    }

    init(source) {
      if (!this.canvas || !source) return false;
      const gl = this.canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: "high-performance",
      });
      if (!gl) {
        this.canvas.hidden = true;
        return false;
      }
      this.gl = gl;
      this.source = source;
      this.canvas.hidden = true;
      this.canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        this.ok = false;
        this.enabled = false;
        this.canvas.hidden = true;
      });
      try {
        this.programs = {
          bright: this.createProgram(VERT, BRIGHT_FRAG),
          blur: this.createProgram(VERT, BLUR_FRAG),
          composite: this.createProgram(VERT, COMPOSITE_FRAG),
        };
        this.buildQuad();
        this.sceneTexture = this.createTexture();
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

    buildQuad() {
      const gl = this.gl;
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.STATIC_DRAW);
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
      this.quad = { buffer, vao };
    }

    createTexture() {
      const gl = this.gl;
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return texture;
    }

    createTarget(width, height) {
      const gl = this.gl;
      const texture = this.createTexture();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const framebuffer = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { texture, framebuffer, width, height };
    }

    createProgram(vertexSource, fragmentSource) {
      const gl = this.gl;
      const compile = (type, source) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          throw new Error(gl.getShaderInfoLog(shader) || "postfx shader compile failed");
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
        throw new Error(gl.getProgramInfoLog(program) || "postfx program link failed");
      }
      const uniforms = {};
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i += 1) {
        const info = gl.getActiveUniform(program, i);
        if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
      }
      return { program, uniforms };
    }

    resize(source) {
      const gl = this.gl;
      const sourceWidth = Math.max(1, source.width);
      const sourceHeight = Math.max(1, source.height);
      const scale = Math.min(1, this.maxWidth / sourceWidth);
      const width = Math.max(1, Math.round(sourceWidth * scale));
      const height = Math.max(1, Math.round(sourceHeight * scale));
      if (width === this.width && height === this.height && this.targets) return;
      this.width = width;
      this.height = height;
      this.canvas.width = width;
      this.canvas.height = height;
      const halfWidth = Math.max(1, Math.round(width * 0.5));
      const halfHeight = Math.max(1, Math.round(height * 0.5));
      if (this.targets) {
        for (const target of Object.values(this.targets)) {
          gl.deleteTexture(target.texture);
          gl.deleteFramebuffer(target.framebuffer);
        }
      }
      this.targets = {
        bright: this.createTarget(halfWidth, halfHeight),
        blurA: this.createTarget(halfWidth, halfHeight),
        blurB: this.createTarget(halfWidth, halfHeight),
      };
    }

    uploadScene(source) {
      const gl = this.gl;
      const sourceWidth = Math.max(1, source.width);
      const sourceHeight = Math.max(1, source.height);
      gl.bindTexture(gl.TEXTURE_2D, this.sceneTexture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      if (sourceWidth !== this.sceneWidth || sourceHeight !== this.sceneHeight) {
        this.sceneWidth = sourceWidth;
        this.sceneHeight = sourceHeight;
      }
    }

    bindTarget(target) {
      const gl = this.gl;
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.framebuffer : null);
      gl.viewport(0, 0, target ? target.width : this.width, target ? target.height : this.height);
    }

    draw() {
      const gl = this.gl;
      gl.bindVertexArray(this.quad.vao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    render(source, options = {}) {
      if (!this.ok || !this.enabled) {
        if (this.canvas) this.canvas.hidden = true;
        return;
      }
      const gl = this.gl;
      this.resize(source);
      this.uploadScene(source);
      const time = Number(options.time) || 0;
      const impact = Math.min(1, Math.max(0, Number(options.impact) || 0));
      const bloom = Math.min(1.2, Math.max(0, Number(options.bloom) || 0.62));
      const radialBlur = Math.min(1, Math.max(0, Number(options.radialBlur) || 0));
      const rays = Math.min(1, Math.max(0, Number(options.rays) || 0));
      const streak = Math.min(1, Math.max(0, Number(options.streak) || 0));
      const speedLines = Math.min(1, Math.max(0, Number(options.speedLines) || 0));
      const desat = Math.min(1, Math.max(0, Number(options.desat) || 0));
      const targets = this.targets;

      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 1);

      // Bright extraction.
      gl.useProgram(this.programs.bright.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.sceneTexture);
      gl.uniform1i(this.programs.bright.uniforms.uScene, 0);
      gl.uniform1f(this.programs.bright.uniforms.uThreshold, 0.68);
      this.bindTarget(targets.bright);
      gl.clear(gl.COLOR_BUFFER_BIT);
      this.draw();

      // Horizontal blur.
      gl.useProgram(this.programs.blur.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, targets.bright.texture);
      gl.uniform1i(this.programs.blur.uniforms.uTexture, 0);
      gl.uniform2f(this.programs.blur.uniforms.uDirection, 1, 0);
      gl.uniform2f(this.programs.blur.uniforms.uTexel, 1 / targets.blurA.width, 1 / targets.blurA.height);
      this.bindTarget(targets.blurA);
      gl.clear(gl.COLOR_BUFFER_BIT);
      this.draw();

      // Vertical blur.
      gl.bindTexture(gl.TEXTURE_2D, targets.blurA.texture);
      gl.uniform1i(this.programs.blur.uniforms.uTexture, 0);
      gl.uniform2f(this.programs.blur.uniforms.uDirection, 0, 1);
      gl.uniform2f(this.programs.blur.uniforms.uTexel, 1 / targets.blurB.width, 1 / targets.blurB.height);
      this.bindTarget(targets.blurB);
      gl.clear(gl.COLOR_BUFFER_BIT);
      this.draw();

      // Composite to the display.
      gl.useProgram(this.programs.composite.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.sceneTexture);
      gl.uniform1i(this.programs.composite.uniforms.uScene, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, targets.blurB.texture);
      gl.uniform1i(this.programs.composite.uniforms.uBloom, 1);
      gl.uniform2f(this.programs.composite.uniforms.uResolution, this.width, this.height);
      gl.uniform1f(this.programs.composite.uniforms.uTime, time);
      gl.uniform1f(this.programs.composite.uniforms.uImpact, impact);
      gl.uniform1f(this.programs.composite.uniforms.uBloomStrength, bloom);
      gl.uniform1f(this.programs.composite.uniforms.uRadialBlur, radialBlur);
      gl.uniform1f(this.programs.composite.uniforms.uRays, rays);
      gl.uniform1f(this.programs.composite.uniforms.uStreak, streak);
      gl.uniform1f(this.programs.composite.uniforms.uSpeedLines, speedLines);
      gl.uniform1f(this.programs.composite.uniforms.uDesat, desat);
      this.bindTarget(null);
      gl.clear(gl.COLOR_BUFFER_BIT);
      this.draw();

      this.canvas.hidden = false;
    }

    setEnabled(enabled) {
      this.enabled = !!enabled && this.ok;
      if (this.canvas) this.canvas.hidden = !this.enabled;
    }
  }

  global.BallArenaPostFX = BallArenaPostFX;
})(window);
