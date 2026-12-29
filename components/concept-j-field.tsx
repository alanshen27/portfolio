'use client'

import { useEffect, useRef } from 'react'

/**
 * The space behind concept J, drawn by one fragment shader at low resolution
 * and scaled up, with an ordered dither into four colour ramps.
 *
 * Most of it is open space with stars. The page marks the places where a cloud
 * of gas belongs (`data-cloud`): the cover, the sentence that opens each
 * chapter, and the end. A cloud is not faded in and out. It starts as a small
 * dense bud and opens outward like a flower while its place is held on the
 * screen, then leaves with the page. Two of the clouds have a black hole in
 * them, which gives off no light of its own: it is seen by the gas it hides
 * and bends. The page also marks where its text is (`data-dim`), and the gas
 * thins out there.
 */

// colour ramps from dark to light, as RGBA bytes
const hex = (...h: string[]) => h.flatMap((c) => [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16), 255])
export const RAMP_HEX = [
  ['0A0807', '062B36', '0E6E78', '34C3B8', 'C8FFF2'], // teal
  ['0A0807', '1B1140', '4B2A9E', '8E5BE8', 'DCC8FF'], // violet
  ['0A0807', '3A0E33', '9A1F6E', 'E8509A', 'FFC8DE'], // magenta
  ['0A0807', '0C1B4A', '2148B4', '5B93F5', 'D4E4FF'], // blue
]

export function bayer(n: number): number[] {
  let m = [0]
  let size = 1
  while (size < n) {
    const next = new Array(size * size * 4)
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const v = m[y * size + x] * 4
        next[y * size * 2 + x] = v
        next[y * size * 2 + x + size] = v + 2
        next[(y + size) * size * 2 + x] = v + 3
        next[(y + size) * size * 2 + x + size] = v + 1
      }
    m = next
    size *= 2
  }
  return m.map((v) => (v + 0.5) / (n * n))
}

/** A small seeded generator, so the sky is the same on every visit. */
function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A tiling cloud texture: five octaves of smooth noise. */
function cloudTex(size: number, rand: () => number) {
  const out = new Float32Array(size * size)
  let amp = 1
  let total = 0
  for (const n of [4, 8, 16, 32, 64]) {
    const g = new Float32Array(n * n)
    for (let i = 0; i < g.length; i++) g[i] = rand()
    const cell = size / n
    for (let y = 0; y < size; y++) {
      const gy = y / cell
      const y0 = gy | 0
      const y1 = (y0 + 1) % n
      let fy = gy - y0
      fy = fy * fy * (3 - 2 * fy)
      for (let x = 0; x < size; x++) {
        const gx = x / cell
        const x0 = gx | 0
        const x1 = (x0 + 1) % n
        let fx = gx - x0
        fx = fx * fx * (3 - 2 * fx)
        const top = g[y0 * n + x0] + (g[y0 * n + x1] - g[y0 * n + x0]) * fx
        const bot = g[y1 * n + x0] + (g[y1 * n + x1] - g[y1 * n + x0]) * fx
        out[y * size + x] += (top + (bot - top) * fy) * amp
      }
    }
    total += amp
    amp *= 0.5
  }
  const bytes = new Uint8Array(size * size)
  for (let i = 0; i < out.length; i++) bytes[i] = Math.round((out[i] / total) * 255)
  return bytes
}

/** How many screen pixels one pixel of the scene covers. */
export const cellSize = () => Math.max(3, window.innerWidth / 480)


const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uT;
uniform float uPage;   // how far the page has scrolled, in screens
uniform vec2 uPtr;
uniform vec4 uC[2];    // a cloud: centre x, y on screen, spread, gain
uniform vec4 uD[2];    // how far it has opened, its depth, its seed, how bright its core is
uniform vec2 uS[2];    // how far past its first size it reaches, and how far the page has moved on since it arrived
uniform vec4 uBox[4];  // where the page has text: left, right, top, bottom
uniform float uDim[4]; // how much the gas thins out there
uniform vec4 uBH;      // the black hole: centre x, y, size, visibility
uniform sampler2D uCloud;
uniform sampler2D uPal;
uniform sampler2D uBayer;

