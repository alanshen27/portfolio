/**
 * One sheet of dots the size of the screen, for the opening, the projects, the song, the awards and the ending. Each dot takes its size from the
 * picture under it, flies to the next one when the page moves on, and closes up into the photo as the page is scrolled.
 */

export type Kind = 'blank' | 'figure' | 'screen' | 'spectrum'
export type Source = {
  kind: Kind
  img?: HTMLImageElement | null
  /** plays in place of the picture once it has loaded */
  film?: HTMLVideoElement | null
  /** set in red dots, in place of a picture */
  word?: string
  /** a figure that stands at the foot of the screen, and where it stands across the screen, 0 to 1 */
  scrub?: boolean
  stand?: number
  /** on a phone, leaves the upper half to a list */
  low?: boolean
  /** the figure at the end, behind the words */
  reveal?: boolean
  /** how the dots leave for this picture: thrown out, spun, or dropped */
  move?: 0 | 1 | 2
}

const KIND: Record<Kind, number> = { blank: 0, figure: 2, screen: 2.2, spectrum: 3 }
export const BANDS = 32

const VERT = `#version 300 es
precision highp float;
in vec2 aAt;
uniform vec2 uRes; uniform float uCell, uDpr, uP, uT, uBass, uMove;
uniform sampler2D uA, uB;
uniform vec4 uRA, uRB, uKA, uKB; // where each picture lies; and its kind, how clear it is, how far its foot is shaded
uniform vec2 uTA, uTB, uTilt;
uniform vec3 uRing[4];
uniform float uSpec[${BANDS}];
out vec2 vUv; out float vR, vClear, vLit, vWhich, vRed;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

// x: brightness, y: how far the dots have closed up into the picture, z: whether there is anything here
vec3 look(sampler2D s, vec4 r, vec4 k, vec2 ts, vec2 px, float h) {
  vec2 mid = uRes * vec2(.5, .44);
  float small = min(uRes.x, uRes.y);
  if (k.x > 2.5) {
    // the song, wrapped round a circle: low notes at the foot, high ones at the top, the same on both sides
    vec2 d = px - vec2(uRes.x * .5, uRes.y * .39);
    float at = abs(atan(d.x, d.y)) / 3.14159 * ${BANDS - 1}.;
    int i = int(at);
    float sp = mix(uSpec[i], uSpec[min(i + 1, ${BANDS - 1})], smoothstep(0., 1., fract(at)));
    float len = length(d) / small, r0 = .15 + uBass * .035;
    // light behind a dark disc: strongest at its edge, thrown further out where the note is louder
    float l = exp(-max(len - r0, 0.) / (.018 + .17 * sp)) * smoothstep(r0 - .012, r0 + .004, len);
    l *= .8 + .2 * sin(at * 7. + uT * .6);
    l += uBass * .5 * smoothstep(r0, 0., len) * step(.6, h);
    return vec3(clamp(l, 0., 1.), 0., l);
  }
  vec2 uv = (px - r.xy) / r.zw;
  // around a word, a few dots come and go
  float stray = step(k.x, 2.1) * k.w * step(.955, h) * pow(.5 + .5 * sin(uT * (.7 + fract(h * 91.)) + h * 900.), 3.) * .5;
  if (k.w > .5 && (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.)) return vec3(stray, 0., 0.);
  if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) return vec3(0.);
  vec4 c = textureLod(s, uv, max(0., log2(ts.x / r.z * uCell)));
  float l = dot(c.rgb, vec3(.3, .59, .11));
  l = clamp(pow(l, .85) * 1.2, 0., 1.);
  // a swell runs through a word
  if (k.w > .5) return vec3(max(stray, l * (.66 + .34 * sin(px.x * .011 + px.y * .006 - uT * 2.2))), 0., 0.);
  // a screenshot is mostly blank paper, so its dots pick out what is drawn on it
  if (k.x > 2.1) l = clamp(length(c.rgb - textureLod(s, uv, max(0., log2(ts.x) - 3.)).rgb) * 1.9 + .035, 0., 1.);
  else if (k.x > 1.5) l = clamp(l * 1.25 + c.a * .05, 0., 1.);
  float f = 1. - k.z * smoothstep(.4, .74, px.y / uRes.y);
  // one dot after another closes up into the picture
  return vec3(l * f, smoothstep(h * .6, h * .6 + .4, k.y) * smoothstep(h * .55, h * .55 + .4, f) * smoothstep(0., .1, c.a), c.a * f);
}

void main() {
  vec2 px = (aAt + .5) * uCell;
  float h = hash(aAt), h2 = hash(aAt + 7.);
  vec2 mid = uRes * .5;
  float far = distance(px, mid) / length(mid);

  // each dot sets off in its own time
  float wait = uMove < .5 ? far : uMove < 1.5 ? mix(far, h, .5) : px.x / uRes.x;
  float q = smoothstep(0., 1., clamp(uP * 1.75 - wait * .75, 0., 1.));
  float air = 4. * q * (1. - q);

  vec3 a = look(uA, uRA, uKA, uTA, px, h), b = look(uB, uRB, uKB, uTB, px, h);
  vec3 v = mix(a, b, q);
  vWhich = step(.5, q);
  float figure = mix(step(1.5, uKA.x), step(1.5, uKB.x), q);
  vRed = mix(uKA.w, uKB.w, q);
  float clear = v.y * (1. - smoothstep(0., .25, air));

  // rings run out from each beat and each tap, and break the picture up as they pass
  float ring = 0.;
  for (int i = 0; i < 4; i++) {
    float t = uRing[i].z;
    if (t >= 0.) ring += exp(-pow((distance(px, uRing[i].xy) - t * 950.) / 75., 2.)) * exp(-t * 1.5);
  }
  ring = min(ring, 1.);
  float kick = uBass * step(.72, h2);
  clear *= 1. - smoothstep(.12, .5, ring);
  clear *= 1. - .9 * smoothstep(.45, .9, kick);

  float lit = v.x;
  float r = max(.075, .5 * sqrt(lit) * (.9 + uBass * .3) + ring * .16);
  r = min(r, .5);
  vR = mix(r, .75, clear);
  vClear = clear;
  vLit = mix(.2, 1., smoothstep(.01, .14, lit + ring * .5));

  vec2 d = px - mid;
  float z = (1. - clear) * (lit * 70. * figure + ring * 110. + kick * lit * 70.);
  if (uMove < .5) { d += normalize(d + .01) * air * (60. + 420. * h * h); z += air * h2 * 420.; }
  else if (uMove < 1.5) {
    float t = air * (1.1 + 1.6 * h) ; d = mat2(cos(t), sin(t), -sin(t), cos(t)) * d * (1. - air * .35 * h2); z += air * h * 300.;
  } else { d.y += air * (h * h * 620. - 90.); d.x += air * (h2 - .5) * 120.; z += air * h2 * 200.; }

  // lean the sheet towards the pointer: only dots have depth, a finished photo lies flat
  vec2 t = uTilt * (1. - clear) * (.35 + .65 * figure);
  vec3 p = vec3(d, z);
  p = vec3(p.x * cos(t.x) + p.z * sin(t.x), p.y, p.z * cos(t.x) - p.x * sin(t.x));
  p = vec3(p.x, p.y * cos(t.y) + p.z * sin(t.y), p.z * cos(t.y) - p.y * sin(t.y));
  float near = clamp(1100. / (1100. - min(p.z, 800.)), .3, 3.);
  vec2 at = (p.xy * near + mid) / uRes;

  vUv = vWhich < .5 ? (px - uRA.xy) / uRA.zw : (px - uRB.xy) / uRB.zw;
  gl_Position = vec4(at.x * 2. - 1., 1. - at.y * 2., 0., 1.);
  gl_PointSize = uCell * uDpr * near;
}`

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; in float vR, vClear, vLit, vWhich, vRed;
uniform sampler2D uA, uB;
uniform vec4 uRA, uRB;
uniform float uCell, uDpr;
out vec4 o;
void main() {
  vec2 c = gl_PointCoord - .5;
  float px = 1. / (uCell * uDpr);
  float a = 1. - smoothstep(vR - px, vR + px * .5, length(c));
  if (a <= 0.) discard;
  vec3 col = mix(vec3(.96), vec3(1., .165, .12), vRed * smoothstep(.2, .4, vLit)) * vLit;
  if (vClear > 0.) {
    vec2 uv = vUv + c * uCell / (vWhich < .5 ? uRA.zw : uRB.zw);
    vec3 t = vWhich < .5 ? texture(uA, uv).rgb : texture(uB, uv).rgb;
    col = mix(col, t, smoothstep(0., .6, vClear));
  }
  o = vec4(col * a, a);
}`

type Held = { tex: WebGLTexture; w: number; h: number; at?: number }

/** 0 before `a`, 1 after `b`, and smooth between */
export const ramp = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export class DotField {
  private gl: WebGL2RenderingContext
  private at: Record<string, WebGLUniformLocation | null> = {}
  private held = new Map<Source, Held>()
  private blank: Held
  private count = 0
  private W = 0
  private H = 0
  private cell = 8
  private dpr = 1
  private from: Source | null = null
  private to: Source | null = null
  private p = 1
  private rings = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, t: -1 }))
  private ptr = { x: 0, y: 0, on: 0, want: 0 }
  private tilt = { x: 0, y: 0 }
  spec = new Float32Array(BANDS)
  bass = 0
  private run: Source[] | null = null
  private pos = 0
  private want = 0

  constructor(private cv: HTMLCanvasElement, private still: boolean) {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false })
    if (!gl) throw new Error('no webgl2')
    this.gl = gl
    const prog = gl.createProgram()!
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader')
      gl.attachShader(prog, sh)
    }
    gl.bindAttribLocation(prog, 0, 'aAt')
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link')
    gl.useProgram(prog)
    const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(prog, i)!.name.replace('[0]', '')
      this.at[name] = gl.getUniformLocation(prog, name)
    }
    gl.uniform1i(this.at.uA, 0)
    gl.uniform1i(this.at.uB, 1)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.enableVertexAttribArray(0)
    const tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    this.blank = { tex, w: 1, h: 1 }
    this.resize()
  }

  resize() {
    const { gl, cv } = this
    this.W = cv.clientWidth
    this.H = cv.clientHeight
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    // a whole number of device pixels, so that dots which have closed up into a photo leave no seams
    this.cell = Math.round((this.W < 768 ? 5.5 : 7.5) * this.dpr) / this.dpr
    cv.width = Math.round(this.W * this.dpr)
    cv.height = Math.round(this.H * this.dpr)
    gl.viewport(0, 0, cv.width, cv.height)
    const cols = Math.ceil(this.W / this.cell)
    const rows = Math.ceil(this.H / this.cell)
    const g = new Float32Array(cols * rows * 2)
    for (let i = 0; i < cols * rows; i++) {
      g[i * 2] = i % cols
      g[i * 2 + 1] = (i / cols) | 0
    }
    gl.bufferData(gl.ARRAY_BUFFER, g, gl.STATIC_DRAW)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    this.count = cols * rows
  }

  /** Puts a picture up on its own, for the song. */
  show(s: Source) {
    this.run = this.from = null
    this.to = s
    this.p = 1
  }

  ring(x = this.W / 2, y = this.H * 0.44) {
    if (this.still) return
    const r = this.rings.reduce((a, b) => (a.t < 0 ? a : b.t < 0 || b.t > a.t ? b : a))
    Object.assign(r, { x, y, t: 0 })
  }

  point(x: number, y: number, on: boolean) {
    if (on) Object.assign(this.ptr, { x, y })
    this.ptr.want = on ? 1 : 0
  }

  /** The picture as the graphics card holds it, read once. */
  private hold(s: Source | null): Held {
    const had = s && this.held.get(s)
    const film = s?.film && s.film.readyState >= 2 ? s.film : null
    if (had && (!film || had.at === film.currentTime)) return had
    const pic = s?.word ? this.spell(s.word, s.kind === 'screen') : film ?? s?.img
    if (!s || !pic || (pic instanceof HTMLImageElement && !(pic.complete && pic.naturalWidth))) return this.blank
    const { gl } = this
    const tex = had?.tex ?? gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const held: Held = pic instanceof HTMLImageElement ? { tex, w: pic.naturalWidth, h: pic.naturalHeight }
      : pic instanceof HTMLVideoElement ? { tex, w: pic.videoWidth, h: pic.videoHeight, at: pic.currentTime }
      : { tex, w: pic.width, h: pic.height }
    this.held.set(s, held)
    return held
  }

  /** A word drawn white, trimmed to its own edges. */
  private spell(word: string, code: boolean) {
    const c = document.createElement('canvas')
    const x = c.getContext('2d')!
    const font = `700 400px ${code ? 'ui-monospace, Menlo, Consolas, monospace' : getComputedStyle(this.cv).fontFamily}`
    x.font = font
    const m = x.measureText(word)
    c.width = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight)
    c.height = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)
    x.font = font
    x.fillStyle = '#fff'
    x.fillText(word, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent)
    return c
  }

  private place(s: Source | null, t: Held): [number, number, number, number] {
    const { W, H } = this
    const ar = t.w / t.h
    const tall = W < H
    if (s?.kind === 'screen') {
      const w = tall ? Math.min(W * 0.9, H * 0.46 * ar) : Math.min(W * 0.58, H * 0.74 * ar)
      // dots stand out towards the reader, so a word needs room around it
      const k = s.word ? 0.8 : 1
      const x = tall ? W / 2 : W * 0.968 - w / 2
      return [x - (w * k) / 2, H * (tall ? 0.36 : 0.53) - (w * k) / ar / 2, w * k, (w * k) / ar]
    }
    if (s?.kind !== 'figure') return [0, 0, W, H]
    if (s.scrub) {
      // cut off at the foot, so it stands on the edge of the screen, and leaves the words their half
      const w = tall ? Math.min(H * (s.low ? 0.44 : 0.64) * ar, W * 1.12) : Math.min(H * 0.92 * ar, W * 0.5)
      return [W * (tall ? 0.5 : (s.stand ?? 0.5)) - w / 2, H - w / ar, w, w / ar]
    }
    const h = tall ? H * 0.56 : H * 0.94
    const w = h * ar
    return [tall ? W * 0.52 - w / 2 : W * 0.66 - w / 2, tall ? H * 0.12 : H * 0.03, w, h]
  }

  /** A run of pictures tied to the scroll alone: `at` is which picture, and how far through it. */
  follow(run: Source[], at: number) {
    if (this.run !== run || Math.abs(at - this.pos) > 1.6) this.pos = at
    this.run = run
    this.want = at
  }

  draw(now: number, dt: number) {
    const { gl, at, W, H } = this
    const { ptr, tilt } = this
    let clearFrom = 0
    let clear = 0
    if (this.run) {
      this.pos += (this.want - this.pos) * (this.still ? 1 : 1 - Math.exp(-dt * 11))
      const i = Math.min(this.run.length - 1, Math.max(0, Math.floor(this.pos)))
      const u = this.pos - i
      this.from = this.run[i - 1] ?? null
      this.to = this.run[i]
      // the last picture breaks up into dots, they gather into a silhouette, and it closes up into the photo
      this.p = this.still ? 1 : Math.min(1, Math.max(0, u / 0.3))
      clearFrom = this.from?.scrub ? 1 : 0
      clear = !(this.to.scrub || this.to.reveal) ? 0 : this.still ? 1 : ramp(u, 0.36, 0.7)
    }
    for (const r of this.rings) if (r.t >= 0 && (r.t += dt) > 3) r.t = -1
    const ease = 1 - Math.exp(-dt * 5)
    ptr.on += (ptr.want - ptr.on) * ease
    const sway = this.still ? 0 : Math.sin(now * 0.5) * 0.16
    tilt.x += ((ptr.on * (ptr.x / W - 0.5) * 0.5 + sway) - tilt.x) * ease
    tilt.y += (ptr.on * (ptr.y / H - 0.5) * -0.3 - tilt.y) * ease

    const pics = [this.hold(this.from), this.hold(this.to)]
    pics.forEach((t, i) => {
      const s = i ? this.to : this.from
      const k = i ? 'B' : 'A'
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, t.tex)
      gl.uniform4fv(at[`uR${k}`], this.place(s, t))
      gl.uniform2f(at[`uT${k}`], t.w, t.h)
      const kind = s ? KIND[s.kind] : 0
      gl.uniform4f(at[`uK${k}`], kind, i ? clear : clearFrom, s?.reveal ? 1 : 0, s?.word ? 1 : 0)
    })
    gl.uniform2f(at.uRes, W, H)
    gl.uniform1f(at.uCell, this.cell)
    gl.uniform1f(at.uDpr, this.dpr)
    gl.uniform1f(at.uP, this.p)
    gl.uniform1f(at.uT, this.still ? 1 : now)
    gl.uniform1f(at.uBass, this.bass)
    gl.uniform1f(at.uMove, this.to?.move ?? 0)
    gl.uniform2f(at.uTilt, this.still ? 0 : tilt.x, this.still ? 0 : tilt.y)
    gl.uniform3fv(at.uRing, this.rings.flatMap((r) => [r.x, r.y, r.t]))
    gl.uniform1fv(at.uSpec, this.spec)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.POINTS, 0, this.count)
  }
}
