import { useEffect, useRef } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Clock, Group, IcosahedronGeometry, LineBasicMaterial, LineSegments, type Material, Mesh, PerspectiveCamera, PlaneGeometry, Points, Scene as Scene3, ShaderMaterial, Sphere, Vector3, WebGLRenderer, WireframeGeometry } from 'three'

/**
 * Background: an "orbit" system (Madar identity) drawn fully on the GPU.
 * - ~14k particles on tilted orbital rings + far star dust (one draw call, shader-animated)
 * - a fresnel-lit core
 * - a perspective grid floor that scrolls toward the camera
 * Pauses when the tab is hidden; renders a single still frame for prefers-reduced-motion.
 */

const ringVert = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aRadius;
  attribute float aAngle;
  attribute float aSpeed;
  attribute vec2 aTilt;
  attribute float aSize;
  attribute float aHue;
  varying float vHue;
  varying float vFade;

  mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,-s, 0.,s,c); }
  mat3 rotZ(float a){ float c=cos(a), s=sin(a); return mat3(c,-s,0., s,c,0., 0.,0.,1.); }

  void main(){
    float a = aAngle + uTime * aSpeed;
    float wobble = sin(a * 3.0 + aRadius * 2.0 + uTime * 0.6) * 0.08 * aRadius;
    vec3 p = vec3(cos(a) * (aRadius + wobble), sin(a * 5.0 + uTime) * 0.04 * aRadius, sin(a) * (aRadius + wobble));
    p = rotZ(aTilt.y) * rotX(aTilt.x) * p;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (34.0 / -mv.z);
    vHue = aHue;
    vFade = smoothstep(26.0, 6.0, -mv.z);
  }
`

const ringFrag = /* glsl */ `
  varying float vHue;
  varying float vFade;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.0, d);
    vec3 cyan = vec3(0.49, 0.83, 0.99);
    vec3 violet = vec3(0.65, 0.55, 0.98);
    vec3 gold = vec3(0.91, 0.77, 0.42);
    vec3 col = mix(cyan, violet, smoothstep(0.0, 0.7, vHue));
    col = mix(col, gold, smoothstep(0.86, 1.0, vHue));
    gl_FragColor = vec4(col, glow * glow * (0.35 + 0.65 * vFade));
  }
