import { useEffect, useRef } from 'react'
import {
  CustomBlending,
  OneFactor,
  SrcAlphaFactor,
  ZeroFactor,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Clock,
  CylinderGeometry,
  DoubleSide,
  Group,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene as Scene3,
  ShaderMaterial,
  Sphere,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
  type Material,
} from 'three'
import { siLaravel, siReact } from 'simple-icons'

/**
 * Hero scene — a holographic "system": podium → light beam → dotted globe, orbit rings,
 * glass Laravel / React cards and floating code panels.
 * Intro (first ~3s): floor lights up from the bottom, podium rims ignite, the beam rises,
 * globe dots assemble, rings draw, cards fly in. Then ambient motion + light mouse parallax.
 */

const INTRO_KEY = 'sw-intro-seen'

/* ---------- shaders */

const uvVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`

const floorVert = /* glsl */ `
  varying vec3 vW;
  void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`
const floorFrag = /* glsl */ `
  uniform float uTime; uniform float uIn;
  varying vec3 vW;
  float line(float x, float w){ float d = abs(fract(x) - 0.5); return smoothstep(w, 0.0, 0.5 - d); }
  void main(){
    vec2 g = vW.xz * 0.9;
    g.y += uTime * 0.25;
    float l = max(line(g.x, 0.025), line(g.y, 0.025));
    float r = length(vW.xz);
    float fadeFar = smoothstep(26.0, 6.0, r);
    float under = smoothstep(5.5, 0.0, r);
    float front = mix(16.0, -30.0, uIn);            // sweeps from the viewer into depth
    float reveal = smoothstep(front - 2.0, front + 2.0, vW.z);
    vec3 col = vec3(0.13, 0.55, 0.95) * l * 0.3 * fadeFar + vec3(0.12, 0.38, 0.95) * under * under * 0.35;
    gl_FragColor = vec4(col * reveal * uIn, 1.0);
  }
`

const stripFrag = /* glsl */ `
  uniform float uTime; uniform float uIn; uniform float uSeed;
  varying vec2 vUv;
  void main(){
    float across = smoothstep(0.5, 0.0, abs(vUv.y - 0.5));
    float drawn = step(vUv.x, uIn);
    float pulse = smoothstep(0.12, 0.0, abs(fract(uTime * 0.12 + uSeed) - vUv.x));
    float a = across * drawn * (0.35 + 0.9 * pulse) * smoothstep(1.0, 0.7, vUv.x);
    gl_FragColor = vec4(vec3(0.15, 0.6, 1.0) * a, 1.0);
  }
`

const bodyVert = /* glsl */ `
  varying vec3 vN; varying vec3 vV;
  void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }
`
const bodyFrag = /* glsl */ `
  uniform float uIgnite;
  varying vec3 vN; varying vec3 vV;
  void main(){
    float f = pow(1.0 - max(dot(vN, vV), 0.0), 3.0);
    vec3 base = mix(vec3(0.015, 0.03, 0.07), vec3(0.05, 0.09, 0.18), vN.y * 0.5 + 0.5);
    gl_FragColor = vec4(base + vec3(0.15, 0.45, 1.0) * f * 0.55 * uIgnite, 1.0);
  }
`

const discFrag = /* glsl */ `
  uniform float uTime; uniform float uIgnite;
  varying vec2 vUv;
  void main(){
    float r = length(vUv - 0.5) * 2.0;
    float rings = smoothstep(0.035, 0.0, abs(fract(r * 4.0 - uTime * 0.25) - 0.5) - 0.44);
    float core = smoothstep(1.0, 0.0, r);
    float edge = smoothstep(0.06, 0.0, abs(r - 0.96));
    gl_FragColor = vec4(vec3(0.2, 0.6, 1.0) * (core * 0.45 + rings * 0.35 * core + edge) * uIgnite, 1.0);
  }
`

const beamFrag = /* glsl */ `
  uniform float uTime; uniform float uBeam;
  varying vec2 vUv;
  void main(){
    float h = vUv.y;
    float a = pow(1.0 - h, 1.6) * 0.42 * (0.82 + 0.18 * sin(h * 46.0 - uTime * 3.0)) * step(h, uBeam);
    gl_FragColor = vec4(vec3(0.25, 0.75, 1.0) * a, 1.0);
  }