float samp(vec2 p) { return texture2D(uCloud, (p + 0.5) / 256.0).r; }
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float bayer(vec2 p) { return texture2D(uBayer, (floor(p) + 0.5) / 4.0).r; }

// One cloud: three sheets of gas at different depths, gathered around one place. Returns how bright
// the gas is at p, and in hue which of its colours it has there.
float cloud(vec2 p, vec4 c, vec4 d, vec2 sv, vec2 m, vec2 pp, out float hue) {
  float t = uT;
  float e = d.y;
  float reach = sv.x;
  // the sheets slide over each other as the page moves, the nearer ones faster
  float on = sv.y;
  vec2 so = d.z * vec2(53.0, 97.0);
  vec2 uv0 = (p - c.xy) * m;
  // The whole cloud is there from the start, small and dense, and it opens outward like a flower:
  // some directions run ahead of others, and by the end they have all arrived.
  vec2 dr = uv0 / max(length(uv0), 0.0001);
  float lead = samp(dr * 13.0 + so + 400.0) - 0.5;
  float gd = clamp(d.x + lead * 5.0 * d.x * (1.0 - d.x), 0.0, 1.0);
  uv0 /= mix(0.13, 1.0, gd * gd * (3.0 - 2.0 * gd));
  float r2 = dot(uv0, uv0);
  // growing further, it reaches out in tongues: more in some directions than in others
  float sp = c.z * (1.0 + (reach - 1.0) * (0.6 + 1.7 * lead));
  float edge = (uv0.x * uv0.x * 0.75 + uv0.y * uv0.y * 1.25) / (sp * sp) * 2.4;
  float env = exp(-edge);
  float zF = 1.0 / (1.0 + e * 0.6);
  float zM = 1.0 / (1.0 + e * 1.3);
  float zN = 1.0 / (1.0 + e * 2.6);
  float d1 = mod(t * 1.6, 256.0);
  float d2 = mod(t * 2.4, 256.0);
  // far sheet: broad and faint
  vec2 uv = uv0 * zF + pp * 0.03 + vec2(0.0, on * 0.02);
  float wx = samp(uv * 60.0 + so + vec2(d1 + 11.0, 40.0)) - 0.5;
  float far = max(0.0, (samp(uv * 100.0 + so + vec2(wx * 80.0, wx * 60.0 + 13.0)) - 0.3) / 0.36);
  // middle sheet: the bright body, lit from the core
  uv = uv0 * zM + pp * 0.08 + vec2(0.0, on * 0.05);
  float wy = samp(uv * 60.0 + so + vec2(90.0, 7.0 - d1)) - 0.5;
  vec2 mc = uv * 150.0 + so + vec2(wy * 90.0 + d1 + 70.0, wx * 90.0 + 31.0);
  float raw = samp(mc);
  float mid = clamp((raw * 0.7 + samp(uv * 300.0 + so + vec2(-d2, wy * 110.0 + 120.0)) * 0.3 + (samp(uv * 700.0 + vec2(wx * 160.0 + 60.0, d2 + 200.0)) - 0.5) * 0.34 * e - 0.3) / 0.36, 0.0, 1.0);
  // gas facing the core is bright, gas behind a thicker clump is in shadow
  float shade = clamp(0.85 + (raw - samp(mc - uv0 * (9.0 / (sqrt(r2) + 0.02)))) * 4.5, 0.3, 1.45);
  // near sheet: dark dust that blocks what is behind it
  uv = uv0 * zN + pp * 0.2 + vec2(0.0, on * 0.13);
  float dust = clamp((samp(uv * 85.0 + so + vec2(wy * 50.0 + 150.0 - d2, wx * 50.0 + 220.0)) - 0.5) / 0.22, 0.0, 1.0);
  // a cloud with a bright heart keeps the dust off it
  dust *= mix(1.0, smoothstep(0.02, 0.14, r2), min(d.w, 1.0));

  float body = mid * shade * env * 0.95;
  float a = far * 0.38 * env;
  a = a * (1.0 - 0.35 * mid) + body;
  // while it is opening, the gas at its leading edge is the brightest
  a *= 1.0 + 0.9 * (1.0 - gd) * exp(-(edge - 0.7) * (edge - 0.7) / 0.2);
  // Most of the gas stops short of white, so it keeps its colour. Only the thickest gas at the heart
  // of the cloud goes all the way.
  float top = 0.86 - 0.25 * e;
  a = min(a * c.w, top) + (1.0 - top) * smoothstep(0.5, 0.95, body * c.w) * exp(-r2 / 0.09) * d.w;
  // the dust only catches light where there is gas to light it
  a = a * (1.0 - 0.82 * dust) + dust * 0.05 * env * min(c.w * 1.5, 1.0);

  float hn = samp(uv0 * zM * 95.0 + so + vec2(wx * 40.0 + 200.0 + mod(t * 0.7, 256.0) + pp.x * 5.6, wy * 40.0 + 300.0 + pp.y * 5.6 + on * 3.5));
  // from teal through blue and violet to magenta, each with about as much of the cloud as the others
  hue = clamp((hn - 0.37) / 0.06, 0.0, 1.5) + clamp((hn - 0.46) / 0.09, 0.0, 1.5);
  return a;
}

