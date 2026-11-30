import { useEffect, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Clock,
  Group,
  IcosahedronGeometry,
  LineSegments,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene as Scene3,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
  WireframeGeometry,
  type Material,
} from 'three'

/**
 * Hero intro: "entering an engineering system".
 * 0.0s  deep black
 * 0.2s  cyan circuit traces grow from the bottom of the screen along the floor
 * 0.5s  3D grid reveals from near to far and starts flowing into depth
 * 1.0s  traces rise into a system core; particles fade in
 * 1.3s  tech nodes (Laravel, React, API, Database) appear, connected to the core
 * 3.0s+ ambient: slow flow, pulses travelling along traces, light mouse parallax
 * Everything is GPU-animated in shaders; labels are DOM chips positioned by projection.
 */

const INTRO_KEY = 'sw-intro-seen'

const gridVert = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;
  void main(){
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`
const gridFrag = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  varying vec2 vUv;
  varying float vDepth;
  float line(float x, float w){ float d = abs(fract(x) - 0.5); return smoothstep(w, 0.0, 0.5 - d); }
  void main(){
    vec2 g = vUv * vec2(48.0, 48.0);
    g.y += uTime * 0.45;
    float l = max(line(g.x, 0.03), line(g.y, 0.03));
    // reveal sweeps from the camera (bottom of screen) into the distance
    float reveal = 1.0 - smoothstep(uReveal * 40.0, uReveal * 40.0 + 6.0, vDepth);
    float fade = smoothstep(38.0, 5.0, vDepth) * smoothstep(1.5, 7.0, vDepth); // soft near the camera
    vec3 col = mix(vec3(0.06, 0.55, 0.75), vec3(0.49, 0.83, 0.99), smoothstep(30.0, 4.0, vDepth));
    gl_FragColor = vec4(col, l * fade * reveal * 0.26);
  }
`

const traceVert = /* glsl */ `
  uniform float uTime;
  attribute float aT;
  attribute float aDelay;
  attribute float aDur;
  attribute float aSeed;
  varying float vA;
  void main(){
    float prog = clamp((uTime - aDelay) / aDur, 0.0, 1.0);
    float drawn = step(aT, prog);
    float head = smoothstep(0.08, 0.0, abs(prog - aT)) * (1.0 - step(1.0, prog));
    float pulse = smoothstep(0.05, 0.0, abs(fract(uTime * 0.16 + aSeed) - aT));
    vA = drawn * (0.22 + 0.9 * pulse) + head * 1.2;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const traceFrag = /* glsl */ `
  varying float vA;
  void main(){
    gl_FragColor = vec4(0.49, 0.85, 1.0, clamp(vA, 0.0, 1.0));
  }
`

const dustVert = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uIn;
  attribute float aSize;
  attribute float aSeed;
  varying float vA;
  void main(){
    vec3 p = position;
    p.y = mod(p.y + uTime * (0.08 + aSeed * 0.12) + 3.0, 9.0) - 3.0;
    p.x += sin(uTime * 0.3 + aSeed * 12.0) * 0.08;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (22.0 / -mv.z);
    float tw = 0.55 + 0.45 * sin(uTime * 1.6 + aSeed * 40.0);
    vA = uIn * tw * smoothstep(26.0, 6.0, -mv.z);
  }
`
const dustFrag = /* glsl */ `
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float g = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(mix(vec3(0.49, 0.83, 0.99), vec3(0.65, 0.55, 0.98), 0.35), g * g * vA * 0.75);
  }
`

const coreVert = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`
const coreFrag = /* glsl */ `
  uniform float uTime;
  uniform float uIn;
  varying vec3 vN;
  varying vec3 vV;
  void main(){
    float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.2);
    vec3 col = mix(vec3(0.05, 0.25, 0.45), vec3(0.49, 0.85, 1.0), f);
    float beat = 0.85 + 0.15 * sin(uTime * 2.0);
    gl_FragColor = vec4(col * beat, (0.12 + f * 0.8) * uIn);
  }
