/* ============================================================
   页面脚本
   1. 惯性滚动（Lenis）        —— 所有随滚动变化的效果都读它的速度
   2. 墨的流体背景              —— window.createFluid，见上一段
   3. WebGL 平面（CurtainsJS）  —— 首屏标题、名言、三张批改稿
   4. 页面交互                  —— 菜单、横向服务、问答、表单等
   ============================================================ */
(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const API_BASE = "https://liwen-backend.xia13793816032.workers.dev/api";
  const DISPLAY_FONT = '"Kaiti SC", "STKaiti", "KaiTi", "楷体", "Kaiti TC", "Songti SC", "STSong", serif';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (from, to, t) => from + (to - from) * t;
  // 与帧率无关的缓动：rate 是每秒 60 帧时一帧内靠近目标的比例。
  const ease = (from, to, rate, dt) => lerp(from, to, 1 - Math.pow(1 - rate, dt * 60));
  const maxRatio = () => Math.min(window.devicePixelRatio || 1, 2);

  const year = $("#footer-year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- 1. 惯性滚动 ---------- */
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
  }
  function scrollToTarget(target) {
    // 区块自带 scroll-margin-top，Lenis 会照着它留出页头的高度，这里不用再补偏移。
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  /* ---------- 标题逐字揭开 ---------- */
  $$(".split").forEach((heading) => {
    const text = heading.textContent.trim();
    heading.setAttribute("aria-label", text);
    heading.textContent = "";
    Array.from(text).forEach((char, index) => {
      const mask = document.createElement("span");
      mask.className = "ch";
      mask.setAttribute("aria-hidden", "true");
      mask.style.setProperty("--i", String(index));
      const glyph = document.createElement("i");
      glyph.textContent = char;
      mask.appendChild(glyph);
      heading.appendChild(mask);
    });
  });

  /* ---------- 滚动入场 ---------- */
  $$(".layer").forEach((el) => {
    const siblings = el.parentElement ? $$(".layer", el.parentElement).filter((other) => !el.contains(other)) : [];
    const index = siblings.indexOf(el);
    if (index > 0) el.style.setProperty("--d", Math.min(index, 5) * 90 + "ms");
  });
  if ("IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          reveal.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    $$(".layer, .split").forEach((el) => reveal.observe(el));
  } else {
    $$(".layer, .split").forEach((el) => el.classList.add("in"));
  }
  $$(".hero .layer, .hero .split").forEach((el, index) => {
    el.style.setProperty("--d", index * 110 + "ms");
    el.classList.add("in");
  });

  /* ---------- 数字滚动 ---------- */
  const counters = $$("[data-count]");
  function runCounter(el) {
    const target = Number(el.dataset.count) || 0;
    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }
    const start = performance.now();
    const duration = 2200;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 4))));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.6 },
    );
    counters.forEach((el) => counterObserver.observe(el));
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- 导航高亮当前区块 ---------- */
  const navLinks = $$(".site-nav a");
  const chapterIds = ["home", "about", "services", "advantages", "cases", "faq", "contact"];
  let currentChapter = "home";
  if ("IntersectionObserver" in window) {
    const chapterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) currentChapter = entry.target.id;
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    chapterIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) chapterObserver.observe(section);
    });
  }
  function updateNav() {
    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === "#" + currentChapter;
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  /* ---------- 2. 墨的流体 ---------- */
  let fluid = null;
  const fluidCanvas = $("#fluid");
  if (window.createFluid) {
    try {
      fluid = window.createFluid(fluidCanvas, {
        simResolution: coarsePointer ? 96 : 128,
        dyeResolution: coarsePointer ? 384 : 720,
      });
    } catch (error) {
      fluid = null;
    }
    // 需要“减少动态效果”时只留下一张静止的墨面。
    if (fluid && reduceMotion) {
      fluid.tick(0.016, 0);
      fluid.setActive(false);
    }
  }
  if (!fluid) fluidCanvas.remove();
  // 墨面只在深色区块位于屏幕里时才推进：纸页盖住它的时候不必费显卡。
  if (fluid && !reduceMotion && "IntersectionObserver" in window) {
    const darkSections = ["home", "advantages", "contact"].map((id) => document.getElementById(id)).concat($(".site-foot"));
    let visible = 0;
    const sync = () => fluid.setActive(visible > 0 && !document.hidden);
    const darkObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        visible += entry.isIntersecting ? 1 : -1;
      });
      sync();
    });
    darkSections.forEach((section) => section && darkObserver.observe(section));
    document.addEventListener("visibilitychange", sync);
  }

  /* ---------- 3. WebGL 平面 ---------- */
  // 首屏标题：指针附近荡开涟漪，变形越大，字缘分离出的朱砂与青色越明显。
  const TITLE_VS = `
    precision highp float;
    attribute vec3 aVertexPosition;
    attribute vec2 aTextureCoord;
    uniform mat4 uMVMatrix;
    uniform mat4 uPMatrix;
    uniform float uTime;
    uniform float uEnergy;
    uniform float uScroll;
    uniform vec2 uMouse;
    uniform float uAspect;
    uniform float uUnit;
    varying vec2 vUv;
    void main() {
      vUv = aTextureCoord;
      vec3 position = aVertexPosition;
      vec2 d = vec2((aTextureCoord.x - uMouse.x) * uAspect, aTextureCoord.y - uMouse.y);
      float near = exp(-dot(d, d) * 7.0) * uEnergy;
      // 顶点坐标归一化到 -1~1：位移先按像素写，再乘 uUnit 换算回去（横向还要除以宽高比）。
      position.z += (near * 32.0 + uScroll * 10.0 * sin(aTextureCoord.y * 3.1416)) * uUnit;
      position.x += sin(aTextureCoord.y * 6.2832 + uTime * 0.9) * 2.4 * (0.25 + uEnergy) * uUnit / uAspect;
      gl_Position = uPMatrix * uMVMatrix * vec4(position, 1.0);
    }
  `;
  const TITLE_FS = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uTitle;
    uniform float uTime;
    uniform float uEnergy;
    uniform vec2 uMouse;
    uniform vec2 uDrift;
    uniform float uAspect;
    uniform float uReveal;
    void main() {
      vec2 d = vec2((vUv.x - uMouse.x) * uAspect, vUv.y - uMouse.y);
      float dist = length(d);
      float near = exp(-dist * dist * 7.0) * uEnergy;
      vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);
      float ripple = sin(dist * 42.0 - uTime * 6.0) * near * 0.01;
      float breathe = sin(vUv.x * 9.42 + vUv.y * 4.0 + uTime * 0.8) * 0.0022;
      vec2 uv = vUv + dir * ripple + vec2(breathe, breathe * 0.6) + uDrift * near * 0.05;
      // 入场：墨从下往上浮出，自左向右铺开。
      float edge = uReveal * 1.4 - 0.2;
      float rise = smoothstep(vUv.x - 0.02, vUv.x + 0.3, edge);
      uv.y -= (1.0 - rise) * 0.16;
      vec2 shift = uv - vUv;
      float alpha = texture2D(uTitle, uv).a;
      float warm = texture2D(uTitle, uv + shift * 0.9).a;
      float cool = texture2D(uTitle, uv - shift * 0.9).a;
      vec3 paper = vec3(0.949, 0.925, 0.875);
      vec3 cinnabar = vec3(1.0, 0.36, 0.2);
      vec3 teal = vec3(0.4, 0.9, 0.86);
      vec3 color = paper + (warm - alpha) * cinnabar * 2.2 + (cool - alpha) * teal * 2.2;
      gl_FragColor = vec4(color, alpha * rise);
    }
  `;

  // 名言：竖排的墨字随滚动一列列晕开。
  const QUOTE_VS = `
    precision highp float;
    attribute vec3 aVertexPosition;
    attribute vec2 aTextureCoord;
    uniform mat4 uMVMatrix;
    uniform mat4 uPMatrix;
    varying vec2 vUv;
    void main() {
      vUv = aTextureCoord;
      gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.0);
    }
  `;
  const QUOTE_FS = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uQuote;
    uniform float uProgress;
    uniform vec3 uInk;
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    void main() {
      float grain = noise(vUv * vec2(5.0, 3.0));
      // 竖排自右向左读，所以墨主要沿横向推进，略带一点自上而下。
      float along = vUv.x * 0.65 + (1.0 - vUv.y) * 0.35;
      float front = uProgress * 1.5 - 0.25 + (grain - 0.5) * 0.35;
      float written = smoothstep(front - 0.06, front + 0.02, 1.0 - along);
      float damp = smoothstep(front - 0.3, front, 1.0 - along) * (1.0 - written);
      // 字口四周一圈更淡的墨：晕开的边缘。
      vec2 t = vec2(0.006, 0.006);
      float spread = texture2D(uQuote, vUv + vec2(t.x, 0.0)).a + texture2D(uQuote, vUv - vec2(t.x, 0.0)).a
                   + texture2D(uQuote, vUv + vec2(0.0, t.y)).a + texture2D(uQuote, vUv - vec2(0.0, t.y)).a;
      float alpha = texture2D(uQuote, vUv).a * written + spread * 0.16 * damp * (0.5 + grain);
      gl_FragColor = vec4(uInk, alpha);
    }
  `;

  // 批改稿：滚动时纸页被水带着摆动，指针停在上面时荡开一圈圈波纹。
  const SHEET_VS = `
    precision highp float;
    attribute vec3 aVertexPosition;
    attribute vec2 aTextureCoord;
    uniform mat4 uMVMatrix;
    uniform mat4 uPMatrix;
    uniform float uTime;
    uniform float uScroll;
    uniform float uHover;
    uniform vec2 uMouse;
    uniform float uAspect;
    uniform float uUnit;
    varying vec2 vUv;
    varying float vBend;
    varying float vWave;
    void main() {
      vUv = aTextureCoord;
      vec3 position = aVertexPosition;
      vec2 d = vec2((aTextureCoord.x - uMouse.x) * uAspect, aTextureCoord.y - uMouse.y);
      float dist = length(d);
      float near = exp(-dot(d, d) * 5.0) * uHover;
      float wave = sin(aTextureCoord.y * 3.1416) * uScroll;
      // 同上：位移以像素计，乘 uUnit 换算成归一化坐标。
      position.x += wave * 18.0 * uUnit / uAspect;
      position.z += (near * 34.0 + wave * 14.0 + sin(dist * 22.0 - uTime * 5.0) * near * 7.0) * uUnit;
      vBend = near;
      vWave = wave;
      gl_Position = uPMatrix * uMVMatrix * vec4(position, 1.0);
    }
  `;
  const SHEET_FS = `
    precision highp float;
    varying vec2 vUv;
    varying float vBend;
    varying float vWave;
    uniform sampler2D uSheet;
    uniform float uReady;
    void main() {
      // 波峰处取样偏移，像隔着一层水看纸。
      vec2 uv = vUv + vec2(vWave * 0.02, vBend * sin(vBend * 8.0) * 0.02);
      vec4 sheet = texture2D(uSheet, uv);
      float shade = 1.0 + vBend * 0.08 - abs(vWave) * 0.06;
      // 贴图上传之前什么都不画，免得闪出一块黑色。
      gl_FragColor = vec4(sheet.rgb * shade, sheet.a * uReady);
    }
  `;

  let curtains = null;
  const planes = [];
  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, inside: false };
  window.addEventListener(
    "pointermove",
    (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.inside = true;
    },
    { passive: true },
  );
  document.documentElement.addEventListener("mouseleave", () => {
    pointer.inside = false;
  });
  window.addEventListener("blur", () => {
    pointer.inside = false;
  });

  function uniform(name, type, value) {
    return { name, type, value };
  }

  function addPlane(element, options) {
    const plane = new Plane(
      curtains,
      element,
      Object.assign(
        {
          widthSegments: 24,
          heightSegments: 24,
          transparent: true,
          autoloadSources: false,
          drawCheckMargins: { top: 120, right: 120, bottom: 120, left: 120 },
        },
        options,
      ),
    );
    const entry = { plane, state: { value: 0, mx: 0.5, my: 0.5, progress: 0, reveal: 0 }, element };
    planes.push(entry);
    return entry;
  }

  // 把首屏标题画成贴图。只用得到字的形状，所以画成纯白。
  function drawTitle(entry) {
    const canvas = entry.canvas;
    const ratio = maxRatio();
    const width = Math.max(2, Math.round(entry.element.clientWidth * ratio));
    const height = Math.max(2, Math.round(entry.element.clientHeight * ratio));
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const chars = Array.from(entry.text);
    const size = (width * 0.94) / (chars.length * 1.05);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#fff";
    ctx.font = "400 " + size + "px " + DISPLAY_FONT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const start = (width - chars.length * size * 1.05) / 2;
    chars.forEach((char, index) => {
      ctx.fillText(char, start + (index + 0.5) * size * 1.05, height / 2 + size * 0.04);
    });
  }

  // 竖排名言：自上而下成列，自右向左排布；标点略向右上挪，接近竖排的排法。
  function drawQuote(entry) {
    const canvas = entry.canvas;
    const ratio = maxRatio();
    const width = Math.max(2, Math.round(entry.element.clientWidth * ratio));
    const height = Math.max(2, Math.round(entry.element.clientHeight * ratio));
    canvas.width = width;
    canvas.height = height;
    const chars = Array.from(entry.text);
    // 在不同列数里挑字号最大的一种。
    let best = { columns: 1, size: 1 };
    for (let columns = 1; columns <= 8; columns++) {
      const rows = Math.ceil(chars.length / columns);
      const size = Math.min((height * 0.84) / (rows * 1.16), (width * 0.84) / (columns * 1.72));
      if (size > best.size) best = { columns, size };
    }
    const { columns, size } = best;
    const rows = Math.ceil(chars.length / columns);
    const columnPitch = size * 1.72;
    const rowPitch = size * 1.16;
    const left = (width - columns * columnPitch) / 2;
    const top = (height - rows * rowPitch) / 2;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#fff";
    ctx.font = "400 " + size + "px " + DISPLAY_FONT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const punctuation = "，。、；：！？";
    chars.forEach((char, index) => {
      const column = Math.floor(index / rows);
      const row = index % rows;
      let x = left + (columns - column - 0.5) * columnPitch;
      let y = top + (row + 0.5) * rowPitch;
      if (punctuation.includes(char)) {
        x += size * 0.2;
        y -= size * 0.3;
      }
      ctx.fillText(char, x, y);
    });
  }

  function setupPlanes() {
    if (!window.Curtains || !window.Plane || reduceMotion) return;
    let instance = null;
    try {
      instance = new Curtains({
        container: $("#curtains"),
        pixelRatio: maxRatio(),
        autoRender: false,
        production: true,
      });
    } catch (error) {
      instance = null;
    }
    if (!instance || !instance.gl) return;
    curtains = instance;
    root.classList.add("webgl");

    const titleElement = $('[data-plane="title"]');
    const quoteElement = $('[data-plane="quote"]');
    const titleEntry = addPlane(titleElement, {
      vertexShader: TITLE_VS,
      fragmentShader: TITLE_FS,
      uniforms: {
        uTime: uniform("uTime", "1f", 0),
        uEnergy: uniform("uEnergy", "1f", 0),
        uScroll: uniform("uScroll", "1f", 0),
        uMouse: uniform("uMouse", "2f", [0.5, 0.5]),
        uDrift: uniform("uDrift", "2f", [0, 0]),
        uAspect: uniform("uAspect", "1f", 1),
        uUnit: uniform("uUnit", "1f", 0.006),
        uReveal: uniform("uReveal", "1f", 0),
      },
    });
    titleEntry.canvas = document.createElement("canvas");
    titleEntry.text = $(".hero__fallback").textContent.trim();
    titleEntry.kind = "title";

    const quoteEntry = addPlane(quoteElement, {
      vertexShader: QUOTE_VS,
      fragmentShader: QUOTE_FS,
      uniforms: {
        uProgress: uniform("uProgress", "1f", 0),
        uInk: uniform("uInk", "3f", [0.086, 0.102, 0.137]),
      },
    });
    quoteEntry.canvas = document.createElement("canvas");
    quoteEntry.text = $(".quote__fallback").textContent.trim();
    quoteEntry.kind = "quote";

    $$('[data-plane="sheet"]').forEach((element) => {
      const entry = addPlane(element, {
        widthSegments: 16,
        heightSegments: 20,
        vertexShader: SHEET_VS,
        fragmentShader: SHEET_FS,
        uniforms: {
          uTime: uniform("uTime", "1f", 0),
          uScroll: uniform("uScroll", "1f", 0),
          uHover: uniform("uHover", "1f", 0),
          uMouse: uniform("uMouse", "2f", [0.5, 0.5]),
          uAspect: uniform("uAspect", "1f", 0.8),
          uUnit: uniform("uUnit", "1f", 0.0022),
          uReady: uniform("uReady", "1f", 0),
        },
      });
      entry.kind = "sheet";
      entry.image = $("img", element);
    });

    // 文字贴图按元素的实际尺寸重画，保证高分屏下依然锐利。
    const redrawText = (entry) => {
      if (entry.kind === "title") drawTitle(entry);
      else if (entry.kind === "quote") drawQuote(entry);
    };
    [titleEntry, quoteEntry].forEach((entry) => {
      redrawText(entry);
      entry.plane.loadCanvas(entry.canvas, { sampler: entry.kind === "title" ? "uTitle" : "uQuote" }, (texture) => {
        entry.texture = texture;
        // 画布贴图默认每一帧都重新上传；这里的字不会逐帧变化，所以只在重画之后上传一次。
        texture.onSourceUploaded(() => {
          texture.shouldUpdate = false;
        });
      });
      entry.plane.onAfterResize(() => {
        redrawText(entry);
        if (!entry.texture) return;
        entry.texture.resize();
        entry.texture.needUpdate();
      });
    });
    // 批改稿的图是页面里内嵌的 SVG：画进一张高清画布再当贴图。贴图就位之前原图照常显示。
    $$('[data-plane="sheet"]').forEach((element) => {
      const entry = planes.find((item) => item.element === element);
      const image = entry.image;
      const paint = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 1080;
        canvas.height = 1350;
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        entry.plane.loadCanvas(canvas, { sampler: "uSheet" }, (texture) => {
          // 画完一次就不必每帧重新上传了。
          texture.onSourceUploaded(() => {
            texture.shouldUpdate = false;
            entry.plane.uniforms.uReady.value = 1;
            element.classList.add("is-textured");
          });
        });
      };
      if (image.complete && image.naturalWidth) paint();
      else image.addEventListener("load", paint, { once: true });
    });
  }

  // WebGL 只是锦上添花：这一步无论出什么错，都不能影响菜单、表单这些正事。
  try {
    setupPlanes();
  } catch (error) {
    curtains = null;
    planes.length = 0;
    root.classList.remove("webgl");
    $("#curtains").hidden = true;
  }

  function updatePlanes(time, dt, scroll) {
    if (!curtains) return;
    const docX = pointer.x + window.scrollX;
    const docY = pointer.y + window.scrollY;
    planes.forEach((entry) => {
      const plane = entry.plane;
      if (!plane.uniforms) return;
      const state = entry.state;
      const coords = plane.mouseToPlaneCoords({ x: docX, y: docY });
      const inside = pointer.inside && coords.x > -1 && coords.x < 1 && coords.y > -1 && coords.y < 1;
      const previousX = state.mx;
      const previousY = state.my;
      state.value = ease(state.value, inside ? 1 : 0, 0.07, dt);
      state.mx = ease(state.mx, (coords.x + 1) / 2, 0.16, dt);
      state.my = ease(state.my, (coords.y + 1) / 2, 0.16, dt);
      const u = plane.uniforms;
      if (entry.kind === "title") {
        state.reveal = ease(state.reveal, 1, 0.03, dt);
        u.uTime.value = time;
        u.uEnergy.value = state.value;
        u.uScroll.value = scroll;
        u.uMouse.value = [state.mx, state.my];
        u.uDrift.value = [clamp((state.mx - previousX) * 7, -0.08, 0.08), clamp((state.my - previousY) * 7, -0.08, 0.08)];
        u.uAspect.value = entry.element.clientWidth / Math.max(1, entry.element.clientHeight);
        u.uUnit.value = 2 / Math.max(1, entry.element.clientHeight);
        u.uReveal.value = state.reveal;
      } else if (entry.kind === "quote") {
        // 滚动到名言时开始“书写”，滚过之后保持完整。
        const rect = entry.element.getBoundingClientRect();
        const target = clamp(((window.innerHeight * 0.9 - rect.top) / (window.innerHeight * 0.55)) * 1.1, 0, 1);
        state.progress = ease(state.progress, target, 0.05, dt);
        u.uProgress.value = state.progress;
      } else {
        u.uTime.value = time;
        u.uScroll.value = scroll;
        u.uHover.value = state.value;
        u.uMouse.value = [state.mx, state.my];
        u.uAspect.value = entry.element.clientWidth / Math.max(1, entry.element.clientHeight);
        u.uUnit.value = 2 / Math.max(1, entry.element.clientHeight);
      }
    });
  }

  /* ---------- 服务项目：横向翻页 ---------- */
  const servicesSection = $("#services");
  const track = $(".services__track");
  const progressFill = $(".services__progress span");
  let horizontalExtra = 0;
  function measureHorizontal() {
    horizontalExtra = 0;
    if (!window.matchMedia("(min-width: 961px)").matches) {
      servicesSection.style.height = "";
      track.style.transform = "";
      return;
    }
    horizontalExtra = Math.max(0, track.scrollWidth - window.innerWidth);
    servicesSection.style.height = window.innerHeight + horizontalExtra + "px";
  }

  /* ---------- 视差：巨大的空心字、页脚水印 ---------- */
  const glyphs = $$(".merit__glyph").map((element) => ({ element, host: element.parentElement, speed: Number(element.dataset.speed) || 1 }));
  const mark = $(".foot-mark");
  function travel(rect) {
    return clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height), 0, 1);
  }
  function updateParallax() {
    if (reduceMotion) return;
    // 屏幕越窄，大字左右摆动的幅度越小，免得伸出屏幕把页面撑宽（手机浏览器会为此把整页缩小）。
    const sweep = window.innerWidth > 1100 ? 220 : window.innerWidth > 960 ? 120 : 96;
    glyphs.forEach((glyph) => {
      const offset = (travel(glyph.host.getBoundingClientRect()) - 0.5) * sweep * glyph.speed;
      glyph.element.style.setProperty("--shift", offset.toFixed(1) + "px");
    });
    if (mark) mark.style.setProperty("--shift", ((travel(mark.getBoundingClientRect()) - 0.5) * 90).toFixed(1) + "px");
  }

  /* ---------- 主循环：Lenis、流体、WebGL 平面都由同一个 rAF 驱动 ---------- */
  let lastTime = performance.now();
  let lastScroll = window.scrollY;
  let scrollSmooth = 0;
  let fluidVelocity = 0;
  function frame(time) {
    const dt = clamp((time - lastTime) / 1000, 0.001, 0.05);
    lastTime = time;
    if (lenis) lenis.raf(time);
    const y = window.scrollY;
    const velocity = lenis ? lenis.velocity : y - lastScroll;
    lastScroll = y;
    scrollSmooth = ease(scrollSmooth, clamp(velocity / 60, -1, 1), 0.12, dt);
    fluidVelocity = ease(fluidVelocity, velocity, 0.2, dt);
    updateNav();
    updateNavInk(dt);
    updateSurface();
    updateHorizontal();
    updateParallax();
    updatePlanes(time / 1000, dt, scrollSmooth);
    if (fluid && !reduceMotion) fluid.tick(dt, fluidVelocity);
    if (curtains) curtains.render();
    requestAnimationFrame(frame);
  }

  function updateHorizontal() {
    if (horizontalExtra <= 0) return;
    const progress = clamp(-servicesSection.getBoundingClientRect().top / horizontalExtra, 0, 1);
    track.style.transform = "translate3d(" + (-progress * horizontalExtra).toFixed(2) + "px, 0, 0)";
    if (progressFill) progressFill.style.transform = "scaleX(" + progress.toFixed(4) + ")";
  }

  // 横向区的高度一定下来，下面的内容才各归其位。这时让 WebGL 平面重新认一次自己元素的位置：
  // CurtainsJS 平时只按滚动差值平移创建那一刻记下的位置，版面被脚本改动后不会自己重新测量。
  function settleLayout() {
    measureHorizontal();
    planes.forEach((entry) => entry.plane.updatePosition());
  }
  settleLayout();
  if (window.ResizeObserver) new ResizeObserver(settleLayout).observe(track);
  window.addEventListener("resize", () => {
    settleLayout();
    measureNav();
    if (fluid && !reduceMotion) fluid.resize();
  });
  requestAnimationFrame(frame);

  /* ---------- 4. 页面交互 ---------- */
  // 锚点：交给惯性滚动去目的地。
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute("href");
    if (href === "#") return;
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    // 菜单开着的时候惯性滚动是暂停的，得先收起菜单再滚。
    setMenu(false);
    if (href === "#home") {
      if (lenis) lenis.scrollTo(0, { duration: 1.6 });
      else window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    } else scrollToTarget(target);
    history.replaceState(null, "", href);
  });

  // 手机菜单
  const menu = $("#menu");
  const menuButton = $(".menu-btn");
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    if ("inert" in menu) menu.inert = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    if (lenis) {
      if (open) lenis.stop();
      else lenis.start();
    }
    updateSurface(true);
  }
  menuButton.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1100) setMenu(false);
  });

  /* ---------- 页头配色：底子是墨还是纸 ---------- */
  // 标志、导航、菜单按钮各自固定在页面上，背后一会儿是墨色区块，一会儿是纸页。
  // 滚动时看一眼各自正下方压着什么，据此换色；不用混合模式，免得在个别手机浏览器上失效后字就看不见了。
  const surfaceItems = $$(".site-head > *").filter((item) => !item.classList.contains("site-head__end"));
  let surfaceKey = "";
  function updateSurface(force) {
    if (!document.elementsFromPoint) return;
    const key = [window.scrollY, window.innerWidth, window.innerHeight, menu.classList.contains("is-open")].join();
    if (!force && key === surfaceKey) return;
    surfaceKey = key;
    surfaceItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const under = document.elementsFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2).find((el) => el !== item && !item.contains(el));
      const surface = under && under.closest(".sheet, .form") ? "paper" : "ink";
      if (item.dataset.surface !== surface) item.dataset.surface = surface;
    });
  }
  updateSurface(true);
  // 原生滚动事件和加载完成这两个时刻不经过逐帧循环，也要重判一次：
  // 页面在后台标签里打开、动画还没开始跑的时候，页头的颜色同样是对的。
  window.addEventListener("scroll", () => updateSurface(), { passive: true });
  window.addEventListener("load", () => updateSurface(true));

  /* ---------- 导航的流体高亮：一滴墨停在当前章节，另一滴跟着指针走 ---------- */
  const navBox = $(".site-nav");
  const navFluid = $(".nav__fluid");
  const dockBlob = $(".nav__blob--dock");
  const dropBlob = $(".nav__blob--drop");
  const PILL = 34;
  const DOT = 20;
  const DROP = 20;
  const navInk = {
    links: [],
    origin: 0,
    dock: { x: 0, w: 0, h: 0 },
    drop: { x: 0, w: 0, h: 0 },
    placed: false,
    inside: false,
    overLink: null,
    focusLink: null,
    pointerX: 0,
  };
  // 每个按钮的中心和“药丸”的宽度，都换算到墨层自己的坐标里。
  function measureNav() {
    navInk.links = [];
    if (!navBox || reduceMotion || !navFluid || !navBox.offsetWidth) return;
    navInk.origin = navFluid.getBoundingClientRect().left;
    navInk.links = navLinks.map((link) => {
      const rect = link.getBoundingClientRect();
      return { x: rect.left - navInk.origin + rect.width / 2, w: rect.width + 22 };
    });
    if (!navInk.placed && navInk.links.length) {
      navInk.placed = true;
      navInk.dock.x = navInk.links[0].x;
      navInk.drop.x = navInk.links[0].x;
    }
  }
  function updateNavInk(dt) {
    if (!navInk.links.length) return;
    const activeIndex = navLinks.findIndex((link) => link.getAttribute("aria-current") === "true");
    const activeLink = activeIndex >= 0 ? navLinks[activeIndex] : null;
    const visiting = navInk.focusLink || (navInk.inside ? navInk.overLink : null);
    // 停靠的那滴：平时是一枚药丸盖住当前章节；指针去了别的按钮，它先缩成一粒，等指针走了再化开。
    const dockTarget = { x: activeLink ? navInk.links[activeIndex].x : navInk.dock.x, w: 0, h: 0 };
    if (activeLink) {
      const resting = !visiting || visiting === activeLink;
      dockTarget.w = resting ? navInk.links[activeIndex].w : DOT;
      dockTarget.h = resting ? PILL : DOT;
    }
    // 跟着指针的那滴：在按钮上化开成药丸，在按钮之间缩成一粒，离开导航后被吸回停靠的那滴。
    const dropTarget = { x: navInk.drop.x, w: 0, h: 0 };
    if (visiting) {
      const link = navInk.links[navLinks.indexOf(visiting)];
      dropTarget.x = link.x;
      dropTarget.w = link.w;
      dropTarget.h = PILL;
    } else if (navInk.inside) {
      dropTarget.x = navInk.pointerX - navInk.origin;
      dropTarget.w = DROP;
      dropTarget.h = DROP;
    } else if (activeLink) {
      dropTarget.x = navInk.links[activeIndex].x;
    }
    moveInk(dockBlob, navInk.dock, dockTarget, dt);
    moveInk(dropBlob, navInk.drop, dropTarget, dt);
  }
  function moveInk(element, state, target, dt) {
    const before = state.x;
    state.x = ease(state.x, target.x, 0.16, dt);
    // 化开比收缩利落一点，看起来才像墨被“带”了过去。
    state.w = ease(state.w, target.w, target.w > state.w ? 0.17 : 0.1, dt);
    state.h = ease(state.h, target.h, target.h > state.h ? 0.17 : 0.1, dt);
    // 移动得越快，墨滴被拉得越长、压得越扁。
    const stretch = clamp(Math.abs(state.x - before) / Math.max(dt, 0.001) / 1400, 0, 0.55);
    const width = state.w * (1 + stretch);
    const height = state.h * (1 - stretch * 0.45);
    element.style.width = width.toFixed(2) + "px";
    element.style.height = height.toFixed(2) + "px";
    element.style.transform = "translate3d(" + (state.x - width / 2).toFixed(2) + "px, -50%, 0)";
  }
  if (navBox && !reduceMotion) {
    navBox.addEventListener("pointerenter", (event) => {
      // 已经有停着的墨时，新的一滴从那滴里被拉出来；还没有时，就从指针进入导航的地方冒出来。
      const resting = navLinks.some((link) => link.getAttribute("aria-current") === "true");
      if (navInk.drop.w < 3 && !resting) navInk.drop.x = event.clientX - navInk.origin;
      navInk.inside = true;
    });
    navBox.addEventListener("pointerleave", () => {
      navInk.inside = false;
      navInk.overLink = null;
    });
    navBox.addEventListener(
      "pointermove",
      (event) => {
        navInk.inside = true;
        navInk.pointerX = event.clientX;
        navInk.overLink = event.target.closest("a");
      },
      { passive: true },
    );
    // 用键盘把焦点移到按钮上时，墨同样流过去。
    navBox.addEventListener("focusin", () => (navInk.focusLink = document.activeElement.closest("a")));
    navBox.addEventListener("focusout", () => (navInk.focusLink = null));
    measureNav();
    window.addEventListener("load", measureNav);
  }

  // 服务卡片上的“咨询此服务”本身就是指向表单的链接，没有脚本也能用；
  // 有脚本时顺手带上该服务，滚动交给上面统一的锚点处理。
  const form = $('form[name="contact"]');
  $$("[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      if (!form) return;
      form.elements.service_type.value = link.dataset.service;
      form.elements.name.focus({ preventScroll: true });
    });
  });

  // 复制微信公众号名称
  const copyButton = $("#copy-wechat");
  if (copyButton) {
    copyButton.addEventListener("click", () => {
      const label = $("[data-copy-label]", copyButton);
      const name = label.textContent;
      const restore = () => window.setTimeout(() => (label.textContent = name), 1600);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(name).then(
          () => ((label.textContent = "已复制"), restore()),
          () => ((label.textContent = "复制失败"), restore()),
        );
      } else {
        label.textContent = "请手动搜索";
        restore();
      }
    });
  }

  // 咨询表单：提交到后端接口，结果显示在按钮下方。
  const submitButton = $("#submit-button");
  const submitLabel = $("[data-submit-label]", submitButton);
  const statusBox = $("#form-status");
  const statusEls = {
    loading: $("#status-loading"),
    success: $("#status-success"),
    error: $("#status-error"),
  };
  function showStatus(kind, text) {
    Object.keys(statusEls).forEach((key) => (statusEls[key].hidden = true));
    statusBox.hidden = !kind;
    if (!kind) return;
    statusEls[kind].textContent = text;
    statusEls[kind].hidden = false;
  }
  function setBusy(busy) {
    submitButton.disabled = busy;
    submitButton.setAttribute("aria-busy", String(busy));
    if (submitLabel) submitLabel.textContent = busy ? "正在提交..." : "提交咨询";
  }
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = {};
      ["name", "phone", "email", "service_type", "message"].forEach((key) => (data[key] = form.elements[key].value));
      setBusy(true);
      showStatus("loading", "正在提交...");
      fetch(API_BASE + "/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
        .then((response) =>
          response.json().then(
            (result) => ({ ok: response.ok && result.success === true, message: result.error }),
            // 回复不是 JSON（网关错误、离线页面）说明没有到达接口。
            () => ({ ok: false, message: "网络错误，请稍后重试。" }),
          ),
        )
        .then((result) => {
          if (result.ok) {
            form.reset();
            showStatus("success", "感谢您的咨询！我们将尽快与您联系。");
          } else {
            showStatus("error", result.message || "提交失败，请稍后重试。");
          }
        })
        .catch(() => showStatus("error", "网络错误，请稍后重试。"))
        .then(() => setBusy(false));
    });
  }
})();
