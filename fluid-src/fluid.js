/* ============================================================
   墨的流体 —— 一块固定在页面最底层的 WebGL 画布。
   Navier–Stokes 的“稳定流体”解法：平流 → 涡度约束 → 压力投影，
   速度场和染料场各用一对半精度浮点纹理交替读写。
   算法思路来自 PavelDoGreat/WebGL-Fluid-Simulation（MIT），这里按本站需要
   重新实现：去掉全部界面与后期特效，只留求解与着色，并换成墨色的表现。
   ============================================================ */
window.createFluid = function createFluid(canvas, options) {
  "use strict";

  const config = Object.assign(
    {
      simResolution: 128,
      dyeResolution: 720,
      densityDissipation: 1.05,
      velocityDissipation: 0.28,
      pressure: 0.8,
      pressureIterations: 20,
      curl: 30,
      splatForce: 6200,
      // 深墨蓝，与页面底色一致；染料叠加在它上面。
      ink: [0.0235, 0.0314, 0.051],
      palette: [0.47, 0.5, 0.55, 0.6, 0.66, 0.72],
    },
    options || {},
  );

  const contextAttributes = {
    alpha: false,
    depth: false,
    stencil: false,
    antialias: false,
    preserveDrawingBuffer: false,
    powerPreference: "high-performance",
  };
  let gl = canvas.getContext("webgl2", contextAttributes);
  const isWebGL2 = Boolean(gl);
  if (!gl) {
    gl = canvas.getContext("webgl", contextAttributes) || canvas.getContext("experimental-webgl", contextAttributes);
  }
  if (!gl) return null;

  /* ---------- 半精度浮点纹理：能否渲染、能否线性过滤 ---------- */
  let halfFloatType = 0;
  let filterLinear = false;
  if (isWebGL2) {
    gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
    halfFloatType = gl.HALF_FLOAT;
    filterLinear = true;
  } else {
    const halfFloat = gl.getExtension("OES_texture_half_float");
    if (!halfFloat) return null;
    halfFloatType = halfFloat.HALF_FLOAT_OES;
    filterLinear = Boolean(gl.getExtension("OES_texture_half_float_linear"));
  }

  function renderable(internalFormat, format) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, halfFloatType, null);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.deleteFramebuffer(framebuffer);
    gl.deleteTexture(texture);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return complete;
  }

  let formatRGBA, formatRG, formatR;
  if (isWebGL2) {
    if (!renderable(gl.RGBA16F, gl.RGBA)) return null;
    formatRGBA = { internalFormat: gl.RGBA16F, format: gl.RGBA };
    formatRG = renderable(gl.RG16F, gl.RG) ? { internalFormat: gl.RG16F, format: gl.RG } : formatRGBA;
    formatR = renderable(gl.R16F, gl.RED) ? { internalFormat: gl.R16F, format: gl.RED } : formatRG;
  } else {
    if (!renderable(gl.RGBA, gl.RGBA)) return null;
    formatRGBA = formatRG = formatR = { internalFormat: gl.RGBA, format: gl.RGBA };
  }

  /* ---------- 着色器 ---------- */
  // 软件渲染（远程桌面、无显卡的机器）跑不动高分辨率，退到最小的网格。
  const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
  const rendererName = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : "";
  if (/swiftshader|llvmpipe|software|basic render/i.test(rendererName)) {
    config.simResolution = Math.min(config.simResolution, 64);
    config.dyeResolution = Math.min(config.dyeResolution, 256);
  }
  const baseVertex = `
    precision highp float;
    attribute vec2 aPosition;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform vec2 texelSize;
    void main () {
      vUv = aPosition * 0.5 + 0.5;
      vL = vUv - vec2(texelSize.x, 0.0);
      vR = vUv + vec2(texelSize.x, 0.0);
      vT = vUv + vec2(0.0, texelSize.y);
      vB = vUv - vec2(0.0, texelSize.y);
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `;

  const copyShader = `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    uniform sampler2D uTexture;
    void main () {
      gl_FragColor = texture2D(uTexture, vUv);
    }
  `;

  const clearShader = `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    uniform sampler2D uTexture;
    uniform float value;
    void main () {
      gl_FragColor = value * texture2D(uTexture, vUv);
    }
  `;

  const splatShader = `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    uniform sampler2D uTarget;
    uniform float aspectRatio;
    uniform vec3 color;
    uniform vec2 point;
    uniform float radius;
    void main () {
      vec2 p = vUv - point.xy;
      p.x *= aspectRatio;
      vec3 splat = exp(-dot(p, p) / radius) * color;
      vec3 base = texture2D(uTarget, vUv).xyz;
      gl_FragColor = vec4(base + splat, 1.0);
    }
  `;

  const advectionShader = `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    uniform sampler2D uVelocity;
    uniform sampler2D uSource;
    uniform vec2 texelSize;
    uniform vec2 dyeTexelSize;
    uniform float dt;
    uniform float dissipation;
    #ifdef MANUAL_FILTERING
    vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
      vec2 st = uv / tsize - 0.5;
      vec2 iuv = floor(st);
      vec2 fuv = fract(st);
      vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
      vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
      vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
      vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
      return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
    }
    #endif
    void main () {
      #ifdef MANUAL_FILTERING
        vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
        vec4 result = bilerp(uSource, coord, dyeTexelSize);
      #else
        vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
        vec4 result = texture2D(uSource, coord);
      #endif
      float decay = 1.0 + dissipation * dt;
      gl_FragColor = result / decay;
    }
  `;

  const divergenceShader = `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).x;
      float R = texture2D(uVelocity, vR).x;
      float T = texture2D(uVelocity, vT).y;
      float B = texture2D(uVelocity, vB).y;
      vec2 C = texture2D(uVelocity, vUv).xy;
      if (vL.x < 0.0) { L = -C.x; }
      if (vR.x > 1.0) { R = -C.x; }
      if (vT.y > 1.0) { T = -C.y; }
      if (vB.y < 0.0) { B = -C.y; }
      float div = 0.5 * (R - L + T - B);
      gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
    }
  `;

  const curlShader = `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).y;
      float R = texture2D(uVelocity, vR).y;
      float T = texture2D(uVelocity, vT).x;
      float B = texture2D(uVelocity, vB).x;
      float vorticity = R - L - T + B;
      gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
    }
  `;

  const vorticityShader = `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uVelocity;
    uniform sampler2D uCurl;
    uniform float curl;
    uniform float dt;
    void main () {
      float L = texture2D(uCurl, vL).x;
      float R = texture2D(uCurl, vR).x;
      float T = texture2D(uCurl, vT).x;
      float B = texture2D(uCurl, vB).x;
      float C = texture2D(uCurl, vUv).x;
      vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
      force /= length(force) + 0.0001;
      force *= curl * C;
      force.y *= -1.0;
      vec2 velocity = texture2D(uVelocity, vUv).xy;
      velocity += force * dt;
      velocity = min(max(velocity, -1000.0), 1000.0);
      gl_FragColor = vec4(velocity, 0.0, 1.0);
    }
  `;

  const pressureShader = `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uPressure;
    uniform sampler2D uDivergence;
    void main () {
      float L = texture2D(uPressure, vL).x;
      float R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x;
      float B = texture2D(uPressure, vB).x;
      float divergence = texture2D(uDivergence, vUv).x;
      float pressure = (L + R + B + T - divergence) * 0.25;
      gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
    }
  `;

  const gradientSubtractShader = `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uPressure;
    uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uPressure, vL).x;
      float R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x;
      float B = texture2D(uPressure, vB).x;
      vec2 velocity = texture2D(uVelocity, vUv).xy;
      velocity.xy -= vec2(R - L, T - B);
      gl_FragColor = vec4(velocity, 0.0, 1.0);
    }
  `;

  // 染料输出：用亮度梯度求出“水面”的法线，让每团墨看起来有体积；
  // 四角压暗，首屏的中心最亮。
  const displayShader = `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uDye;
    uniform vec3 uInk;
    void main () {
      vec3 c = texture2D(uDye, vUv).rgb;
      float l = length(texture2D(uDye, vL).rgb);
      float r = length(texture2D(uDye, vR).rgb);
      float t = length(texture2D(uDye, vT).rgb);
      float b = length(texture2D(uDye, vB).rgb);
      vec3 normal = normalize(vec3((l - r) * 3.0, (b - t) * 3.0, 0.6));
      float light = 0.55 + 0.45 * dot(normal, normalize(vec3(-0.5, 0.7, 0.9)));
      float body = smoothstep(0.0, 0.9, length(c));
      vec3 dye = c * mix(0.75, 1.25, light) + c * body * 0.25;
      float vignette = smoothstep(1.25, 0.25, distance(vUv, vec2(0.5)) * 1.15);
      gl_FragColor = vec4(uInk * mix(0.7, 1.0, vignette) + dye, 1.0);
    }
  `;

  function compile(type, source, keywords) {
    const defines = (keywords || []).map((keyword) => "#define " + keyword + "\n").join("");
    const shader = gl.createShader(type);
    gl.shaderSource(shader, defines + source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error("fluid shader: " + gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  function createProgram(vertexSource, fragmentSource, keywords) {
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource, keywords));
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error("fluid program: " + gl.getProgramInfoLog(program));
    }
    const uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(program, i).name;
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    return { program, uniforms, bind() { gl.useProgram(this.program); } };
  }

  let programs;
  try {
    programs = {
      copy: createProgram(baseVertex, copyShader),
      clear: createProgram(baseVertex, clearShader),
      splat: createProgram(baseVertex, splatShader),
      advection: createProgram(baseVertex, advectionShader, filterLinear ? null : ["MANUAL_FILTERING"]),
      divergence: createProgram(baseVertex, divergenceShader),
      curl: createProgram(baseVertex, curlShader),
      vorticity: createProgram(baseVertex, vorticityShader),
      pressure: createProgram(baseVertex, pressureShader),
      gradientSubtract: createProgram(baseVertex, gradientSubtractShader),
      display: createProgram(baseVertex, displayShader),
    };
  } catch (error) {
    return null;
  }

  /* ---------- 全屏四边形与帧缓冲 ---------- */
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  function blit(target) {
    if (target == null) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  function createFBO(width, height, spec, filter) {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, spec.internalFormat, width, height, 0, spec.format, halfFloatType, null);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      texture,
      framebuffer,
      width,
      height,
      texelSizeX: 1 / width,
      texelSizeY: 1 / height,
      attach(id) {
        gl.activeTexture(gl.TEXTURE0 + id);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        return id;
      },
    };
  }

  function createDoubleFBO(width, height, spec, filter) {
    let a = createFBO(width, height, spec, filter);
    let b = createFBO(width, height, spec, filter);
    return {
      width,
      height,
      texelSizeX: 1 / width,
      texelSizeY: 1 / height,
      get read() { return a; },
      set read(value) { a = value; },
      get write() { return b; },
      set write(value) { b = value; },
      swap() { const t = a; a = b; b = t; },
    };
  }

  function resolutionOf(resolution) {
    let aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
    if (aspect < 1) aspect = 1 / aspect;
    const min = Math.round(resolution);
    const max = Math.round(resolution * aspect);
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? { width: max, height: min } : { width: min, height: max };
  }

  let dye, velocity, divergence, curl, pressure;

  function initFramebuffers() {
    const sim = resolutionOf(config.simResolution);
    const dyeSize = resolutionOf(config.dyeResolution);
    const filter = filterLinear ? gl.LINEAR : gl.NEAREST;
    gl.disable(gl.BLEND);
    dye = createDoubleFBO(dyeSize.width, dyeSize.height, formatRGBA, filter);
    velocity = createDoubleFBO(sim.width, sim.height, formatRG, filter);
    divergence = createFBO(sim.width, sim.height, formatR, gl.NEAREST);
    curl = createFBO(sim.width, sim.height, formatR, gl.NEAREST);
    pressure = createDoubleFBO(sim.width, sim.height, formatR, gl.NEAREST);
  }

  /* ---------- 一次“落墨”：把速度和染料同时加进两个场 ---------- */
  function splat(x, y, dx, dy, color, radius) {
    let r = radius;
    const aspect = canvas.width / canvas.height;
    if (aspect > 1) r *= aspect;
    const p = programs.splat;
    p.bind();
    gl.uniform2f(p.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(p.uniforms.uTarget, velocity.read.attach(0));
    gl.uniform1f(p.uniforms.aspectRatio, aspect);
    gl.uniform2f(p.uniforms.point, x, y);
    gl.uniform3f(p.uniforms.color, dx, dy, 0);
    gl.uniform1f(p.uniforms.radius, r);
    blit(velocity.write);
    velocity.swap();
    gl.uniform1i(p.uniforms.uTarget, dye.read.attach(0));
    gl.uniform3f(p.uniforms.color, color[0], color[1], color[2]);
    blit(dye.write);
    dye.swap();
  }

  /* ---------- 推进一帧 ---------- */
  function step(dt) {
    gl.disable(gl.BLEND);
    const tx = velocity.texelSizeX;
    const ty = velocity.texelSizeY;

    programs.curl.bind();
    gl.uniform2f(programs.curl.uniforms.texelSize, tx, ty);
    gl.uniform1i(programs.curl.uniforms.uVelocity, velocity.read.attach(0));
    blit(curl);

    programs.vorticity.bind();
    gl.uniform2f(programs.vorticity.uniforms.texelSize, tx, ty);
    gl.uniform1i(programs.vorticity.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(programs.vorticity.uniforms.uCurl, curl.attach(1));
    gl.uniform1f(programs.vorticity.uniforms.curl, config.curl);
    gl.uniform1f(programs.vorticity.uniforms.dt, dt);
    blit(velocity.write);
    velocity.swap();

    programs.divergence.bind();
    gl.uniform2f(programs.divergence.uniforms.texelSize, tx, ty);
    gl.uniform1i(programs.divergence.uniforms.uVelocity, velocity.read.attach(0));
    blit(divergence);

    programs.clear.bind();
    gl.uniform2f(programs.clear.uniforms.texelSize, tx, ty);
    gl.uniform1i(programs.clear.uniforms.uTexture, pressure.read.attach(0));
    gl.uniform1f(programs.clear.uniforms.value, config.pressure);
    blit(pressure.write);
    pressure.swap();

    programs.pressure.bind();
    gl.uniform2f(programs.pressure.uniforms.texelSize, tx, ty);
    gl.uniform1i(programs.pressure.uniforms.uDivergence, divergence.attach(0));
    for (let i = 0; i < config.pressureIterations; i++) {
      gl.uniform1i(programs.pressure.uniforms.uPressure, pressure.read.attach(1));
      blit(pressure.write);
      pressure.swap();
    }

    programs.gradientSubtract.bind();
    gl.uniform2f(programs.gradientSubtract.uniforms.texelSize, tx, ty);
    gl.uniform1i(programs.gradientSubtract.uniforms.uPressure, pressure.read.attach(0));
    gl.uniform1i(programs.gradientSubtract.uniforms.uVelocity, velocity.read.attach(1));
    blit(velocity.write);
    velocity.swap();

    programs.advection.bind();
    gl.uniform2f(programs.advection.uniforms.texelSize, tx, ty);
    if (!filterLinear) gl.uniform2f(programs.advection.uniforms.dyeTexelSize, tx, ty);
    const velocityId = velocity.read.attach(0);
    gl.uniform1i(programs.advection.uniforms.uVelocity, velocityId);
    gl.uniform1i(programs.advection.uniforms.uSource, velocityId);
    gl.uniform1f(programs.advection.uniforms.dt, dt);
    gl.uniform1f(programs.advection.uniforms.dissipation, config.velocityDissipation);
    blit(velocity.write);
    velocity.swap();

    if (!filterLinear) gl.uniform2f(programs.advection.uniforms.dyeTexelSize, dye.texelSizeX, dye.texelSizeY);
    gl.uniform1i(programs.advection.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(programs.advection.uniforms.uSource, dye.read.attach(1));
    gl.uniform1f(programs.advection.uniforms.dissipation, config.densityDissipation);
    blit(dye.write);
    dye.swap();
  }

  function render() {
    programs.display.bind();
    gl.uniform2f(programs.display.uniforms.texelSize, dye.texelSizeX, dye.texelSizeY);
    gl.uniform1i(programs.display.uniforms.uDye, dye.read.attach(0));
    gl.uniform3f(programs.display.uniforms.uInk, config.ink[0], config.ink[1], config.ink[2]);
    blit(null);
  }

  /* ---------- 墨色 ---------- */
  function hsvToRgb(h, s, v) {
    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);
    const pick = [v, q, p, p, t, v][((i % 6) + 6) % 6];
    const pick2 = [t, v, v, q, p, p][((i % 6) + 6) % 6];
    const pick3 = [p, p, t, v, v, q][((i % 6) + 6) % 6];
    return [pick, pick2, pick3];
  }

  function inkColor(scale) {
    const hues = config.palette;
    const hue = hues[Math.floor(Math.random() * hues.length)] + (Math.random() - 0.5) * 0.04;
    const rgb = hsvToRgb(hue, 0.78, 1);
    return [rgb[0] * scale, rgb[1] * scale, rgb[2] * scale];
  }

  // 朱砂：点击或轻触时落下的一滴印泥色。
  function cinnabar(scale) {
    return [1.0 * scale, 0.27 * scale, 0.1 * scale];
  }

  /* ---------- 指针：拖动、触摸都会带出墨迹 ---------- */
  const pointer = { x: 0.5, y: 0.5, dx: 0, dy: 0, moved: false, color: inkColor(0.28), lastX: 0, lastY: 0, lastTime: 0, down: false };
  let idleTime = 0;
  let dripIn = 1.2;
  let active = true;
  let lost = false;

  function updatePointer(e) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = 1 - (e.clientY - rect.top) / rect.height;
    if (!pointer.moved) {
      pointer.dx = 0;
      pointer.dy = 0;
    } else {
      const aspect = canvas.width / canvas.height;
      let dx = (x - pointer.x) * config.splatForce;
      let dy = (y - pointer.y) * config.splatForce;
      if (aspect < 1) dx *= aspect;
      else dy /= aspect;
      pointer.dx = dx;
      pointer.dy = dy;
    }
    pointer.x = x;
    pointer.y = y;
    pointer.moved = Math.abs(pointer.dx) > 0.5 || Math.abs(pointer.dy) > 0.5;
  }

  function onPointerMove(e) {
    updatePointer(e);
  }
  function onPointerDown(e) {
    pointer.down = true;
    updatePointer(e);
    pointer.color = inkColor(0.32);
    // 一滴朱砂落进墨里。
    splat(pointer.x, pointer.y, 0, -120, cinnabar(0.42), 0.006);
  }
  function onPointerUp() {
    pointer.down = false;
  }
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  window.addEventListener("pointercancel", onPointerUp, { passive: true });

  function applyInputs(dt) {
    if (pointer.moved) {
      pointer.moved = false;
      splat(pointer.x, pointer.y, pointer.dx, pointer.dy, pointer.color, 0.0028);
    }
    // 指针安静下来后，隔一会儿从上方滴一滴墨，让它自己往下沉。
    const speed = Math.abs(pointer.dx) + Math.abs(pointer.dy);
    if (speed < 2) idleTime += dt;
    else idleTime = 0;
    if (idleTime > dripIn) {
      idleTime = 0;
      dripIn = 0.9 + Math.random() * 1.6;
      const x = 0.1 + Math.random() * 0.8;
      splat(x, 1.02, (Math.random() - 0.5) * 160, -(320 + Math.random() * 480), inkColor(0.4), 0.0013);
    }
  }

  /* ---------- 页面滚动时搅动墨面（由惯性滚动传入速度） ---------- */
  let stirCooldown = 0;
  function stir(scrollVelocity, dt) {
    stirCooldown -= dt;
    if (Math.abs(scrollVelocity) < 4 || stirCooldown > 0) return;
    stirCooldown = 0.07;
    const force = Math.max(-680, Math.min(680, -scrollVelocity * 16));
    for (let i = 0; i < 2; i++) {
      splat(Math.random(), 0.15 + Math.random() * 0.7, (Math.random() - 0.5) * 120, force, inkColor(0.16), 0.004);
    }
  }

  /* ---------- 尺寸 ---------- */
  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.floor(canvas.clientWidth * ratio);
    const height = Math.floor(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      initFramebuffers();
      opening();
    }
  }

  // 开场先落几笔墨，免得第一眼是一块空底。
  function opening() {
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + Math.random();
      const strength = 260 + Math.random() * 420;
      splat(
        0.18 + Math.random() * 0.64,
        0.22 + Math.random() * 0.56,
        Math.cos(angle) * strength,
        Math.sin(angle) * strength,
        inkColor(0.5),
        0.0035,
      );
    }
  }

  resize();
  settle();
  render();

  // 开场落下的几笔墨先“化开”一小会儿再画第一帧：页面刚打开、逐帧渲染还没跑起来的时候
  //（比如在后台标签里打开），第一眼看到的就已经是一幅墨，而不是一块黑底。
  function settle() {
    for (let i = 0; i < 42; i++) step(1 / 60);
  }

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    lost = true;
    canvas.style.opacity = "0";
  });

  return {
    /** 推进模拟并重绘。dt 单位秒。 */
    tick(dt, scrollVelocity) {
      if (!active || lost) return;
      applyInputs(dt);
      if (scrollVelocity) stir(scrollVelocity, dt);
      step(Math.min(dt, 1 / 30));
      render();
    },
    /** 落一滴墨：坐标 0–1，y 向上。 */
    drop(x, y, dx, dy, scale, radius) {
      if (lost) return;
      splat(x, y, dx, dy, scale === "cinnabar" ? cinnabar(0.4) : inkColor(scale || 0.3), radius || 0.003);
      render();
    },
    /** 墨面不在屏幕里时停掉，省电也省显卡。 */
    setActive(value) {
      active = Boolean(value);
    },
    resize,
    get active() {
      return active;
    },
  };
};