`

const dotVert = /* glsl */ `
  uniform float uAssemble; uniform float uPixelRatio;
  attribute vec3 aDir; attribute float aRand;
  varying float vLand; varying float vFace; varying float vA;
  float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  void main(){
    float n = noise(aDir * 1.7 + 3.1) * 0.65 + noise(aDir * 4.2) * 0.35;
    vLand = smoothstep(0.5, 0.56, n);
    float k = clamp((uAssemble - aRand * 0.45) / 0.55, 0.0, 1.0);
    k = 1.0 - pow(1.0 - k, 3.0);
    vec3 start = aDir * (3.2 + aRand * 3.0) + vec3(0.0, -2.5, 0.0) * (1.0 - aRand);
    vec3 p = mix(start, aDir * 1.15, k);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vFace = smoothstep(-0.25, 0.6, dot(normalize(normalMatrix * aDir), normalize(-mv.xyz)));
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (vLand > 0.5 ? 2.6 : 1.4) * uPixelRatio * (11.0 / -mv.z);
    vA = k;
  }
`
const dotFrag = /* glsl */ `
  varying float vLand; varying float vFace; varying float vA;
  void main(){
    if (length(gl_PointCoord - 0.5) > 0.5) discard;
    vec3 col = mix(vec3(0.15, 0.45, 0.95), vec3(0.55, 0.9, 1.0), vLand);
    gl_FragColor = vec4(col * mix(0.16, 0.95, vLand) * (0.25 + 0.75 * vFace) * vA, 1.0);
  }
`

const atmoFrag = /* glsl */ `
  uniform float uIn;
  varying vec3 vN; varying vec3 vV;
  void main(){
    float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.4);
    gl_FragColor = vec4((vec3(0.04, 0.12, 0.3) * 0.6 + vec3(0.2, 0.6, 1.0) * f * 1.1) * uIn, 1.0);
  }
