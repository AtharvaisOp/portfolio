// Halftone veil on the hero cutout: the photo prints as a 45° dot screen in the accent colour; the pointer swells the
// dots into the real photo, which then shrinks back into print; a click sends a ring. Hybrid of React Bits
// "HalftoneReveal" (mono, dot) with our own alpha handling: the canvas keeps the cutout's silhouette exactly, so the
// CSS outline/glow on .photo follows the real outline. Raw WebGL2, no library. The <img> stays in the DOM (alt, LCP)
// and is the fallback without WebGL2.
const S = { cell: 6, cellSmall: 4.5, angle: 45, contrast: 1.1, brightness: 0.05, revealRadius: 150, softness: 0.6, linger: 1.2 };
const MAX_BURSTS = 4, BURST_SECONDS = 1.3, INTRO_SECONDS = 1.4, MASK_SCALE = 0.5;

export const hexToRgb = (hex: string): [number, number, number] => {
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const n = parseInt(h.slice(0, 6), 16);
  return Number.isNaN(n) ? [0, 0, 0] : [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

// Where the image sits in the box, "contain" fit: [x, y, w, h] in CSS px.
export const containRect = (bw: number, bh: number, iw: number, ih: number): [number, number, number, number] => {
  const s = Math.min(bw / iw, bh / ih), w = iw * s, h = ih * s;
  return [(bw - w) / 2, (bh - h) / 2, w, h];
};

const VERTEX = `#version 300 es
in vec2 aPosition;
void main(){ gl_Position = vec4(aPosition, 0.0, 1.0); }`;

const MASK = `#version 300 es
precision highp float;
uniform sampler2D uPrevious;
uniform vec2 uTexture, uView, uFrom, uTo;
uniform float uRadius, uSoftness, uStrength, uFade;
out vec4 outColor;
float segment(vec2 p, vec2 a, vec2 b){ vec2 ab = b - a; float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0); return length(p - a - ab * h); }
void main(){
  vec2 uv = gl_FragCoord.xy / uTexture;
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uView;
  float trail = max(texture(uPrevious, uv).r - uFade, 0.0);
  float brush = clamp((uRadius - segment(p, uFrom, uTo)) / max(uRadius * uSoftness, 1.0), 0.0, 1.0);
  brush = brush * brush * (3.0 - 2.0 * brush);
  outColor = vec4(max(trail, brush * uStrength), 0.0, 0.0, 1.0);
}`;

const VIEW = `#version 300 es
precision highp float;
uniform sampler2D uImage, uMask;
uniform vec2 uResolution, uView;
uniform vec4 uFrame;
uniform float uDpr, uTexels, uCell, uAngle, uContrast, uBrightness, uIntro, uBurstWidth;
uniform vec3 uInk, uPaper;
uniform vec4 uBursts[4];
out vec4 outColor;
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
mat2 rotate(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec4 photo(vec2 p, float lod){
  vec2 uv = (p - uFrame.xy) / uFrame.zw;
  vec4 c = textureLod(uImage, clamp(uv, 0.0, 1.0), lod);
  vec2 inside = step(0.0, uv) * step(uv, vec2(1.0));
  return vec4(c.rgb, c.a * inside.x * inside.y);
}
vec3 tone(vec3 c){ return pow(max(c, 0.0), vec3(1.5)); }
float coverage(vec4 img){
  vec3 g = clamp((img.rgb - 0.5) * uContrast + 0.5 + uBrightness, 0.0, 1.0);
  float shade = dot(tone(g), LUMA), paper = dot(tone(uPaper), LUMA), span = dot(tone(uInk), LUMA) - paper;
  return (0.05 + clamp((shade - paper) / span, 0.0, 1.0) * 0.89) * img.a;
}
float reach(float t){ t = clamp(t, 0.0, 1.0); return t < 0.785 ? sqrt(t / 3.14159) : mix(0.5, 0.72, (t - 0.785) / 0.215); }
vec2 center(vec2 p){ vec2 q = rotate(uAngle) * p / uCell; return rotate(-uAngle) * (floor(q) + 0.5) * uCell; }
float dots(vec2 p, float r){
  float d = length(fract(rotate(uAngle) * p / uCell) - 0.5);
  float w = max(fwidth(d), 1e-4) * 0.75;
  return smoothstep(r + w, r - w, d) * clamp(r / (w * 2.0), 0.0, 1.0);
}
float burst(vec2 p){
  float v = 0.0;
  for (int i = 0; i < 4; i++){
    vec4 b = uBursts[i]; if (b.w <= 0.0) continue;
    float o = distance(p, b.xy) - b.z;
    float edge = o > 0.0 ? o / (uBurstWidth * 0.35) : -o / uBurstWidth;
    v = max(v, clamp(1.0 - edge, 0.0, 1.0) * b.w);
  }
  return v;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uDpr;
  float lod = log2(max(uCell * uTexels, 1.0));
  vec2 field = p / max(uView.x, uView.y) - uView / max(uView.x, uView.y) * 0.5;
  float delay = length(field) * 1.15 + hash(floor(p / uCell)) * 0.06;
  float grow = smoothstep(0.0, 1.0, clamp((uIntro * 1.7 - delay) / 0.45, 0.0, 1.0));
  vec3 print = mix(uPaper, uInk, dots(p, reach(coverage(photo(center(p), lod))) * grow));

  float shown = max(texture(uMask, vec2(p.x / uView.x, 1.0 - p.y / uView.y)).r, burst(p));
  shown = shown * shown * (3.0 - 2.0 * shown);
  float k = dots(p, reach(1.0) * 1.08 * shown);
  vec4 sharp = photo(p, 0.0);
  // silhouette comes from the sharp cutout alpha, so print and photo share one exact outline
  float a = sharp.a * clamp(uIntro * 4.0, 0.0, 1.0);
  outColor = vec4(mix(print, sharp.rgb, k) * a, a);
}`;

export function initVeil(box = document.querySelector<HTMLElement>('[data-veil]')) {
  const img = box?.querySelector('img');
  if (!box || !img) return;
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return; // the plain photo stays

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src); gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  };
  const link = (frag: string) => {
    const v = compile(gl.VERTEX_SHADER, VERTEX), f = compile(gl.FRAGMENT_SHADER, frag), prog = gl.createProgram();
    if (!v || !f || !prog) return null;
    gl.attachShader(prog, v); gl.attachShader(prog, f); gl.bindAttribLocation(prog, 0, 'aPosition'); gl.linkProgram(prog);
    return gl.getProgramParameter(prog, gl.LINK_STATUS) ? prog : null;
  };
  const maskProg = link(MASK), viewProg = link(VIEW);
  if (!maskProg || !viewProg) return;
  const uni = (prog: WebGLProgram, names: string[]) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)]));
  const mu = uni(maskProg, ['uPrevious', 'uTexture', 'uView', 'uFrom', 'uTo', 'uRadius', 'uSoftness', 'uStrength', 'uFade']);
  const vu = uni(viewProg, ['uImage', 'uMask', 'uResolution', 'uView', 'uFrame', 'uDpr', 'uTexels', 'uCell', 'uAngle', 'uContrast', 'uBrightness', 'uIntro', 'uBurstWidth', 'uInk', 'uPaper', 'uBursts']);

  canvas.setAttribute('aria-hidden', 'true');
  box.append(canvas);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const floatMask = !!gl.getExtension('EXT_color_buffer_float');
  const imageTexture = gl.createTexture();
  const setTexParams = (min: number) => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  };
  type Mask = { texture: WebGLTexture; framebuffer: WebGLFramebuffer; width: number; height: number };
  const createMask = (width: number, height: number): Mask => {
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    if (floatMask) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    setTexParams(gl.LINEAR);
    const framebuffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { texture, framebuffer, width, height };
  };
  const destroyMask = (m: Mask) => { gl.deleteFramebuffer(m.framebuffer); gl.deleteTexture(m.texture); };
  let masks = [createMask(2, 2), createMask(2, 2)];

  const css = getComputedStyle(document.documentElement);
  const ink = hexToRgb(css.getPropertyValue('--c-accent')), paper = hexToRgb(css.getPropertyValue('--c-ground'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bursts: { x: number; y: number; start: number }[] = [];
  const burstData = new Float32Array(MAX_BURSTS * 4);
  const pointer = { x: 0, y: 0, inside: false, fresh: true };
  const brush = { x: 0, y: 0, px: 0, py: 0 };
  let image: HTMLImageElement | null = null, introStart = 0, presence = 0, trailUntil = 0;
  let width = 1, height = 1, dpr = 1, raf = 0, last = 0, visible = true, resizePending = true;

  const applyResize = () => {
    width = Math.max(1, box.clientWidth); height = Math.max(1, box.clientHeight);
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    const mw = Math.max(2, Math.round(width * MASK_SCALE)), mh = Math.max(2, Math.round(height * MASK_SCALE));
    if (mw !== masks[0].width || mh !== masks[0].height) { masks.forEach(destroyMask); masks = [createMask(mw, mh), createMask(mw, mh)]; }
  };

  const frame = (now: number) => {
    raf = 0;
    if (resizePending) { resizePending = false; applyResize(); }
    if (!visible || document.hidden) return;
    const dt = last ? Math.min(0.05, Math.max(0, (now - last) / 1000)) : 1 / 60;
    last = now;
    presence += ((pointer.inside ? 1 : 0) - presence) * (1 - Math.exp(-dt / 0.16));
    if (pointer.fresh) { brush.x = brush.px = pointer.x; brush.y = brush.py = pointer.y; pointer.fresh = false; }
    else { const f = 1 - Math.exp(-dt / 0.035); brush.x += (pointer.x - brush.x) * f; brush.y += (pointer.y - brush.y) * f; }

    burstData.fill(0);
    for (let i = bursts.length - 1; i >= 0; i--) if ((now - bursts[i].start) / 1000 >= BURST_SECONDS) bursts.splice(i, 1);
    bursts.forEach((b, i) => {
      const k = Math.max(0, (now - b.start) / 1000 / BURST_SECONDS);
      burstData.set([b.x, b.y, (Math.hypot(Math.max(b.x, width - b.x), Math.max(b.y, height - b.y)) + 80) * Math.sin((k * Math.PI) / 2), 1 - k ** 3], i * 4);
    });
    if (presence > 0.002) trailUntil = now + S.linger * 1000 + 200;

    // mask pass: reveal trail
    gl.bindFramebuffer(gl.FRAMEBUFFER, masks[1].framebuffer);
    gl.viewport(0, 0, masks[1].width, masks[1].height);
    gl.useProgram(maskProg);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, masks[0].texture);
    gl.uniform1i(mu.uPrevious, 0);
    gl.uniform2f(mu.uTexture, masks[1].width, masks[1].height);
    gl.uniform2f(mu.uView, width, height);
    gl.uniform2f(mu.uFrom, brush.px, brush.py);
    gl.uniform2f(mu.uTo, brush.x, brush.y);
    gl.uniform1f(mu.uRadius, S.revealRadius * (0.45 + 0.55 * presence));
    gl.uniform1f(mu.uSoftness, S.softness);
    gl.uniform1f(mu.uStrength, presence);
    gl.uniform1f(mu.uFade, Math.max(dt / S.linger, floatMask ? 0 : 1.5 / 255));
    gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    masks.reverse();
    brush.px = brush.x; brush.py = brush.y;

    // view pass: halftone print + reveal
    const [fx, fy, fw, fh] = image ? containRect(width, height, image.naturalWidth, image.naturalHeight) : [0, 0, width, height];
    const intro = !image ? 0 : reduce ? 1 : Math.min(1, Math.max(0, (now - introStart) / 1000 / INTRO_SECONDS));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(viewProg);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, imageTexture); gl.uniform1i(vu.uImage, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, masks[0].texture); gl.uniform1i(vu.uMask, 1);
    gl.uniform2f(vu.uResolution, canvas.width, canvas.height);
    gl.uniform2f(vu.uView, width, height);
    gl.uniform4f(vu.uFrame, fx, fy, fw, fh);
    gl.uniform1f(vu.uDpr, canvas.width / width);
    gl.uniform1f(vu.uTexels, image ? image.naturalWidth / fw : 1);
    gl.uniform1f(vu.uCell, width < 420 ? S.cellSmall : S.cell);
    gl.uniform1f(vu.uAngle, (S.angle * Math.PI) / 180);
    gl.uniform1f(vu.uContrast, S.contrast);
    gl.uniform1f(vu.uBrightness, S.brightness);
    gl.uniform1f(vu.uIntro, 1 - (1 - intro) ** 2);
    gl.uniform1f(vu.uBurstWidth, Math.max(60, S.revealRadius * 0.9));
    gl.uniform3fv(vu.uInk, ink); gl.uniform3fv(vu.uPaper, paper);
    gl.uniform4fv(vu.uBursts, burstData);
    gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
    if (image) box.classList.add('is-veiled');

    const busy = pointer.inside || presence > 0.002 || bursts.length > 0 || now < trailUntil || (image && intro < 1);
    if (busy) raf = requestAnimationFrame(frame); else last = 0;
  };
  const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };

  const start = () => {
    const src = new Image();
    src.decoding = 'async';
    src.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, imageTexture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
      setTexParams(gl.LINEAR_MIPMAP_LINEAR);
      image = src;
      // when the boot screen is up, print the dots after its wipe
      introStart = performance.now() + (document.querySelector('[data-boot]') ? 1100 : 0);
      wake();
    };
    src.src = img.currentSrc || img.src;
  };
  if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });

  const locate = (e: PointerEvent) => { const r = box.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; };
  const onMove = (e: PointerEvent) => { locate(e); if (!pointer.inside) { pointer.inside = true; pointer.fresh = true; } wake(); };
  const onLeave = () => { pointer.inside = false; wake(); };
  box.addEventListener('pointermove', onMove, { passive: true });
  box.addEventListener('pointerenter', onMove, { passive: true });
  box.addEventListener('pointerleave', onLeave, { passive: true });
  box.addEventListener('pointercancel', onLeave, { passive: true });
  box.addEventListener('pointerdown', (e) => {
    onMove(e);
    if (reduce || (e.pointerType === 'mouse' && e.button !== 0)) return;
    bursts.push({ x: pointer.x, y: pointer.y, start: performance.now() });
    if (bursts.length > MAX_BURSTS) bursts.shift();
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { last = 0; wake(); });
  new ResizeObserver(() => { resizePending = true; wake(); }).observe(box);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = 0; wake(); } }).observe(box);
}