void main() {
  vec2 fc = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 px = floor(fc);
  vec2 sc = fc / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 m = aspect > 1.0 ? vec2(aspect, 1.0) : vec2(1.0, 1.0 / aspect);
  float t = uT;
  vec2 pp = uPtr - 0.5;

  // ---------- black hole: it gives off nothing. It hides what is behind it and bends what is beside it ----------
  vec2 bg = sc;
  float shadow = 0.0;
  // how much of a point of light is seen here: none in the hole or in the dark it bends around itself
  float keep = 1.0;
  if (uBH.w > 0.002) {
    const float D = 40.0;
    const float TS = 0.0651;
    vec2 q = (sc - uBH.xy) * m / uBH.z;
    q.y = -q.y;
    float ql = length(q);
    float th = atan(ql * TS);
    float al = (cos(th * 0.5) / max(sin(th * 0.5), 0.001)) / D;
    vec2 qo = q / max(ql, 0.0001) * tan(max(th - al, -1.4)) / TS;
    if (ql < 7.6) {
      vec3 pos = vec3(0.0, 0.0, -D);
      vec3 dir = normalize(vec3(q * TS, 1.0));
      float bq = dot(pos, dir);
      float dd = bq * bq - (D * D - 400.0);
      if (dd > 0.0) pos += dir * (-bq - sqrt(dd));
      vec3 hh = cross(pos, dir);
      float h2 = dot(hh, hh);
      float cap = 0.0;
      float nearest = 99.0;
      for (int i = 0; i < 96; i++) {
        float r2 = dot(pos, pos);
        if (r2 < 1.0) { cap = 1.0; break; }
        if (r2 > 404.0 && dot(pos, dir) > 0.0) break;
        float r = sqrt(r2);
        nearest = min(nearest, r);
        float dt = 0.02 + 0.085 * r;
        dir -= 1.5 * h2 * pos / (r2 * r2 * r) * dt;
        pos += dir * dt;
      }
      vec2 qm = dir.z > 0.04 ? dir.xy / dir.z / TS : normalize(dir.xy + 0.00001) * 40.0;
      qo = mix(qm, qo, smoothstep(5.2, 7.6, ql));
      // light that only just escapes has been all the way round the hole: it is left out, so the edge is clean
      shadow = max(cap, 1.0 - smoothstep(1.52, 1.66, nearest));
    }
    // full bending close in, where it makes the ring; eased off further out so the clouds are not pulled into circles
    qo = mix(q, qo, 0.4 + 0.6 * (1.0 - smoothstep(1.6, 4.5, ql)));
    qo.y = -qo.y;
    bg = mix(sc, uBH.xy + qo * uBH.z / m, uBH.w);
    shadow *= uBH.w;
    // Light that passes close to the hole comes from far off to one side, where there is no gas, so
    // the hole looks about twice as wide as its shadow. A star there would read as a dot on the hole.
    keep = 1.0 - uBH.w * (1.0 - smoothstep(1.7, 2.5, ql));
  }

  // ---------- the gas: at most two clouds are near the screen at once ----------
  float a = 0.0;
  float hv = 1.0;
  if (uC[0].w > 0.001) a = cloud(bg, uC[0], uD[0], uS[0], m, pp, hv);
  if (uC[1].w > 0.001) {
    float h2;
    float a2 = cloud(bg, uC[1], uD[1], uS[1], m, pp, h2);
    // where they overlap a pixel takes the colour of one or the other, never a blend
    if (a2 > (a + a2) * bayer(px + vec2(3.0, 2.0))) hv = h2;
    a = a + a2 - a * a2;
  }

  // ---------- stars at three depths: the nearer ones are fewer and brighter, and slide past faster as the page moves ----------
  for (int j = 0; j < 3; j++) {
    float fj = float(j);
    vec2 sp = floor(bg * uRes + vec2(fj * 191.0, mod(uPage * uRes.y * (0.03 + 0.08 * fj * fj), 4096.0) + fj * 67.0));
    if (hash(sp + fj * 13.7) > 0.9989 + 0.00035 * fj) {
      float sb = hash(sp + 7.7);
      float b = ((0.16 + 0.3 * fj) + (0.3 + 0.1 * fj) * sb) * (0.6 + 0.4 * sin(t * 1.5 + sb * 40.0)) * keep;
      if (b > a) {
        a = b;
        // most stars are blue-white, and some are green or pink
        float sh = hash(sp + 3.1);
        hv = sh < 0.18 ? 0.0 : sh < 0.66 ? 1.0 : sh < 0.93 ? 2.0 : 3.0;
      }
    }
  }

  a *= 1.0 - shadow;

  // the gas thins out behind text
  float thin = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 b = uBox[i];
    thin = max(thin, uDim[i] * smoothstep(b.x - 0.1, b.x + 0.06, sc.x) * (1.0 - smoothstep(b.y - 0.06, b.y + 0.1, sc.x)) * smoothstep(b.z - 0.12, b.z + 0.06, sc.y) * (1.0 - smoothstep(b.w - 0.06, b.w + 0.12, sc.y)));
  }
  a *= 1.0 - thin;

  // a shooting star every few seconds; it keeps clear of the text, and it is not seen across a black hole
  float sT = mod(t, 6.5) / 0.9;
  if (sT < 1.0) {
    float seed = floor(t / 6.5);
    vec2 s0 = vec2(fract(seed * 0.618) * 0.8 + 0.1 + sT * 0.28, fract(seed * 0.377) * 0.5 + sT * 0.16);
    vec2 d = vec2(sc.x - s0.x, (sc.y - s0.y) / aspect);
    float along = -(d.x * 0.868 + d.y * 0.496);
    float off = d.x * 0.496 - d.y * 0.868;
    if (along > 0.0 && along < 0.16 && abs(off) < 0.004) a += (1.0 - along / 0.16) * (1.0 - sT) * 0.9 * (1.0 - min(1.0, thin * 2.5)) * keep;
  }

  a = clamp(a, 0.0, 1.0);
  float lv = a * 4.0;
  float li = floor(lv);
  if (li < 4.0 && lv - li > bayer(px)) li += 1.0;
  float ri = floor(hv);
  if (ri < 3.0 && hv - ri > bayer(px + vec2(2.0, 1.0))) ri += 1.0;
  // the colours are counted in the order they sit beside each other: teal, blue, violet, magenta
  float row = ri < 0.5 ? 0.0 : ri < 1.5 ? 3.0 : ri < 2.5 ? 1.0 : 2.0;
  gl_FragColor = texture2D(uPal, vec2((li + 0.5) / 5.0, (row + 0.5) / 4.0));
}
`

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
const smooth = (a: number, b: number, x: number) => {
  const k = clamp((x - a) / (b - a), 0, 1)
  return k * k * (3 - 2 * k)
}

type Sky = {
  /** where its centre is on the screen: on a wide screen, then on a tall one */
  x: [number, number]
  y: [number, number]
  spread: number
  gain: number
  /** how bright its heart is: none for a cloud with a black hole in it */
  core: number
  /** which part of the gas it is made of */
  seed: number
  /** `cover` is there from the start and stays until the first sentence has been read; `end` opens as the page runs out */
  kind?: 'cover' | 'end'
  /** a black hole sits in the middle of it */
  hole?: boolean
}

/** The clouds, by the name the page gives their place. */
const SKY: Record<string, Sky> = {
  cover: { x: [0.62, 0.5], y: [0.46, 0.38], spread: 0.72, gain: 1.15, core: 1, seed: 0, kind: 'cover' },
  projects: { x: [0.3, 0.5], y: [0.5, 0.3], spread: 0.74, gain: 1.15, core: 1, seed: 11 },
  research: { x: [0.74, 0.5], y: [0.5, 0.3], spread: 0.7, gain: 1.2, core: 0, seed: 27, hole: true },
  away: { x: [0.3, 0.5], y: [0.5, 0.3], spread: 0.74, gain: 1.15, core: 1, seed: 3 },
  end: { x: [0.62, 0.5], y: [0.46, 0.4], spread: 0.72, gain: 1.15, core: 0, seed: 0, kind: 'end', hole: true },
}
// the clouds are further away than the page, so they move more slowly than it does
const FAR = 0.7
// how much further out the first cloud reaches by the time the first sentence has been read
const SWELL = 0.4

export function Field() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const root = canvas.parentElement!
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false })
    if (!gl) {
      canvas.style.display = 'none'
      return
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const locked = new URLSearchParams(window.location.search).get('q') === 'full'

    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog))
      canvas.style.display = 'none'
      return
    }
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const tex = (unit: number, name: string, w: number, h: number, format: number, data: Uint8Array, filter: number, wrap: number) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
      gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, format, gl.UNSIGNED_BYTE, data)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
      gl.uniform1i(gl.getUniformLocation(prog, name), unit)
    }
    const rand = seeded(Number(new URLSearchParams(window.location.search).get('seed')) || 2)
    tex(0, 'uCloud', 256, 256, gl.LUMINANCE, cloudTex(256, rand), gl.LINEAR, gl.REPEAT)
    tex(1, 'uPal', 5, 4, gl.RGBA, new Uint8Array(RAMP_HEX.flatMap((r) => hex(...r))), gl.NEAREST, gl.CLAMP_TO_EDGE)
    tex(2, 'uBayer', 4, 4, gl.LUMINANCE, new Uint8Array(bayer(4).map((v) => Math.round(v * 255))), gl.NEAREST, gl.REPEAT)

    const U = (n: string) => gl.getUniformLocation(prog, n)
    const uRes = U('uRes')
    const uT = U('uT')
    const uPage = U('uPage')
    const uPtr = U('uPtr')
    const uC = U('uC')
    const uD = U('uD')
    const uS = U('uS')
    const uBox = U('uBox')
    const uDim = U('uDim')
    const uBH = U('uBH')

    let W = 0
    let H = 0
    let coarse = 1
    const size = () => {
      const scale = cellSize() * coarse
      W = Math.ceil(window.innerWidth / scale)
      H = Math.ceil(window.innerHeight / scale)
      canvas.width = W
      canvas.height = H
      gl.viewport(0, 0, W, H)
    }
    size()

    const places = Array.from(root.querySelectorAll<HTMLElement>('[data-cloud]'))
      .map((el) => ({ el, sky: SKY[el.dataset.cloud ?? ''] }))
      .filter((p) => p.sky)
    const texts = Array.from(root.querySelectorAll<HTMLElement>('[data-dim]'))
    const cl = new Float32Array(8)
    const dl = new Float32Array(8)
    const sl = new Float32Array(4)
    const boxes = new Float32Array(16)
    const dims = new Float32Array(4)
    const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    let raf = 0
    let t0 = 0
    let lastT = 0
    let lastY = -1
    let slow = 0
    let frames = 0
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      const y = window.scrollY
      // thirty frames a second is plenty for drifting gas; keep up with scrolling when there is some
      if (now - lastT < 30 && y === lastY && lastT) return
      // on a machine that cannot keep up, draw coarser instead of stuttering
      if (!locked && lastT && frames < 90) {
        frames++
        if (now - lastT > 55) slow++
        if (frames === 90 && slow > 45 && coarse < 2) {
          coarse *= 1.4
          frames = 0
          slow = 0
          size()
        }
      }
      lastT = now
      lastY = y
      if (!t0) t0 = now
      const vh = window.innerHeight
      const vw = window.innerWidth
      const t = reduce ? 0 : now / 1000
      ptr.x += (ptr.tx - ptr.x) * 0.04
      ptr.y += (ptr.ty - ptr.y) * 0.04
      const tall = vw > vh ? 0 : 1
      const max = document.documentElement.scrollHeight - vh
      const left = max > 0 ? (max - y) / vh : 0
      // the first cloud opens when the page does
      const born = reduce ? 1 : Math.min(1, (now - t0) / 2600)

      // Where each cloud is, and how far it has opened. k is how many screens its place is below the
      // middle of the screen.
      const near: { sky: Sky; k: number; grow: number; size: number; depth: number; on: number }[] = []
      for (const p of places) {
        const s = p.sky
        let k: number
        let grow: number
        let big = 1
        let depth: number
        // how far the page has moved on since the cloud came to its place
        let on: number
        if (s.kind === 'end') {
          if (left > 2.4) continue
          k = left
          on = -left
          grow = 1 - smooth(0.05, 1.3, left)
          depth = 0.2 + 0.45 * smooth(0, 1.3, left)
        } else {
          const r = p.el.getBoundingClientRect()
          k = (r.top + r.height / 2 - vh / 2) / vh
          if (k < -2.4 || (s.kind !== 'cover' && k > 2.4)) continue
          // its place stays put for a while; `o` is the stretch of page it stays put in
          const o = p.el.parentElement!.getBoundingClientRect()
          on = s.kind === 'cover' ? y / vh : -o.top / vh
          if (s.kind === 'cover') {
            // on the cover it is already in its place, and it stays there until its sentence has been read
            const rem = Math.max(0, (o.bottom - vh) / vh)
            const done = y > 0 ? y / vh / (y / vh + rem) : 0
            k = Math.min(0, k)
            grow = 0.14 + 0.86 * born
            if (!reduce) big = 1 + SWELL * smooth(0, 1, done)
            depth = 0.45 * smooth(0, 1, done) + 0.3 * smooth(0, 1.6, -k)
          } else {
            // a bud while it comes up the screen, then it opens over the first half screen that its place is held there
            grow = 0.22 * smooth(0.03, 1, (vh - o.top) / vh) + 0.78 * smooth(-0.05, 0.55, -o.top / vh)
            depth = 0.6 - 0.4 * grow + 0.3 * smooth(0, 1.6, -k)
          }
        }
        if (reduce) {
          grow = 1
          depth = 0.2
        }
        if (grow > 0) near.push({ sky: s, k, grow, size: big, depth, on })
      }
      near.sort((a, b) => Math.abs(a.k) - Math.abs(b.k))
      cl.fill(0)
      dl.fill(0)
      let hole: (typeof near)[number] | null = null
      for (let i = 0; i < 2 && i < near.length; i++) {
        const c = near[i]
        // a bud comes out of nothing quickly, as a point of light
        const lit = smooth(0, 0.07, c.grow)
        cl[i * 4] = c.sky.x[tall] + (ptr.x - 0.5) * 0.04
        cl[i * 4 + 1] = c.sky.y[tall] + c.k * FAR + (ptr.y - 0.5) * 0.04
        cl[i * 4 + 2] = c.sky.spread
        cl[i * 4 + 3] = c.sky.gain * lit
        dl[i * 4] = c.grow
        dl[i * 4 + 1] = c.depth
        dl[i * 4 + 2] = c.sky.seed
        dl[i * 4 + 3] = c.sky.core * lit
        sl[i * 2] = c.size
        sl[i * 2 + 1] = c.on
        if (c.sky.hole) hole = c
      }

      gl.uniform2f(uRes, W, H)
      gl.uniform1f(uT, t)
      gl.uniform1f(uPage, y / vh)
      gl.uniform2f(uPtr, ptr.x, ptr.y)
      gl.uniform4fv(uC, cl)
      gl.uniform4fv(uD, dl)
      gl.uniform2fv(uS, sl)

      // where the text is: the gas thins out behind it, less so behind the large type of an opening sentence
      let n = 0
      boxes.fill(9)
      dims.fill(0)
      for (const el of texts) {
        if (n > 3) break
        const r = el.getBoundingClientRect()
        if (!r.width || r.bottom < -vh * 0.2 || r.top > vh * 1.2) continue
        boxes[n * 4] = r.left / vw - 0.03
        boxes[n * 4 + 1] = r.right / vw + 0.03
        boxes[n * 4 + 2] = r.top / vh - 0.03
        boxes[n * 4 + 3] = r.bottom / vh + 0.03
        dims[n] = el.dataset.dim === 'soft' ? 0.42 : 0.78
        n++
      }
      gl.uniform4fv(uBox, boxes)
      gl.uniform1fv(uDim, dims)

      // A black hole is only seen against gas, so it opens with its cloud: there is none in the bud, and
      // it is full size once the cloud is.
      const wide = hole ? smooth(0.2, 0.9, hole.grow) : 0
      if (hole && wide > 0.03) {
        gl.uniform4f(uBH, hole.sky.x[tall] + (ptr.x - 0.5) * 0.04, hole.sky.y[tall] + hole.k * FAR + (ptr.y - 0.5) * 0.04, (tall ? 0.042 : 0.05) * wide, 1 - smooth(1.7, 2.4, Math.abs(hole.k)))
      } else gl.uniform4f(uBH, 0, 0, 1, 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    raf = requestAnimationFrame(draw)
    const move = (ev: PointerEvent) => {
      ptr.tx = ev.clientX / window.innerWidth
      ptr.ty = ev.clientY / window.innerHeight
    }
    const vis = () => {
      cancelAnimationFrame(raf)
      lastT = 0
      if (!document.hidden) raf = requestAnimationFrame(draw)
    }
    const lost = (ev: Event) => {
      ev.preventDefault()
      cancelAnimationFrame(raf)
    }
    window.addEventListener('resize', size)
    window.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', vis)
    canvas.addEventListener('webglcontextlost', lost)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', vis)
      canvas.removeEventListener('webglcontextlost', lost)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" style={{ imageRendering: 'pixelated' }} />
}