`

const ringVert = /* glsl */ `
  uniform float uTime;
  attribute float aT; attribute float aDelay; attribute float aSeed; attribute float aSpeed;
  varying float vA;
  void main(){
    float prog = clamp((uTime - aDelay) / 0.8, 0.0, 1.0);
    float comet = smoothstep(0.09, 0.0, fract(uTime * aSpeed + aSeed - aT));
    vA = step(aT, prog) * (0.28 + 1.4 * comet);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const ringFrag = /* glsl */ `varying float vA; void main(){ gl_FragColor = vec4(vec3(0.3, 0.75, 1.0) * vA, 1.0); }`

const sparkVert = /* glsl */ `
  uniform float uTime; uniform float uPixelRatio; uniform float uIn;
  attribute float aSeed;
  varying float vA;
  void main(){
    vec3 p = position;
    p.y = mod(p.y + uTime * (0.25 + aSeed * 0.35), 6.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.0 + aSeed * 2.0) * uPixelRatio * (12.0 / -mv.z);
    vA = uIn * smoothstep(6.0, 3.5, p.y) * smoothstep(0.0, 0.6, p.y) * (0.5 + 0.5 * sin(uTime * 2.0 + aSeed * 30.0));
  }
`
const sparkFrag = /* glsl */ `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vec3(0.4, 0.8, 1.0) * smoothstep(0.5, 0.0, d) * vA, 1.0); }`

// additive light that never touches the canvas alpha, so the page background shows through
const add = {
  transparent: true,
  depthWrite: false,
  blending: CustomBlending,
  blendSrc: SrcAlphaFactor,
  blendDst: OneFactor,
  blendSrcAlpha: ZeroFactor,
  blendDstAlpha: OneFactor,
} as const

/* ---------- overlays (DOM, positioned by projection) */

// `mid`: only between 1024 and 1279px — on xl the About card takes that side, on phones there is no room
type Overlay = { id: string; kind: 'brand' | 'code'; pos: [number, number, number]; at: number; mid?: boolean }
const OVERLAYS: Overlay[] = [
  { id: 'laravel', kind: 'brand', pos: [-1.05, 4.65, 0.35], at: 1.9 },
  { id: 'react', kind: 'brand', pos: [1.08, 4.8, -0.1], at: 2.05 },
  { id: 'code-tag', kind: 'code', pos: [-2.45, 1.75, 0.9], at: 2.15 },
  { id: 'code-api', kind: 'code', pos: [2.55, 3.3, -0.3], at: 2.25, mid: true },
  { id: 'code-db', kind: 'code', pos: [3.05, 1.45, 0.8], at: 2.35, mid: true },
]

function BrandCard({ id }: { id: string }) {
  const icon = id === 'laravel' ? siLaravel : siReact
  return (
    <div className={`holo-card holo-${id}`}>
      <svg viewBox="0 0 24 24" fill={`#${icon.hex}`} aria-hidden="true">
        <path d={icon.path} />
      </svg>
      <span>{icon.title}</span>
    </div>
  )
}

const CODE: Record<string, { title: string; lines: [string, string][] }> = {
  'code-api': { title: 'routes/api.php', lines: [['k', 'Route::apiResource'], ['s', "('orders', OrderController)"], ['f', '->middleware(auth:sanctum)']] },
  'code-db': { title: 'orders · schema', lines: [['k', 'id · tenant_id'], ['f', 'status · total'], ['s', 'created_at']] },
}

function CodePanel({ id }: { id: string }) {
  if (id === 'code-tag')
    return (
      <div className="code-panel code-tag">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />
        </svg>
      </div>
    )
  const c = CODE[id]
  return (
    <div className="code-panel">
      <div className="code-head">
        <i />
        <i />
        <i />
        <span>{c.title}</span>
      </div>
      {c.lines.map(([k, t], i) => (
        <div key={i} className={`code-line c-${k}`}>
          {t}
        </div>
      ))}
    </div>
  )
}

/* ---------- geometry helpers */

function fibonacciSphere(n: number) {
  const dir = new Float32Array(n * 3)
  const rand = new Float32Array(n)
  const phi = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    dir[i * 3] = Math.cos(phi * i) * r
    dir[i * 3 + 1] = y
    dir[i * 3 + 2] = Math.sin(phi * i) * r
    rand[i] = Math.random()
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3))
  g.setAttribute('aDir', new BufferAttribute(dir, 3))
  g.setAttribute('aRand', new BufferAttribute(rand, 1))
  g.boundingSphere = new Sphere(new Vector3(), 8)
  return g
}