`

const coreVert = /* glsl */ `
  uniform float uTime;
  varying vec3 vN;
  varying vec3 vView;
  void main(){
    vec3 p = position + normal * sin(position.y * 4.0 + uTime * 1.4) * 0.035;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vN = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`
const coreFrag = /* glsl */ `
  uniform float uTime;
  varying vec3 vN;
  varying vec3 vView;
  void main(){
    float f = pow(1.0 - max(dot(vN, vView), 0.0), 2.4);
    vec3 col = mix(vec3(0.20, 0.10, 0.55), vec3(0.49, 0.83, 0.99), f);
    col += vec3(0.91, 0.77, 0.42) * pow(f, 6.0) * (0.6 + 0.4 * sin(uTime * 1.7));
    gl_FragColor = vec4(col, 0.18 + f * 0.85);
  }
`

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
  varying vec2 vUv;
  varying float vDepth;
  float line(float x, float w){ float d = abs(fract(x) - 0.5); return smoothstep(w, 0.0, 0.5 - d); }
  void main(){
    vec2 g = vUv * vec2(40.0, 40.0);
    g.y += uTime * 0.35;
    float l = max(line(g.x, 0.035), line(g.y, 0.035));
    float fade = smoothstep(34.0, 6.0, vDepth) * smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
    vec3 col = mix(vec3(0.25, 0.20, 0.65), vec3(0.49, 0.83, 0.99), vUv.y);
    gl_FragColor = vec4(col, l * fade * 0.38);
  }
`

function buildRings(): BufferGeometry {
  const rings = [
    { r: 2.4, n: 2200, tilt: [1.25, 0.25], speed: 0.22, hue: 0.05 },
    { r: 3.3, n: 2600, tilt: [1.05, -0.45], speed: -0.15, hue: 0.35 },
    { r: 4.4, n: 3000, tilt: [1.45, 0.65], speed: 0.1, hue: 0.6 },
    { r: 5.6, n: 2600, tilt: [0.9, -0.2], speed: -0.07, hue: 0.92 },
  ]
  const dust = 3600
  const total = rings.reduce((s, r) => s + r.n, 0) + dust
  const radius = new Float32Array(total)
  const angle = new Float32Array(total)
  const speed = new Float32Array(total)
  const tilt = new Float32Array(total * 2)
  const size = new Float32Array(total)
  const hue = new Float32Array(total)
  let i = 0
  for (const ring of rings) {
    for (let k = 0; k < ring.n; k++, i++) {
      radius[i] = ring.r + (Math.random() - 0.5) * 0.35 * (Math.random() < 0.15 ? 4 : 1)
      angle[i] = Math.random() * Math.PI * 2
      speed[i] = ring.speed * (0.85 + Math.random() * 0.3)
      tilt[i * 2] = ring.tilt[0]
      tilt[i * 2 + 1] = ring.tilt[1]
      size[i] = Math.random() < 0.04 ? 3.2 : 0.9 + Math.random() * 1.1
      hue[i] = Math.min(1, Math.max(0, ring.hue + (Math.random() - 0.5) * 0.25))
    }
  }
  for (let k = 0; k < dust; k++, i++) {
    radius[i] = 8 + Math.random() * 16
    angle[i] = Math.random() * Math.PI * 2
    speed[i] = 0.004 + Math.random() * 0.01
    tilt[i * 2] = Math.random() * Math.PI
    tilt[i * 2 + 1] = Math.random() * Math.PI
    size[i] = 0.6 + Math.random() * 1.4
    hue[i] = Math.random()
  }
  const g = new BufferGeometry()
  // position is unused by the shader but required for bounds; keep it tiny
  g.setAttribute('position', new BufferAttribute(new Float32Array(total * 3), 3))
  g.setAttribute('aRadius', new BufferAttribute(radius, 1))
  g.setAttribute('aAngle', new BufferAttribute(angle, 1))
  g.setAttribute('aSpeed', new BufferAttribute(speed, 1))
  g.setAttribute('aTilt', new BufferAttribute(tilt, 2))
  g.setAttribute('aSize', new BufferAttribute(size, 1))
  g.setAttribute('aHue', new BufferAttribute(hue, 1))
  g.boundingSphere = new Sphere(new Vector3(), 30)
  return g
}

export default function Scene() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' })
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    renderer.setPixelRatio(dpr)
    renderer.setSize(el.clientWidth, el.clientHeight)
    el.appendChild(renderer.domElement)

    const scene = new Scene3()
    const camera = new PerspectiveCamera(55, el.clientWidth / el.clientHeight, 0.1, 100)
    camera.position.set(0, 1.4, 11)

    const uniforms = { uTime: { value: 0 }, uPixelRatio: { value: dpr } }
    const system = new Group()
    scene.add(system)

    const rings = new Points(
      buildRings(),
      new ShaderMaterial({ uniforms, vertexShader: ringVert, fragmentShader: ringFrag, transparent: true, depthWrite: false, blending: AdditiveBlending }),
    )
    system.add(rings)

    const core = new Mesh(
      new IcosahedronGeometry(1.15, 5),
      new ShaderMaterial({ uniforms, vertexShader: coreVert, fragmentShader: coreFrag, transparent: true, depthWrite: false, blending: AdditiveBlending }),
    )
    system.add(core)
    const wire = new LineSegments(
      new WireframeGeometry(new IcosahedronGeometry(1.5, 1)),
      new LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.16, blending: AdditiveBlending, depthWrite: false }),
    )
    system.add(wire)

    const grid = new Mesh(
      new PlaneGeometry(80, 80, 1, 1),
      new ShaderMaterial({ uniforms, vertexShader: gridVert, fragmentShader: gridFrag, transparent: true, depthWrite: false }),
    )
    grid.rotation.x = -Math.PI / 2
    grid.position.y = -4.2
    scene.add(grid)

    // layout: system sits to the right on wide screens, centred on phones
    const place = () => {
      const w = el.clientWidth
      system.position.x = w > 1024 ? 3.4 : w > 640 ? 1.6 : 0
      system.position.y = w > 640 ? 0.3 : 1.6
      system.scale.setScalar(w > 640 ? 1 : 0.8)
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

    const clock = new Clock()
    let raf = 0
    const frame = () => {
      const t = clock.getElapsedTime()
      uniforms.uTime.value = t
      const scroll = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight)
      // full strength in the hero, calmer behind the content
      renderer.domElement.style.opacity = String(1 - Math.min(1, window.scrollY / window.innerHeight) * 0.62)
      mouse.x += (mouse.tx - mouse.x) * 0.04
      mouse.y += (mouse.ty - mouse.y) * 0.04
      system.rotation.y = t * 0.05 + scroll * 2.2 + mouse.x * 0.25
      system.rotation.x = mouse.y * 0.12
      core.rotation.y = t * 0.3
      wire.rotation.y = -t * 0.12
      wire.rotation.x = t * 0.07
      camera.position.x = mouse.x * 0.6
      camera.position.y = 1.4 - mouse.y * 0.35 - scroll * 1.2
      camera.position.z = 11 + scroll * 3
      camera.lookAt(system.position.x * 0.35, 0, 0)
      renderer.render(scene, camera)
      raf = requestAnimationFrame(frame)
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reduced) raf = requestAnimationFrame(frame)
    }
    document.addEventListener('visibilitychange', onVisibility)

    if (reduced) {
      uniforms.uTime.value = 8
      renderer.render(scene, camera)
    } else {
      raf = requestAnimationFrame(frame)
    }
    requestAnimationFrame(() => el.classList.add('is-ready'))

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      scene.traverse((o) => {
        const m = o as Mesh
        m.geometry?.dispose()
        const mat = m.material as Material | undefined
        mat?.dispose()
      })
      renderer.dispose()
      el.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={host} className="scene" aria-hidden="true" />
}