`

type Path = { pts: [number, number, number][]; delay: number; dur: number }

/** Manhattan-style path between two points (right angles read as circuitry) */
function route(a: [number, number, number], b: [number, number, number], order: 'xz' | 'zx' | 'yx' | 'xy' = 'xz'): [number, number, number][] {
  const [ax, ay, az] = a
  const [bx, by, bz] = b
  if (order === 'xz') return [a, [bx, ay, az], [bx, ay, bz], b]
  if (order === 'zx') return [a, [ax, ay, bz], [bx, ay, bz], b]
  if (order === 'yx') return [a, [ax, by, az], [bx, by, az], b]
  return [a, [bx, ay, az], [bx, by, az], b]
}

function buildTraces(paths: Path[]) {
  const pos: number[] = []
  const t: number[] = []
  const delay: number[] = []
  const dur: number[] = []
  const seed: number[] = []
  for (const p of paths) {
    const segLen: number[] = []
    let total = 0
    for (let i = 1; i < p.pts.length; i++) {
      const [x0, y0, z0] = p.pts[i - 1]
      const [x1, y1, z1] = p.pts[i]
      const l = Math.hypot(x1 - x0, y1 - y0, z1 - z0)
      segLen.push(l)
      total += l
    }
    let acc = 0
    const s = Math.random()
    for (let i = 1; i < p.pts.length; i++) {
      const a = p.pts[i - 1]
      const b = p.pts[i]
      pos.push(...a, ...b)
      t.push(acc / total, (acc + segLen[i - 1]) / total)
      acc += segLen[i - 1]
      delay.push(p.delay, p.delay)
      dur.push(p.dur, p.dur)
      seed.push(s, s)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('aT', new BufferAttribute(new Float32Array(t), 1))
  g.setAttribute('aDelay', new BufferAttribute(new Float32Array(delay), 1))
  g.setAttribute('aDur', new BufferAttribute(new Float32Array(dur), 1))
  g.setAttribute('aSeed', new BufferAttribute(new Float32Array(seed), 1))
  return g
}

export type NodeDef = { id: string; label: string; sub: string; pos: [number, number, number]; at: number }

export const NODES: NodeDef[] = [
  { id: 'laravel', label: 'Laravel', sub: 'Backend core', pos: [-1.55, 1.35, -0.4], at: 1.3 },
  { id: 'react', label: 'React', sub: 'Interfaces', pos: [1.6, 1.25, 0.3], at: 1.5 },
  { id: 'api', label: 'REST API', sub: 'Integrations', pos: [-1.7, -0.55, 0.5], at: 1.7 },
  { id: 'db', label: 'Database', sub: 'MySQL · Redis', pos: [1.55, -0.7, -0.35], at: 1.9 },
]

const NODE_ICON: Record<string, string> = {
  laravel: 'M4 6l4-2 4 2v8l4 2 4-2v-4l-4-2-4 2',
  react: 'M12 12m-1.6 0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M12 5c4.4 0 8 3.1 8 7s-3.6 7-8 7-8-3.1-8-7 3.6-7 8-7z',
  api: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12',
  db: 'M5 6c0-1.4 3.1-2.5 7-2.5s7 1.1 7 2.5-3.1 2.5-7 2.5S5 7.4 5 6zM5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5',
}

export default function Scene() {
  const host = useRef<HTMLDivElement>(null)
  const labels = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const el = host.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const seen = sessionStorage.getItem(INTRO_KEY) === '1'
    sessionStorage.setItem(INTRO_KEY, '1')
    const offset = reduced ? 30 : seen ? 2.6 : 0 // repeat visits skip most of the intro

    const mobile = window.innerWidth < 768
    const renderer = new WebGLRenderer({ antialias: !mobile, alpha: true, powerPreference: 'high-performance' })
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5)
    renderer.setPixelRatio(dpr)
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.domElement.className = 'scene-canvas'
    el.prepend(renderer.domElement)

    const scene = new Scene3()
    const camera = new PerspectiveCamera(50, el.clientWidth / el.clientHeight, 0.1, 80)
    const camBase = new Vector3(0, 1.1, 9.5)
    camera.position.copy(camBase)

    const uniforms = {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uIn: { value: 0 },
      uPixelRatio: { value: dpr },
    }

    // --- floor grid flowing into depth
    const grid = new Mesh(
      new PlaneGeometry(90, 90, 1, 1),
      new ShaderMaterial({ uniforms, vertexShader: gridVert, fragmentShader: gridFrag, transparent: true, depthWrite: false }),
    )
    grid.rotation.x = -Math.PI / 2
    grid.position.y = -2.2
    scene.add(grid)

    // --- the system (core + nodes), sits right of the text on desktop
    const system = new Group()
    scene.add(system)
    const FLOOR = -2.2

    const core = new Mesh(
      new IcosahedronGeometry(0.42, 3),
      new ShaderMaterial({ uniforms, vertexShader: coreVert, fragmentShader: coreFrag, transparent: true, depthWrite: false, blending: AdditiveBlending }),
    )
    system.add(core)
    const coreWire = new LineSegments(
      new WireframeGeometry(new IcosahedronGeometry(0.72, 1)),
      new ShaderMaterial({
        uniforms,
        vertexShader: `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform float uIn; void main(){ gl_FragColor = vec4(0.49,0.85,1.0,0.22*uIn); }`,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    )
    system.add(coreWire)

    // system-space circuitry: core -> nodes, plus a ring between nodes
    const sysPaths: Path[] = []
    NODES.forEach((n, i) => sysPaths.push({ pts: route([0, 0, 0], n.pos, i % 2 ? 'yx' : 'xy'), delay: n.at - 0.35, dur: 0.45 }))
    sysPaths.push({ pts: route(NODES[0].pos, NODES[1].pos, 'xy'), delay: 2.1, dur: 0.6 })
    sysPaths.push({ pts: route(NODES[2].pos, NODES[3].pos, 'xy'), delay: 2.2, dur: 0.6 })
    sysPaths.push({ pts: route(NODES[0].pos, NODES[2].pos, 'yx'), delay: 2.3, dur: 0.5 })
    sysPaths.push({ pts: route(NODES[1].pos, NODES[3].pos, 'yx'), delay: 2.35, dur: 0.5 })
    const traceMat = new ShaderMaterial({ uniforms, vertexShader: traceVert, fragmentShader: traceFrag, transparent: true, depthWrite: false, blending: AdditiveBlending })
    system.add(new LineSegments(buildTraces(sysPaths), traceMat))

    // world-space floor traces: grow from the bottom of the screen and rise into the core
    const floorTraces = new LineSegments(new BufferGeometry(), traceMat)
    scene.add(floorTraces)
    const buildFloor = () => {
      const c = system.position
      const k = system.scale.x
      const starts: [number, number][] = [[-4.6, 6.5], [-2.2, 7], [0.4, 7.2], [2.8, 6.8], [5.2, 6.2], [-6.5, 5], [7, 4.8]]
      const rx = [-0.9, -0.45, 0, 0.45, 0.9, -1.2, 1.2]
      const rz = [0.6, -0.5, 0.4, -0.4, 0.5, 0, 0]
      const paths: Path[] = starts.map(([x, z], i) => {
        const bx = c.x + rx[i] * k
        const bz = c.z + rz[i] * k
        const floor = route([x + c.x * 0.3, FLOOR, z], [bx, FLOOR, bz], i % 2 ? 'zx' : 'xz')
        return { pts: [...floor, [bx, c.y - 0.45 * k, bz], [c.x, c.y, c.z]], delay: 0.15 + i * 0.09, dur: 1.15 }
      })
      floorTraces.geometry.dispose()
      floorTraces.geometry = buildTraces(paths)
    }

    // --- ambient particles
    const N = mobile ? 420 : 900
    const dp = new Float32Array(N * 3)
    const ds = new Float32Array(N)
    const dseed = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      dp[i * 3] = (Math.random() - 0.5) * 22
      dp[i * 3 + 1] = Math.random() * 9 - 3
      dp[i * 3 + 2] = -Math.random() * 16 + 4
      ds[i] = 0.7 + Math.random() * 1.6
      dseed[i] = Math.random()
    }
    const dustGeo = new BufferGeometry()
    dustGeo.setAttribute('position', new BufferAttribute(dp, 3))
    dustGeo.setAttribute('aSize', new BufferAttribute(ds, 1))
    dustGeo.setAttribute('aSeed', new BufferAttribute(dseed, 1))
    const dust = new Points(
      dustGeo,
      new ShaderMaterial({ uniforms, vertexShader: dustVert, fragmentShader: dustFrag, transparent: true, depthWrite: false, blending: AdditiveBlending }),
    )
    scene.add(dust)

    // --- layout: the system sits right of the text on desktop, above it on phones
    const place = () => {
      const w = el.clientWidth
      const wide = w >= 1024
      system.position.set(wide ? 3.6 : w >= 768 ? 2.4 : 0, wide ? 0.95 : w >= 768 ? 1.1 : 2.2, 0)
      system.scale.setScalar(wide ? 1 : 0.85)
      // phones: keep only the grid and particles so the text stays clean
      system.visible = w >= 768
      floorTraces.visible = w >= 768
      buildFloor()
    }
    place()

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const onResize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight)
      camera.aspect = el.clientWidth / el.clientHeight
      camera.updateProjectionMatrix()
      place()
    }
    window.addEventListener('resize', onResize)

    const v = new Vector3()
    const clock = new Clock()
    let raf = 0
    const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3)

    const frame = () => {
      const t = clock.getElapsedTime() + offset
      uniforms.uTime.value = t
      uniforms.uReveal.value = ease((t - 0.35) / 1.4)
      uniforms.uIn.value = ease((t - 0.9) / 1.1)

      mouse.x += (mouse.tx - mouse.x) * 0.035
      mouse.y += (mouse.ty - mouse.y) * 0.035
      // camera glides in during the intro, then breathes gently
      const intro = ease(t / 2.6)
      camera.position.set(camBase.x + mouse.x * 0.45, camBase.y + 0.9 * (1 - intro) - mouse.y * 0.25, camBase.z + 2.2 * (1 - intro))
      camera.lookAt(0, 0.4, 0)

      system.rotation.y = Math.sin(t * 0.18) * 0.12 + mouse.x * 0.12
      system.rotation.x = mouse.y * 0.05
      core.rotation.y = t * 0.4
      coreWire.rotation.y = -t * 0.15
      coreWire.rotation.x = t * 0.1

      // fade the scene behind content once the hero scrolls away
      const s = Math.min(1, window.scrollY / (window.innerHeight * 0.9))
      renderer.domElement.style.opacity = String(1 - s * 0.7)

      renderer.render(scene, camera)

      // position the DOM labels on their 3D anchors
      system.updateMatrixWorld()
      NODES.forEach((n, i) => {
        const lab = labels.current[i]
        if (!lab) return
        v.set(...n.pos).applyMatrix4(system.matrixWorld).project(camera)
        const x = (v.x * 0.5 + 0.5) * el.clientWidth
        const y = (-v.y * 0.5 + 0.5) * el.clientHeight
        const k = ease((t - n.at) / 0.6)
        const bob = Math.sin(t * 0.9 + i * 1.7) * 4
        lab.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${(y + bob + (1 - k) * 14).toFixed(1)}px) scale(${(0.92 + 0.08 * k).toFixed(3)})`
        lab.style.opacity = String(k * (1 - s * 0.85))
      })
      raf = requestAnimationFrame(frame)
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reduced) raf = requestAnimationFrame(frame)
    }
    document.addEventListener('visibilitychange', onVisibility)

    if (reduced) frame()
    else raf = requestAnimationFrame(frame)
    if (reduced) cancelAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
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
    <div ref={host} className="scene" aria-hidden="true">
      {NODES.map((n, i) => (
        <div key={n.id} ref={(d) => void (labels.current[i] = d)} className="node-chip" style={{ opacity: 0 }}>
          <span className="node-ico">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d={NODE_ICON[n.id]} />
            </svg>
          </span>
          <span>
            <span className="node-label">{n.label}</span>
            <span className="node-sub">{n.sub}</span>
          </span>
        </div>
      ))}
    </div>
  )
}