type RingDef = { r: number; tiltX: number; tiltZ: number; y: number; delay: number; speed: number }
/** circles as line segments with a 0..1 parameter per vertex (for draw-on and comets) */
function rings(defs: RingDef[]) {
  const pos: number[] = []
  const t: number[] = []
  const delay: number[] = []
  const seed: number[] = []
  const speed: number[] = []
  const SEG = 160
  for (const d of defs) {
    const cx = Math.cos(d.tiltX)
    const sx = Math.sin(d.tiltX)
    const cz = Math.cos(d.tiltZ)
    const sz = Math.sin(d.tiltZ)
    const pt = (k: number) => {
      const a = (k / SEG) * Math.PI * 2
      const x0 = Math.cos(a) * d.r
      const z0 = Math.sin(a) * d.r
      const y1 = -z0 * sx
      const z1 = z0 * cx
      return [x0 * cz - y1 * sz, x0 * sz + y1 * cz + d.y, z1]
    }
    const s = Math.random()
    for (let k = 0; k < SEG; k++) {
      pos.push(...pt(k), ...pt(k + 1))
      t.push(k / SEG, (k + 1) / SEG)
      delay.push(d.delay, d.delay)
      seed.push(s, s)
      speed.push(d.speed, d.speed)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('aT', new BufferAttribute(new Float32Array(t), 1))
  g.setAttribute('aDelay', new BufferAttribute(new Float32Array(delay), 1))
  g.setAttribute('aSeed', new BufferAttribute(new Float32Array(seed), 1))
  g.setAttribute('aSpeed', new BufferAttribute(new Float32Array(speed), 1))
  return g
}

/* ---------- component */

export default function Scene() {
  const host = useRef<HTMLDivElement>(null)
  const ovRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const el = host.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const seen = sessionStorage.getItem(INTRO_KEY) === '1'
    sessionStorage.setItem(INTRO_KEY, '1')
    const offset = reduced ? 30 : seen ? 2.6 : 0

    const small = () => window.innerWidth < 1024
    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    const dpr = Math.min(window.devicePixelRatio || 1, small() ? 1.3 : 1.6)
    renderer.setPixelRatio(dpr)
    renderer.domElement.className = 'scene-canvas'
    el.prepend(renderer.domElement)

    const scene = new Scene3()
    const camera = new PerspectiveCamera(36, 1, 0.1, 80)
    const U = {
      uTime: { value: 0 },
      uIn: { value: 0 },
      uIgnite: { value: 0 },
      uBeam: { value: 0 },
      uAssemble: { value: 0 },
      uPixelRatio: { value: dpr },
    }

    // floor
    const floor = new Mesh(new PlaneGeometry(70, 70), new ShaderMaterial({ uniforms: U, vertexShader: floorVert, fragmentShader: floorFrag, ...add }))
    floor.rotation.x = -Math.PI / 2
    scene.add(floor)

    // light strips on the floor, drawing in from the bottom corners
    ;[
      [-5.6, 4.6, 0.42, 0.13, 1],
      [-4.3, 6.3, 0.28, 0.61, 1],
      [5.6, 4.9, -0.38, 0.37, -1],
      [4.2, 6.7, -0.22, 0.83, -1],
    ].forEach(([x, z, rot, seed, dir]) => {
      const m = new Mesh(new PlaneGeometry(9, 0.07), new ShaderMaterial({ uniforms: { ...U, uSeed: { value: seed } }, vertexShader: uvVert, fragmentShader: stripFrag, ...add, side: DoubleSide }))
      m.rotation.set(-Math.PI / 2, 0, rot)
      m.position.set(x, 0.01, z)
      m.scale.x = dir
      scene.add(m)
    })

    // podium
    const podium = new Group()
    scene.add(podium)
    const bodyMat = new ShaderMaterial({ uniforms: U, vertexShader: bodyVert, fragmentShader: bodyFrag })
    const rimMats: MeshBasicMaterial[] = []
    ;[
      [2.5, 2.7, 0.36, 0.18],
      [2.0, 2.15, 0.3, 0.51],
      [1.55, 1.6, 0.14, 0.73],
    ].forEach(([rt, rb, h, y]) => {
      const m = new Mesh(new CylinderGeometry(rt, rb, h, 72, 1), bodyMat)
      m.position.y = y
      podium.add(m)
      const rimMat = new MeshBasicMaterial({ color: 0x38bdf8, ...add, opacity: 0 })
      rimMats.push(rimMat)
      const rim = new Mesh(new TorusGeometry(rt + 0.005, 0.014, 6, 120), rimMat)
      rim.rotation.x = Math.PI / 2
      rim.position.y = y + h / 2
      podium.add(rim)
    })
    const disc = new Mesh(new CircleGeometry(1.5, 72), new ShaderMaterial({ uniforms: U, vertexShader: uvVert, fragmentShader: discFrag, ...add }))
    disc.rotation.x = -Math.PI / 2
    disc.position.y = 0.81
    podium.add(disc)
    const amber: number[] = []
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3
      amber.push(Math.cos(a) * 2.62, 0.2, Math.sin(a) * 2.62)
    }
    const amberGeo = new BufferGeometry()
    amberGeo.setAttribute('position', new BufferAttribute(new Float32Array(amber), 3))
    podium.add(
      new Points(
        amberGeo,
        new ShaderMaterial({
          uniforms: U,
          vertexShader: `uniform float uPixelRatio; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; gl_PointSize = 5.0 * uPixelRatio * (10.0 / -mv.z); }`,
          fragmentShader: `uniform float uIgnite; void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard; gl_FragColor = vec4(vec3(1.0,0.62,0.18) * smoothstep(0.5,0.0,d) * uIgnite, 1.0); }`,
          ...add,
        }),
      ),
    )

    // beam
    const beam = new Mesh(new CylinderGeometry(0.95, 1.4, 2.4, 48, 1, true), new ShaderMaterial({ uniforms: U, vertexShader: uvVert, fragmentShader: beamFrag, ...add, side: DoubleSide }))
    beam.position.y = 2.01
    scene.add(beam)

    // globe
    const globe = new Group()
    scene.add(globe)
    globe.add(new Points(fibonacciSphere(small() ? 2600 : 4200), new ShaderMaterial({ uniforms: U, vertexShader: dotVert, fragmentShader: dotFrag, ...add })))
    globe.add(new Mesh(new SphereGeometry(1.13, 48, 32), new ShaderMaterial({ uniforms: U, vertexShader: bodyVert, fragmentShader: atmoFrag, ...add })))
    const gl: number[] = []
    const R = 1.165
    for (let lat = -60; lat <= 60; lat += 30) {
      const y = Math.sin((lat * Math.PI) / 180) * R
      const r = Math.cos((lat * Math.PI) / 180) * R
      for (let k = 0; k < 96; k++) {
        const a0 = (k / 96) * Math.PI * 2
        const a1 = ((k + 1) / 96) * Math.PI * 2
        gl.push(Math.cos(a0) * r, y, Math.sin(a0) * r, Math.cos(a1) * r, y, Math.sin(a1) * r)
      }
    }
    for (let m = 0; m < 8; m++) {
      const lon = (m / 8) * Math.PI
      for (let k = 0; k < 64; k++) {
        const b0 = (k / 64) * Math.PI * 2
        const b1 = ((k + 1) / 64) * Math.PI * 2
        gl.push(Math.cos(lon) * Math.cos(b0) * R, Math.sin(b0) * R, Math.sin(lon) * Math.cos(b0) * R)
        gl.push(Math.cos(lon) * Math.cos(b1) * R, Math.sin(b1) * R, Math.sin(lon) * Math.cos(b1) * R)
      }
    }
    const gridGeo = new BufferGeometry()
    gridGeo.setAttribute('position', new BufferAttribute(new Float32Array(gl), 3))
    const gridMat = new MeshBasicMaterial({ color: 0x3b82f6, ...add, opacity: 0 })
    globe.add(new LineSegments(gridGeo, gridMat))

    const orbit = new Group()
    scene.add(orbit)
    orbit.add(
      new LineSegments(
        rings([
          { r: 1.95, tiltX: 1.32, tiltZ: 0.12, y: -0.05, delay: 1.5, speed: 0.12 },
          { r: 2.35, tiltX: 1.22, tiltZ: -0.18, y: 0.15, delay: 1.65, speed: -0.08 },
          { r: 1.6, tiltX: 0.35, tiltZ: 0.9, y: 0, delay: 1.8, speed: 0.16 },
        ]),
        new ShaderMaterial({ uniforms: U, vertexShader: ringVert, fragmentShader: ringFrag, ...add }),
      ),
    )

    const halo = new Mesh(
      new PlaneGeometry(7, 7),
      new ShaderMaterial({
        uniforms: U,
        vertexShader: uvVert,
        fragmentShader: `uniform float uIn; varying vec2 vUv; void main(){ float r = length(vUv-0.5)*2.0; gl_FragColor = vec4(vec3(0.15,0.45,1.0)*pow(smoothstep(1.0,0.0,r),2.2)*0.32*uIn,1.0); }`,
        ...add,
      }),
    )
    scene.add(halo)

    // rising sparks
    const S = small() ? 160 : 320
    const sp = new Float32Array(S * 3)
    const ss = new Float32Array(S)
    for (let i = 0; i < S; i++) {
      const a = Math.random() * Math.PI * 2
      const r = 0.4 + Math.random() * 3.4
      sp[i * 3] = Math.cos(a) * r
      sp[i * 3 + 1] = Math.random() * 6
      sp[i * 3 + 2] = Math.sin(a) * r
      ss[i] = Math.random()
    }
    const sparkGeo = new BufferGeometry()
    sparkGeo.setAttribute('position', new BufferAttribute(sp, 3))
    sparkGeo.setAttribute('aSeed', new BufferAttribute(ss, 1))
    sparkGeo.boundingSphere = new Sphere(new Vector3(0, 3, 0), 8)
    scene.add(new Points(sparkGeo, new ShaderMaterial({ uniforms: U, vertexShader: sparkVert, fragmentShader: sparkFrag, ...add })))

    // ---- framing: subject centre-right on desktop, centred on phones/tablets
    const look = new Vector3(0, 2.55, 0)
    const camBase = new Vector3()
    const layout = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      if (small()) {
        camera.clearViewOffset()
        camBase.set(0, 3.0, 17.5)
      } else {
        camera.setViewOffset(w, h, -w * 0.09, 0, w, h)
        camBase.set(0, 3.2, 13.5)
      }
      camera.updateProjectionMatrix()
    }
    layout()
    window.addEventListener('resize', layout)

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3)
    const v = new Vector3()
    const clock = new Clock()
    let raf = 0
    let visible = true

    const tick = () => {
      const t = clock.getElapsedTime() + offset
      U.uTime.value = t
      U.uIn.value = ease((t - 0.1) / 1.4)
      U.uIgnite.value = ease((t - 0.55) / 0.7)
      U.uBeam.value = ease((t - 0.95) / 0.7)
      U.uAssemble.value = Math.min(1.5, Math.max(0, (t - 1.05) / 1.1))
      rimMats.forEach((m, i) => (m.opacity = ease((t - 0.55 - i * 0.12) / 0.5) * 0.95))
      gridMat.opacity = ease((t - 1.7) / 0.8) * 0.16
      podium.scale.setScalar(0.9 + 0.1 * ease((t - 0.4) / 0.8))

      mouse.x += (mouse.tx - mouse.x) * 0.04
      mouse.y += (mouse.ty - mouse.y) * 0.04
      const intro = ease(t / 2.8)
      camera.position.set(camBase.x + mouse.x * 0.7, camBase.y + 1.6 * (1 - intro) - mouse.y * 0.35, camBase.z + 4 * (1 - intro))
      camera.lookAt(look)

      const gy = 3.05 + Math.sin(t * 0.8) * 0.05
      globe.position.y = gy
      orbit.position.y = gy
      globe.rotation.y = t * 0.18
      orbit.rotation.y = t * 0.06
      halo.position.set(0, gy, -1.2)
      halo.lookAt(camera.position)

      renderer.render(scene, camera)

      const w = el.clientWidth
      const h = el.clientHeight
      const spread = w < 640 ? 1.7 : w < 1024 ? 1.35 : 1 // phones: give the cards room
      OVERLAYS.forEach((o, i) => {
        const node = ovRefs.current[i]
        if (!node) return
        v.set(o.pos[0] * spread, o.pos[1] + Math.sin(t * 0.9 + i * 1.3) * 0.06, o.pos[2]).project(camera)
        const k = ease((t - o.at) / 0.7)
        node.style.transform = `translate(-50%, -50%) translate(${((v.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-v.y * 0.5 + 0.5) * h + (1 - k) * 40).toFixed(1)}px)`
        node.style.opacity = String(k)
      })
      if (visible && !reduced && !document.hidden) raf = requestAnimationFrame(tick)
    }

    // render only while the hero is on screen and the tab is visible
    const restart = () => {
      cancelAnimationFrame(raf)
      if (visible && !document.hidden && !reduced) raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      restart()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', restart)
    if (reduced) tick()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', layout)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', restart)
      scene.traverse((o) => {
        const m = o as Mesh
        m.geometry?.dispose()
        ;(m.material as Material | undefined)?.dispose()
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div ref={host} className="hero-scene" aria-hidden="true">
      {OVERLAYS.map((o, i) => (
        <div key={o.id} ref={(d) => void (ovRefs.current[i] = d)} className={`overlay ${o.mid ? 'mid-only' : ''}`} style={{ opacity: 0 }}>
          {o.kind === 'brand' ? <BrandCard id={o.id} /> : <CodePanel id={o.id} />}
        </div>
      ))}
    </div>
  )
}
