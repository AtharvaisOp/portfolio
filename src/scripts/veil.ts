// Dither veil on the hero cutout: the photo is drawn as 1-bit Floyd–Steinberg dots and the pointer reveals the real
// photo, which then knits back into dither. Ported from React Bits "DitherVeil" (MIT) to vanilla TS, cut to what the
// hero uses: duotone, Floyd (Bayer fallback), reveal trail, click burst, intro. Keeps the cutout's transparency.
// The <img> stays in the DOM (alt text, LCP, no-WebGL fallback) and is only hidden once the canvas has drawn.
import { Mesh, Program, Renderer, RenderTarget, Texture, Triangle } from 'ogl';

const FLOYD: [number, number, number][] = [[1, 0, 7 / 16], [-1, 1, 3 / 16], [0, 1, 5 / 16], [1, 1, 1 / 16]];
const MASK_SCALE = 0.5, MAX_BURSTS = 4, BURST_SECONDS = 1.2, HOLD = 1.6, INTRO_MS = 1100;
const S = { pixelSize: 2, contrast: 1.15, brightness: 0.1, revealRadius: 160, softness: 0.6, linger: 1 };

export const hexToRgb = (hex: string): [number, number, number] => {
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const n = parseInt(h.slice(0, 6), 16);
  return Number.isNaN(n) ? [0, 0, 0] : [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

// 1-bit serpentine Floyd–Steinberg on luminance; alpha passes through so the cutout keeps its shape.
export const diffuse = (px: Uint8ClampedArray, cols: number, rows: number, grade: (v: number) => number) => {
  const v = new Float32Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) v[i] = grade((0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255);
  const out = new Uint8Array(cols * rows * 4);
  for (let y = 0; y < rows; y++) {
    const dir = y & 1 ? -1 : 1;
    for (let i = 0; i < cols; i++) {
      const x = dir > 0 ? i : cols - 1 - i, p = y * cols + x;
      const q = v[p] >= 0.5 ? 1 : 0, err = v[p] - q;
      out[p * 4] = out[p * 4 + 1] = out[p * 4 + 2] = q * 255;
      out[p * 4 + 3] = px[p * 4 + 3];
      for (const [kx, ky, w] of FLOYD) {
        const nx = x + kx * dir, ny = y + ky;
        if (nx >= 0 && nx < cols && ny < rows) v[ny * cols + nx] += err * w;
      }
    }
  }
  return out;
};

const vertex = `#version 300 es
in vec2 position; in vec2 uv; out vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }`;

const maskFragment = `#version 300 es
precision highp float;
uniform sampler2D tPrev; uniform vec2 uSize, uFrom, uTo;
uniform float uRadius, uSoftness, uStrength, uFade, uHold;
in vec2 vUv; out vec4 fragColor;
float seg(vec2 p, vec2 a, vec2 b){ vec2 ab = b - a; float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0); return length(p - a - ab * h); }
void main(){
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float trail = max(texture(tPrev, vUv).r - uFade, 0.0);
  float band = max(uRadius * uSoftness, 1.0) * uHold;
  trail = max(trail, clamp((uRadius - seg(p, uFrom, uTo)) / band, 0.0, 1.0) * uStrength);
  fragColor = vec4(trail, 0.0, 0.0, 1.0);
}`;

const viewFragment = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D tImage, tMask, tDiffused;
uniform vec2 uResolution, uCover, uSize;
uniform float uLod, uCell, uContrast, uBrightness, uIntro, uHold, uBurstWidth;
uniform int uDiffused;
uniform vec3 uInk, uPaper;
uniform vec4 uBursts[4];
in vec2 vUv; out vec4 fragColor;
float bayer(vec2 cell){
  ivec2 p = ivec2(mod(cell, 8.0)); int v = p.x ^ p.y;
  int m = ((v & 1) << 5) | ((p.y & 1) << 4) | ((v & 2) << 2) | ((p.y & 2) << 1) | ((v & 4) >> 1) | ((p.y & 4) >> 2);
  return (float(m) + 0.5) / 64.0;
}
vec2 imageUv(vec2 uv){ return (uv - 0.5) * uCover + 0.5; }
float within(vec2 p){ vec2 s = step(vec2(0.0), p) * step(p, vec2(1.0)); return s.x * s.y; }
float grade(float c){ return pow(clamp((c - 0.5) * uContrast + 0.5 + uBrightness, 0.0, 1.0), 1.6); }
float shockwave(vec2 p){
  float value = 0.0;
  for (int i = 0; i < 4; i++){
    vec4 b = uBursts[i]; if (b.w <= 0.0) continue;
    float o = distance(p, b.xy) - b.z;
    float edge = o > 0.0 ? o / (uBurstWidth * 0.35) : -o / uBurstWidth;
    value = max(value, clamp(1.0 - edge, 0.0, 1.0) * b.w);
  }
  return value;
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 cell = floor(px / uCell);
  vec2 cellUv = vec2((cell.x + 0.5) * uCell / uResolution.x, 1.0 - (cell.y + 0.5) * uCell / uResolution.y);
  vec2 sUv = imageUv(cellUv);
  float framed = within(sUv);
  vec4 src = textureLod(tImage, sUv, uLod);
  float level, dotA;
  if (uDiffused == 1) { vec4 d = texelFetch(tDiffused, ivec2(cell), 0); level = d.r; dotA = d.a; }
  else { level = step(bayer(cell), grade(dot(src.rgb, vec3(0.2126, 0.7152, 0.0722)))); dotA = src.a; }
  vec3 dither = mix(uInk, uPaper, level);
  float ditherA = step(0.5, dotA) * framed;

  vec2 pUv = imageUv(vUv);
  vec4 photo = texture(tImage, pUv);
  float photoA = photo.a * within(pUv);

  vec2 point = vec2(cellUv.x, 1.0 - cellUv.y) * uSize;
  float shown = max(clamp(texture(tMask, cellUv).r * uHold, 0.0, 1.0), shockwave(point));
  float reveal = step(bayer(cell.yx), shown);
  vec3 color = mix(dither, photo.rgb, reveal);
  float alpha = mix(ditherA, photoA, reveal);

  vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
  float spread = length((cellUv - 0.5) * aspect) / length(aspect * 0.5);
  float appear = step(spread * 0.72 + bayer(cell + vec2(3.0, 5.0)) * 0.28, uIntro * 1.001);
  fragColor = vec4(color, alpha * appear);
}`;

const fitScale = (w: number, h: number, iw: number, ih: number): [number, number] => {
  const r = w / h / (iw / ih);
  return r > 1 ? [r, 1] : [1, 1 / r]; // contain
};

export function initVeil(box = document.querySelector<HTMLElement>('[data-veil]')) {
  const img = box?.querySelector('img');
  if (!box || !img) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer: Renderer;
  try {
    renderer = new Renderer({ dpr: Math.min(devicePixelRatio || 1, 2), alpha: true, antialias: false });
    if (!renderer.isWebgl2) return; // shaders are GLSL 3.00; the plain photo stays
  } catch { return; }
  const gl = renderer.gl, canvas = gl.canvas as HTMLCanvasElement;
  canvas.setAttribute('aria-hidden', 'true');
  box.append(canvas);

  const css = getComputedStyle(document.documentElement);
  const ink = hexToRgb(css.getPropertyValue('--c-ground')), paper = hexToRgb(css.getPropertyValue('--c-ink'));
  const floatMask = !!renderer.getExtension('EXT_color_buffer_float');
  const geometry = new Triangle(gl);
  const imageTexture = new Texture(gl, { minFilter: gl.LINEAR_MIPMAP_LINEAR, magFilter: gl.LINEAR });
  const diffusedTexture = new Texture(gl, { image: new Uint8Array(4), width: 1, height: 1, generateMipmaps: false, flipY: false, minFilter: gl.NEAREST, magFilter: gl.NEAREST });
  const createMask = (w: number, h: number) => new RenderTarget(gl, {
    width: w, height: h, depth: false,
    type: floatMask ? (gl as WebGL2RenderingContext).HALF_FLOAT : gl.UNSIGNED_BYTE,
    internalFormat: floatMask ? (gl as WebGL2RenderingContext).RGBA16F : gl.RGBA,
    minFilter: gl.LINEAR, magFilter: gl.LINEAR,
  });
  const destroyMask = (t: RenderTarget) => { gl.deleteFramebuffer(t.buffer); gl.deleteTexture(t.texture.texture); };
  let masks = [createMask(2, 2), createMask(2, 2)];

  const mu = {
    tPrev: { value: masks[0].texture }, uSize: { value: [1, 1] }, uFrom: { value: [0, 0] }, uTo: { value: [0, 0] },
    uRadius: { value: 1 }, uSoftness: { value: S.softness }, uStrength: { value: 0 }, uFade: { value: 1 }, uHold: { value: HOLD },
  };
  const vu = {
    tImage: { value: imageTexture }, tMask: { value: masks[0].texture }, tDiffused: { value: diffusedTexture },
    uResolution: { value: [1, 1] }, uCover: { value: [1, 1] }, uSize: { value: [1, 1] }, uLod: { value: 0 }, uCell: { value: 3 },
    uContrast: { value: S.contrast }, uBrightness: { value: S.brightness }, uIntro: { value: 0 }, uHold: { value: HOLD },
    uBurstWidth: { value: 60 }, uDiffused: { value: 0 }, uInk: { value: ink }, uPaper: { value: paper },
    uBursts: { value: new Array(MAX_BURSTS * 4).fill(0) },
  };
  const prog = (fragment: string, uniforms: Record<string, unknown>) =>
    new Program(gl, { vertex, fragment, uniforms, depthTest: false, depthWrite: false, transparent: false });
  const maskMesh = new Mesh(gl, { geometry, program: prog(maskFragment, mu) });
  const viewMesh = new Mesh(gl, { geometry, program: prog(viewFragment, vu) });
  const sampler = document.createElement('canvas');
  const sctx = sampler.getContext('2d', { willReadFrequently: true });

  let image: HTMLImageElement | null = null, introStart = 0, diffusedKey = '', w = 1, h = 1;
  let visible = true, raf = 0, last = performance.now(), trailUntil = 0, presence = 0, resizePending = true;
  const pointer = { x: 0, y: 0, inside: false, fresh: true };
  const brush = { x: 0, y: 0, px: 0, py: 0 };
  const bursts: { x: number; y: number; start: number }[] = [];

  const applyLayout = () => {
    w = Math.max(1, box.clientWidth); h = Math.max(1, box.clientHeight);
    renderer.setSize(w, h);
    vu.uResolution.value = [canvas.width, canvas.height];
    mu.uSize.value = vu.uSize.value = [w, h];
    const mw = Math.max(2, Math.round(w * MASK_SCALE)), mh = Math.max(2, Math.round(h * MASK_SCALE));
    if (mw !== masks[0].width || mh !== masks[0].height) { masks.forEach(destroyMask); masks = [createMask(mw, mh), createMask(mw, mh)]; }
  };

  const updateDiffusion = (cell: number) => {
    if (!image || !sctx) return;
    const cols = Math.ceil(canvas.width / cell), rows = Math.ceil(canvas.height / cell);
    const key = `${cols}|${rows}|${canvas.width}|${canvas.height}`;
    if (key === diffusedKey) return;
    diffusedKey = key;
    const [cx, cy] = vu.uCover.value, iw = image.naturalWidth, ih = image.naturalHeight;
    sampler.width = cols; sampler.height = rows;
    sctx.imageSmoothingQuality = 'high';
    sctx.clearRect(0, 0, cols, rows);
    const sx = (0.5 - 0.5 * cx) * iw, sy = (0.5 - 0.5 * cy) * ih;
    const sw = ((cols * cell) / canvas.width) * cx * iw, sh = ((rows * cell) / canvas.height) * cy * ih;
    const x0 = Math.max(sx, 0), y0 = Math.max(sy, 0), x1 = Math.min(sx + sw, iw), y1 = Math.min(sy + sh, ih);
    if (x1 > x0 && y1 > y0) sctx.drawImage(image, x0, y0, x1 - x0, y1 - y0, ((x0 - sx) / sw) * cols, ((y0 - sy) / sh) * rows, ((x1 - x0) / sw) * cols, ((y1 - y0) / sh) * rows);
    const grade = (v: number) => Math.pow(Math.min(1, Math.max(0, (v - 0.5) * S.contrast + 0.5 + S.brightness)), 1.6);
    diffusedTexture.image = diffuse(sctx.getImageData(0, 0, cols, rows).data, cols, rows, grade);
    diffusedTexture.width = cols; diffusedTexture.height = rows; diffusedTexture.needsUpdate = true;
  };

  let diffusionBlocked = false;
  const frame = (now: number) => {
    raf = 0;
    if (resizePending) { resizePending = false; applyLayout(); }
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    presence += ((pointer.inside ? 1 : 0) - presence) * (1 - Math.exp(-dt / 0.16));
    if (pointer.fresh) { brush.x = brush.px = pointer.x; brush.y = brush.py = pointer.y; pointer.fresh = false; }
    else { const f = 1 - Math.exp(-dt / 0.035); brush.x += (pointer.x - brush.x) * f; brush.y += (pointer.y - brush.y) * f; }

    const bd = vu.uBursts.value; bd.fill(0);
    for (let i = bursts.length - 1; i >= 0; i--) if ((now - bursts[i].start) / 1000 >= BURST_SECONDS) bursts.splice(i, 1);
    bursts.forEach((b, i) => {
      const k = Math.max(0, (now - b.start) / 1000 / BURST_SECONDS);
      const reach = Math.hypot(Math.max(b.x, w - b.x), Math.max(b.y, h - b.y)) + vu.uBurstWidth.value;
      bd[i * 4] = b.x; bd[i * 4 + 1] = b.y; bd[i * 4 + 2] = reach * Math.sin((k * Math.PI) / 2); bd[i * 4 + 3] = 1 - k ** 3;
    });
    if (presence > 0.002) trailUntil = now + S.linger * 1000 + 150;

    mu.tPrev.value = masks[0].texture;
    mu.uFrom.value = [brush.px, brush.py]; mu.uTo.value = [brush.x, brush.y];
    mu.uRadius.value = S.revealRadius * (0.45 + 0.55 * presence);
    mu.uStrength.value = presence;
    mu.uFade.value = Math.max(dt / S.linger, floatMask ? 0 : 1.5 / 255);
    vu.uBurstWidth.value = Math.max(60, S.revealRadius * 0.9);
    renderer.render({ scene: maskMesh, target: masks[1] });
    masks.reverse();
    brush.px = brush.x; brush.py = brush.y;

    const cell = Math.max(1, Math.round((w < 420 ? 1.5 : S.pixelSize) * renderer.dpr)); // finer dots on a small portrait
    if (image) vu.uCover.value = fitScale(canvas.width, canvas.height, image.naturalWidth, image.naturalHeight);
    vu.uDiffused.value = 0;
    if (image && !diffusionBlocked) {
      try { updateDiffusion(cell); vu.uDiffused.value = 1; } catch { diffusionBlocked = true; }
    }
    const tpp = image ? (vu.uCover.value[0] * image.naturalWidth) / canvas.width : 1;
    vu.tMask.value = masks[0].texture;
    vu.uCell.value = cell;
    vu.uLod.value = Math.log2(Math.max(cell * tpp, 1));
    const intro = !image ? 0 : reduced ? 1 : Math.min(1, Math.max(0, (now - introStart) / INTRO_MS));
    vu.uIntro.value = 1 - (1 - intro) ** 2;
    renderer.render({ scene: viewMesh });
    if (image) box.classList.add('is-veiled');

    const busy = pointer.inside || presence > 0.002 || bursts.length > 0 || now < trailUntil || (image && intro < 1);
    if (busy && visible) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  const start = () => {
    const src = new Image();
    src.decoding = 'async';
    src.onload = () => {
      image = src; imageTexture.image = src;
      // when the boot screen is up, start the dot-in after its wipe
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
    if (reduced || (e.pointerType === 'mouse' && e.button !== 0)) return;
    bursts.push({ x: pointer.x, y: pointer.y, start: performance.now() });
    if (bursts.length > MAX_BURSTS) bursts.shift();
  }, { passive: true });
  new ResizeObserver(() => { resizePending = true; diffusedKey = ''; wake(); }).observe(box);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(box);
}
