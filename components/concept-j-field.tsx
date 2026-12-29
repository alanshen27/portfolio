'use client'

import { useEffect, useRef } from 'react'

/**
 * The space behind concept J, drawn by one fragment shader at low resolution
 * and scaled up, with an ordered dither into four colour ramps.
 *
 * Everything in it is made of the same gas: the nebula on the cover, the thin
 * clouds you fly through further down, the black hole (which bends the clouds
 * behind it) and the supernova shell. The page tells it where its sections and
 * its two open "windows" are, so the gas thins out behind text.
 */

// colour ramps from dark to light, as RGBA bytes
const hex = (...h: string[]) => h.flatMap((c) => [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16), 255])
export const RAMP_HEX = [
  ['0A0807', '062B36', '0E6E78', '34C3B8', 'C8FFF2'], // teal
  ['0A0807', '1B1140', '4B2A9E', '8E5BE8', 'DCC8FF'], // violet
  ['0A0807', '3A0E33', '9A1F6E', 'E8509A', 'FFC8DE'], // magenta
  ['0A0807', '3D1C06', 'A8501A', 'F0A03C', 'FFE9B0'], // gold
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
uniform vec3 uCam;   // cover progress, end progress, scroll in screens
uniform vec2 uPtr;
uniform vec2 uAt;    // where the gas is gathered, on screen
uniform vec3 uNeb;   // spread, gain, core
uniform vec4 uCol;   // text column: left, right, feather, how much to dim
uniform vec2 uSpan[3];
uniform vec4 uBH;    // centre x, y, shadow radius, visibility
uniform vec3 uBHo;   // tilt, roll, brightness
uniform vec4 uSN;    // centre x, y, radius, visibility
uniform vec2 uSNo;   // turn, growth
uniform sampler2D uCloud;
uniform sampler2D uNoise;
uniform sampler2D uPal;
uniform sampler2D uBayer;

float samp(vec2 p) { return texture2D(uCloud, (p + 0.5) / 256.0).r; }
float n3(vec3 x) {
  vec3 p = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  vec2 uv = p.xy + vec2(37.0, 17.0) * p.z + f.xy;
  vec2 rg = texture2D(uNoise, (uv + 0.5) / 256.0).yx;
  return mix(rg.x, rg.y, f.z);
}
float ridge(float n) { float r = 1.0 - abs(2.0 * n - 1.0); return r * r * r; }
float thin(float n) { n -= 0.5; return exp(-n * n / 0.0014); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float bayer(vec2 p) { return texture2D(uBayer, (floor(p) + 0.5) / 4.0).r; }

void main() {
  vec2 fc = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 px = floor(fc);
  vec2 sc = fc / uRes;
  float aspect = uRes.x / uRes.y;
  bool wide = aspect > 1.0;
  vec2 m = wide ? vec2(aspect, 1.0) : vec2(1.0, 1.0 / aspect);
  float t = uT;
  float e = uCam.x;
  float page = uCam.z;
  vec2 pp = uPtr - 0.5;

  // ---------- black hole: bends everything behind it ----------
  vec2 bg = sc;
  float shadow = 0.0;
  float dE = 0.0;
  float dA = 0.0;
  float dH = 0.0;
  float cavity = 1.0;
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
      float ci = cos(uBHo.x);
      vec3 N = vec3(-sin(uBHo.y) * ci, cos(uBHo.y) * ci, -sin(uBHo.x));
      vec3 e1 = normalize(vec3(N.y, -N.x, 0.0));
      vec3 e2 = cross(N, e1);
      float ta = mod(t, 16.0);
      float tb = mod(t + 8.0, 16.0);
      float wb = abs(1.0 - ta / 8.0);
      float cap = 0.0;
      for (int i = 0; i < 96; i++) {
        float r2 = dot(pos, pos);
        if (r2 < 1.0) { cap = 1.0; break; }
        if (r2 > 404.0 && dot(pos, dir) > 0.0) break;
        float r = sqrt(r2);
        float dt = 0.02 + 0.085 * r;
        dir -= 1.5 * h2 * pos / (r2 * r2 * r) * dt;
        vec3 np = pos + dir * dt;
        float s0 = dot(pos, N);
        float s1 = dot(np, N);
        if (s0 * s1 < 0.0) {
          vec3 P = mix(pos, np, s0 / (s0 - s1));
          float rd = length(P);
          if (rd > 2.6 && rd < 19.0) {
            float ang = atan(dot(P, e2), dot(P, e1)) * 40.7437;
            float om = 0.5 * pow(3.0 / rd, 1.5) * 40.7437;
            float na = samp(vec2(ang - om * (ta + 9.0), rd * 16.0 + 3.0));
            float nb = samp(vec2(ang - om * (tb + 9.0) + 77.0, rd * 16.0 + 131.0));
            float n = mix(na, nb, wb);
            // dense and hot near the hole, thinning into loose streamers further out
            float out_ = smoothstep(5.0, 19.0, rd);
            float prof = smoothstep(2.6, 3.4, rd) * (1.0 - smoothstep(10.0, 19.0, rd));
            float gas = smoothstep(0.3 + 0.16 * out_, 0.62 + 0.06 * out_, n);
            vec3 vd = normalize(cross(N, P));
            float beta = sqrt(0.5 / rd);
            float dop = sqrt(1.0 - beta * beta) / (1.0 - beta * dot(vd, -normalize(dir)));
            float E = prof * (0.26 * (1.0 - out_) + 1.0 * gas) * pow(3.0 / rd, 0.6) * pow(dop, 1.5) * uBHo.z;
            float a1 = clamp(prof * (0.45 * (1.0 - out_) + 0.75 * gas), 0.0, 0.95) * (1.0 - dA);
            dE += a1 * E;
            dH += a1 * (3.0 - 2.6 * smoothstep(3.2, 13.0, rd) + (nb - 0.5) * 1.6);
            dA += a1;
          }
        }
        pos = np;
      }
      vec2 qm = dir.z > 0.04 ? dir.xy / dir.z / TS : normalize(dir.xy + 0.00001) * 40.0;
      qo = mix(qm, qo, smoothstep(5.2, 7.6, ql));
      shadow = cap;
    }
    // full bending close in, where it makes the ring; eased off further out so the clouds are not pulled into circles
    qo = mix(q, qo, 0.4 + 0.6 * (1.0 - smoothstep(1.6, 4.5, ql)));
    qo.y = -qo.y;
    bg = mix(sc, uBH.xy + qo * uBH.z / m, uBH.w);
    shadow *= uBH.w;
    dE *= uBH.w;
    dH /= max(dA, 0.001);
    dA *= uBH.w;
    // the hole has swallowed the gas nearest to it: a ragged clearing, so the disc is seen against the dark
    cavity = 1.0 - uBH.w * 0.9 * (1.0 - smoothstep(3.0, 9.5, ql * (0.7 + 0.7 * samp(q * 9.0 + 50.0))));
  }

  // ---------- the nebula: three sheets of gas at different depths, gathered around one place ----------
  vec2 uv0 = (bg - uAt) * m;
  float r2 = dot(uv0, uv0);
  float env = exp(-(uv0.x * uv0.x * 0.75 + uv0.y * uv0.y * 1.25) / (uNeb.x * uNeb.x) * 2.4);
  float zF = 1.0 / (1.0 + e * 0.6);
  float zM = 1.0 / (1.0 + e * 1.3);
  float zN = 1.0 / (1.0 + e * 2.6);
  float d1 = mod(t * 1.6, 256.0);
  float d2 = mod(t * 2.4, 256.0);
  // far sheet: broad and faint
  vec2 uv = uv0 * zF + pp * 0.03 + vec2(0.0, page * 0.02);
  float wx = samp(uv * 60.0 + vec2(d1 + 11.0, 40.0)) - 0.5;
  float far = max(0.0, (samp(uv * 100.0 + vec2(wx * 80.0, wx * 60.0 + 13.0)) - 0.3) / 0.36);
  // middle sheet: the bright body, lit from the core
  uv = uv0 * zM + pp * 0.08 + vec2(0.0, page * 0.05);
  float wy = samp(uv * 60.0 + vec2(90.0, 7.0 - d1)) - 0.5;
  vec2 mc = uv * 150.0 + vec2(wy * 90.0 + d1 + 70.0, wx * 90.0 + 31.0);
  float raw = samp(mc);
  float mid = clamp((raw * 0.7 + samp(uv * 300.0 + vec2(-d2, wy * 110.0 + 120.0)) * 0.3 + (samp(uv * 700.0 + vec2(wx * 160.0 + 60.0, d2 + 200.0)) - 0.5) * 0.34 * e - 0.3) / 0.36, 0.0, 1.0);
  // gas facing the core is bright, gas behind a thicker clump is in shadow
  float shade = clamp(0.85 + (raw - samp(mc - uv0 * (9.0 / (sqrt(r2) + 0.02)))) * 4.5, 0.3, 1.45);
  // near sheet: dark dust that blocks what is behind it
  uv = uv0 * zN + pp * 0.2 + vec2(0.0, page * 0.13);
  float dust = clamp((samp(uv * 85.0 + vec2(wy * 50.0 + 150.0 - d2, wx * 50.0 + 220.0)) - 0.5) / 0.22, 0.0, 1.0);

  float a = far * 0.38 * env;
  a = a * (1.0 - 0.35 * mid) + mid * shade * env * 0.95;
  a = (min(a * uNeb.y, 1.0 - 0.3 * e) + exp(-r2 / 0.02) * uNeb.z) * cavity;

  // which colour the gas is here
  float hv = clamp((samp(uv0 * zM * 70.0 + vec2(wx * 40.0 + 200.0 + mod(t * 0.7, 256.0) + pp.x * 5.6, wy * 40.0 + 300.0 + pp.y * 5.6 + page * 3.5)) - 0.36) / 0.26 * 3.0, 0.0, 3.0);
  // at the end of the page the gas leans to its cooler colours, so the page does not close on orange
  hv = max(0.0, hv - 1.15 * uCam.y);

  // ---------- stars at three depths: the nearer ones are fewer and brighter, and slide past faster as the page moves ----------
  for (int j = 0; j < 3; j++) {
    float fj = float(j);
    vec2 sp = floor(bg * uRes + vec2(fj * 191.0, page * uRes.y * (0.03 + 0.08 * fj * fj) + fj * 67.0));
    if (hash(sp + fj * 13.7) > 0.9989 + 0.00035 * fj) {
      float sb = hash(sp + 7.7);
      sb = (0.16 + 0.3 * fj) + (0.3 + 0.1 * fj) * sb;
      a = max(a, sb * (0.6 + 0.4 * sin(t * 1.5 + sb * 40.0)));
    }
  }

  // the hole and its disc sit inside the gas
  if (dA > 0.0 || shadow > 0.0) {
    a = a * (1.0 - shadow) * (1.0 - dA) + dE;
    hv = mix(hv, clamp(dH, 0.0, 3.0), clamp(dA * 1.2, 0.0, 1.0));
  }

  // ---------- supernova remnant: a cage of bright filaments on two ragged shells around a soft glow, marched front to back ----------
  if (uSN.w > 0.002) {
    vec2 q = (sc - uSN.xy) * m / uSN.z;
    q = vec2(q.x * 0.9 + q.y * 0.44, (q.y * 0.9 - q.x * 0.44) / 0.84);
    float b2 = dot(q, q);
    if (b2 < 1.9) {
      // the blast has cleared the gas around it
      a *= 1.0 - uSN.w * 0.66 * (1.0 - smoothstep(0.3, 1.9, b2));
      float zmax = sqrt(1.9 - b2);
      float cr = cos(uSNo.x);
      float sr = sin(uSNo.x);
      mat2 rot = mat2(cr, -sr, sr, cr);
      float jit = bayer(px + vec2(1.0, 3.0));
      float web = 0.0;
      float glow = 0.0;
      float hW = 0.0;
      for (int j = 0; j < 18; j++) {
        vec3 p = vec3(q, ((float(j) + jit) / 9.0 - 1.0) * zmax);
        float r = length(p);
        p.xz = rot * p.xz;
        vec3 dir = p / max(r, 0.001);
        // the shells are ragged: further out in some directions than in others
        float rr = r / (0.72 + 0.56 * n3(dir * 1.7 + 40.0));
        float loops = thin(n3(dir * 2.6 + 7.0));
        float fine = thin(n3(dir * 5.8 + 31.0));
        float inner = thin(n3(dir * 3.6 + 63.0));
        float s1 = exp(-(rr - 0.92) * (rr - 0.92) / 0.011);
        float s2 = exp(-(rr - 0.56) * (rr - 0.56) / 0.018);
        float d = s1 * (0.02 + 1.7 * loops + 0.35 * fine) + s2 * (1.1 * inner + 0.2 * fine);
        web += d;
        // rose where the filaments are far out, gold further in
        hW += d * (2.0 + smoothstep(0.35, 0.6, n3(dir * 2.1 + 90.0)) * s1 / (s1 + s2 + 0.001) + s2 / (s1 + s2 + 0.001));
        glow += exp(-rr * rr * 3.2) * (0.45 + 0.8 * n3(p * 2.2 + 11.0));
      }
      float dz = zmax / 9.0;
      float eW = (1.0 - exp(-web * dz * 4.6)) * 0.9;
      float eG = glow * dz * 0.55;
      float sE = (eW + eG + exp(-b2 / 0.0012) + 0.2 * exp(-b2 / 0.02)) * uSN.w;
      // warm filaments in front of a teal glow: a pixel takes one or the other, never a blend of the two
      float hS = eW > (eW + eG) * bayer(px + vec2(3.0, 0.0)) ? clamp(hW / max(web, 0.001), 2.0, 3.0) : 0.2;
      if (sE / (a + sE + 0.001) * 1.5 > bayer(px + vec2(1.0, 2.0))) hv = hS;
      a += sE;
    }
  }

  // the dust only catches light where there is gas to light it; out in open space it is as dark as the rest
  a = a * (1.0 - 0.82 * dust) + dust * 0.05 * env * min(uNeb.y * 1.5, 1.0);

  // a shooting star every few seconds
  float sT = mod(t, 6.5) / 0.9;
  if (sT < 1.0) {
    float seed = floor(t / 6.5);
    vec2 s0 = vec2(fract(seed * 0.618) * 0.8 + 0.1 + sT * 0.28, fract(seed * 0.377) * 0.5 + sT * 0.16);
    vec2 d = vec2(sc.x - s0.x, (sc.y - s0.y) / aspect);
    float along = -(d.x * 0.868 + d.y * 0.496);
    float off = d.x * 0.496 - d.y * 0.868;
    if (along > 0.0 && along < 0.16 && abs(off) < 0.004) a += (1.0 - along / 0.16) * (1.0 - sT) * 0.9;
  }

  // the gas thins out behind text
  float colm = smoothstep(uCol.x - uCol.z, uCol.x + uCol.z, sc.x) * (1.0 - smoothstep(uCol.y - uCol.z, uCol.y + uCol.z, sc.x));
  float span = 0.0;
  for (int i = 0; i < 3; i++) span = max(span, smoothstep(uSpan[i].x - 0.07, uSpan[i].x + 0.07, sc.y) * (1.0 - smoothstep(uSpan[i].y - 0.07, uSpan[i].y + 0.07, sc.y)));
  a *= 1.0 - uCol.w * colm * span;

  a = clamp(a, 0.0, 1.0);
  float lv = a * 4.0;
  float li = floor(lv);
  if (li < 4.0 && lv - li > bayer(px)) li += 1.0;
  float ri = floor(hv);
  if (ri < 3.0 && hv - ri > bayer(px + vec2(2.0, 1.0))) ri += 1.0;
  gl_FragColor = texture2D(uPal, vec2((li + 0.5) / 5.0, (ri + 0.5) / 4.0));
}
`

const smooth = (a: number, b: number, x: number) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

// how bright the faint cloud around each set piece is, next to 1.15 for the cover
const BH_GAS = 0.5
const SN_GAS = 0.4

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
    // random values, with the second channel a shifted copy of the first so one lookup gives two layers of 3D noise
    const rnd = new Uint8Array(256 * 256)
    for (let i = 0; i < rnd.length; i++) rnd[i] = (rand() * 256) | 0
    const noise = new Uint8Array(256 * 256 * 4)
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const i = (y * 256 + x) * 4
        noise[i] = rnd[y * 256 + x]
        noise[i + 1] = rnd[((y - 17) & 255) * 256 + ((x - 37) & 255)]
        noise[i + 3] = 255
      }
    tex(1, 'uNoise', 256, 256, gl.RGBA, noise, gl.LINEAR, gl.REPEAT)
    tex(2, 'uPal', 5, 4, gl.RGBA, new Uint8Array(RAMP_HEX.flatMap((r) => hex(...r))), gl.NEAREST, gl.CLAMP_TO_EDGE)
    tex(3, 'uBayer', 4, 4, gl.LUMINANCE, new Uint8Array(bayer(4).map((v) => Math.round(v * 255))), gl.NEAREST, gl.REPEAT)

    const U = (n: string) => gl.getUniformLocation(prog, n)
    const uRes = U('uRes')
    const uT = U('uT')
    const uCam = U('uCam')
    const uPtr = U('uPtr')
    const uNeb = U('uNeb')
    const uAt = U('uAt')
    const uCol = U('uCol')
    const uSpan = U('uSpan')
    const uBH = U('uBH')
    const uBHo = U('uBHo')
    const uSN = U('uSN')
    const uSNo = U('uSNo')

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

    const main = root.querySelector('main')
    const secs = Array.from(root.querySelectorAll<HTMLElement>('[data-dim]'))
    const hole = root.querySelector<HTMLElement>('[data-scene="blackhole"]')
    const nova = root.querySelector<HTMLElement>('[data-scene="remnant"]')
    const spans = new Float32Array(6)
    const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    let raf = 0
    let h = 0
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
      const vh = window.innerHeight
      const vw = window.innerWidth
      const t = reduce ? 0 : now / 1000
      const target = Math.min(1, y / (vh * 1.1))
      h += (target - h) * 0.1
      ptr.x += (ptr.tx - ptr.x) * 0.04
      ptr.y += (ptr.ty - ptr.y) * 0.04
      const max = document.documentElement.scrollHeight - vh
      const left = max > 0 ? (max - y) / vh : 1
      // at the very end of the page the clouds gather again
      const f = smooth(0, 1, 1 - left / 0.62)
      const e = h * h * (3 - 2 * h) * (1 - f)

      // the two windows: where they are on screen, and how much of their own cloud is showing
      const place = (el: HTMLElement | null) => {
        if (!el) return null
        const r = el.getBoundingClientRect()
        const k = (r.top + r.height / 2 - vh / 2) / vh
        if (Math.abs(k) > 2.6) return null
        return { k, vis: 1 - smooth(1.7, 2.6, Math.abs(k)), lit: 1 - smooth(0.45, 1.35, Math.abs(k)), x: (r.left + r.width / 2) / vw }
      }
      const bh = place(hole)
      const sn = place(nova)

      // Most of the page is open space. The gas is gathered in one place at a time: around the cover at the
      // top, a fainter cloud around the black hole or the remnant while its window is on screen, and around
      // the cover's place again at the very end.
      const wide = vw > vh
      let ax = (wide ? 0.62 : 0.5) + (ptr.x - 0.5) * 0.04
      let ay = (wide ? 0.46 : 0.38) + (ptr.y - 0.5) * 0.04
      let spread = 0.72 + e * 1.6
      let gain = 1.15 * Math.pow(1 - e, 1.5) * (1 - 0.25 * f)
      let core = 0.5 * (1 - e)
      let depth = e
      const own = bh && bh.lit > 0 ? bh : sn && sn.lit > 0 ? sn : null
      if (own && own.lit * (own === bh ? BH_GAS : SN_GAS) > gain) {
        ax = own.x
        ay = 0.5 + own.k * 0.62
        spread = 0.56
        gain = own.lit * (own === bh ? BH_GAS : SN_GAS)
        core = 0
        depth = 0.3 + 0.55 * (1 - smooth(-1, 1, own.k))
      }

      gl.uniform2f(uRes, W, H)
      gl.uniform1f(uT, t)
      gl.uniform3f(uCam, depth, f, y / vh)
      gl.uniform2f(uPtr, ptr.x, ptr.y)
      gl.uniform2f(uAt, ax, ay)
      gl.uniform3f(uNeb, spread, gain, core)
      if (main) {
        const r = main.getBoundingClientRect()
        const narrow = vw < 768
        gl.uniform4f(uCol, narrow ? -1 : r.left / vw - 0.02, narrow ? 2 : r.right / vw + 0.02, 0.06, 0.74)
      }
      let n = 0
      spans.fill(9)
      for (const s of secs) {
        if (n > 2) break
        const r = s.getBoundingClientRect()
        if (r.bottom < -vh * 0.2 || r.top > vh * 1.2) continue
        spans[n * 2] = r.top / vh
        spans[n * 2 + 1] = r.bottom / vh
        n++
      }
      gl.uniform2fv(uSpan, spans)
      if (bh) {
        const s = 0.07 * (1.12 - 0.12 * Math.min(1, Math.abs(bh.k)))
        gl.uniform4f(uBH, bh.x, 0.5 + bh.k * 0.62, s, bh.vis)
        gl.uniform3f(uBHo, 0.06 + 0.07 * (1 - smooth(-1, 1, bh.k)) + (ptr.y - 0.5) * 0.06, -0.2 + bh.k * 0.1 + (ptr.x - 0.5) * 0.1, 1.7)
      } else gl.uniform4f(uBH, 0, 0, 1, 0)
      if (sn) {
        const grow = 1 - smooth(-1.1, 1.1, sn.k)
        gl.uniform4f(uSN, sn.x, 0.5 + sn.k * 0.62, 0.22 + 0.2 * grow, sn.vis)
        gl.uniform2f(uSNo, t * 0.05 + sn.k * 1.4, grow)
      } else gl.uniform4f(uSN, 0, 0, 1, 0)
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
