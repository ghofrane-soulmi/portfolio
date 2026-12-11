/**
 * Decorative 3D hero: a glowing globe made of light points (continents from
 * Natural Earth), with an atmosphere halo, orbit rings, drifting particles, light streaks
 * and a pulsing marker on Tunis. Rose and lavender on a night-sky background.
 *
 * Loaded on demand (dynamic import) so three.js never weighs on the first page load.
 * The caller decides whether the device should run it at all (see useHero3d).
 * The globe is drawn over an HTML "anchor" element, so it lines up with the static
 * CSS fallback shown before (and instead of) the 3D.
 */
import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  FrontSide,
  Group,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Quaternion,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Timer,
  Vector3,
  WebGLRenderer,
  type Side,
} from 'three'
import { LAND_MASK_BASE64, LAND_POINT_COUNT } from './landMask'

export interface HeroSceneHandle {
  dispose(): void
}

const COLORS = {
  core: '#140a1c',
  land: '#c4b5fd',
  city: '#f472b6',
  ocean: '#7c3aed',
  rim: '#d8b4fe',
  halo: '#a78bfa',
  pink: '#ec4899',
  star: '#fbeaf3',
}
const TUNIS = { lat: 36.8065, lon: 10.1815 }
const R = 2
const FOV = 35
const CAMERA_Z = 12
const MAX_PIXEL_RATIO = 1.5
const DEG = Math.PI / 180

/** Small deterministic random generator, so the globe looks the same on every visit. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function fromLatLon(lat: number, lon: number, radius: number) {
  const phi = lat * DEG
  const lam = lon * DEG
  return new Vector3(
    radius * Math.cos(phi) * Math.sin(lam),
    radius * Math.sin(phi),
    radius * Math.cos(phi) * Math.cos(lam),
  )
}

/** Soft round sprite for points (generated, no image download). */
function makeSprite() {
  const size = 64
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.75)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return new CanvasTexture(c)
}

/** Fresnel glow: bright at the globe's edge, fading towards the center (front) or outwards (back). */
function makeGlowMaterial(color: string, side: Side, power: number, intensity: number) {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new Color(color) },
      uPower: { value: power },
      uIntensity: { value: intensity },
      uBack: { value: side === BackSide ? 1 : 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uPower;
      uniform float uIntensity;
      uniform float uBack;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float d = dot(normalize(vN), normalize(vV));
        float f = uBack > 0.5 ? pow(clamp(-d, 0.0, 1.0), uPower) : pow(1.0 - clamp(d, 0.0, 1.0), uPower);
        // Opacity follows brightness: the canvas is transparent, so dim edges must not cover the page.
        float a = clamp(f * uIntensity, 0.0, 1.0);
        gl_FragColor = vec4(uColor, a);
      }`,
    side,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  })
}

export function createHeroScene(
  canvas: HTMLCanvasElement,
  anchor: HTMLElement,
  onFirstFrame: () => void,
): HeroSceneHandle {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  renderer.setClearColor(0x000000, 0)

  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100)
  camera.position.set(0, 0, CAMERA_Z)

  const disposables: { dispose(): void }[] = []
  const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x)
  const sprite = track(makeSprite())
  const rand = seeded(7)

  // root: placed over the anchor. tilt: follows the mouse. spin: the globe's own rotation.
  const root = new Group()
  const tilt = new Group()
  const spin = new Group()
  scene.add(root)
  root.add(tilt)
  tilt.add(spin)
  tilt.rotation.x = 0.38

  // ---- Globe core (hides the points on the far side) ----------------------
  const core = new Mesh(
    track(new SphereGeometry(R, 64, 48)),
    track(new MeshBasicMaterial({ color: COLORS.core })),
  )
  spin.add(core)

  // ---- Land and ocean points ------------------------------------------------
  const mask = Uint8Array.from(atob(LAND_MASK_BASE64), (ch) => ch.charCodeAt(0))
  const golden = Math.PI * (3 - Math.sqrt(5))
  const positions: number[] = []
  const colors: number[] = []
  const land = new Color(COLORS.land)
  const city = new Color(COLORS.city)
  const ocean = new Color(COLORS.ocean)
  for (let i = 0; i < LAND_POINT_COUNT; i++) {
    const isLand = (mask[i >> 3]! >> (i & 7)) & 1
    if (!isLand && i % 4 !== 0) continue // sparse dots over the oceans
    const y = 1 - (i + 0.5) * (2 / LAND_POINT_COUNT)
    const ring = Math.sqrt(1 - y * y)
    const theta = golden * i
    const r = R * 1.004
    positions.push(r * ring * Math.sin(theta), r * y, r * ring * Math.cos(theta))
    let c: Color
    if (!isLand) c = ocean.clone().multiplyScalar(0.28)
    else if (rand() < 0.16) c = city.clone().multiplyScalar(1.0 + rand() * 0.3)
    else c = land.clone().multiplyScalar(0.75 + rand() * 0.35)
    colors.push(c.r, c.g, c.b)
  }
  const dotsGeo = track(new BufferGeometry())
  dotsGeo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  dotsGeo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  const dots = new Points(
    dotsGeo,
    track(
      new PointsMaterial({
        size: 0.062,
        map: sprite,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    ),
  )
  spin.add(dots)

  // ---- Rim light and atmosphere halo ---------------------------------------
  const rim = new Mesh(
    track(new SphereGeometry(R * 1.004, 64, 48)),
    track(makeGlowMaterial(COLORS.rim, FrontSide, 4.5, 0.85)),
  )
  const halo = new Mesh(
    track(new SphereGeometry(R * 1.22, 64, 48)),
    track(makeGlowMaterial(COLORS.halo, BackSide, 2.6, 0.75)),
  )
  tilt.add(rim, halo)

  // ---- Light streaks shooting out of the surface ---------------------------
  const streakPos: number[] = []
  const streakCol: number[] = []
  for (let i = 0; i < 26; i++) {
    const dir = new Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).normalize()
    const start = dir.clone().multiplyScalar(R * 1.06)
    const end = dir.clone().multiplyScalar(R * (1.25 + rand() * 0.6))
    streakPos.push(start.x, start.y, start.z, end.x, end.y, end.z)
    const c = new Color(rand() < 0.5 ? COLORS.city : COLORS.land).multiplyScalar(0.9)
    streakCol.push(c.r, c.g, c.b, 0, 0, 0) // fades to nothing (additive)
  }
  const streakGeo = track(new BufferGeometry())
  streakGeo.setAttribute('position', new Float32BufferAttribute(streakPos, 3))
  streakGeo.setAttribute('color', new Float32BufferAttribute(streakCol, 3))
  spin.add(
    new LineSegments(
      streakGeo,
      track(
        new LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      ),
    ),
  )

  // ---- Tunis marker: a bright point and a pulsing ring ---------------------
  const tunisPos = fromLatLon(TUNIS.lat, TUNIS.lon, R * 1.012)
  const markerGeo = track(new BufferGeometry())
  markerGeo.setAttribute('position', new Float32BufferAttribute(tunisPos.toArray(), 3))
  spin.add(
    new Points(
      markerGeo,
      track(
        new PointsMaterial({
          size: 0.2,
          map: sprite,
          color: COLORS.city,
          transparent: true,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      ),
    ),
  )
  const pulseMat = track(
    new MeshBasicMaterial({
      color: COLORS.city,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
    }),
  )
  const pulse = new Mesh(track(new RingGeometry(0.05, 0.075, 40)), pulseMat)
  pulse.position.copy(tunisPos)
  pulse.quaternion.copy(
    new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), tunisPos.clone().normalize()),
  )
  spin.add(pulse)

  // ---- Orbit rings of dots ----------------------------------------------------
  function orbitRing(radius: number, count: number, color: string, dash: number) {
    const pts: number[] = []
    for (let i = 0; i < count; i++) {
      if (dash && Math.floor(i / dash) % 2 === 1) continue
      const a = (i / count) * Math.PI * 2
      pts.push(Math.cos(a) * radius, 0, Math.sin(a) * radius)
    }
    const geo = track(new BufferGeometry())
    geo.setAttribute('position', new Float32BufferAttribute(pts, 3))
    return new Points(
      geo,
      track(
        new PointsMaterial({
          size: 0.07,
          map: sprite,
          color,
          transparent: true,
          opacity: 1,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      ),
    )
  }
  const rings = new Group()
  rings.rotation.set(1.22, 0, -0.32)
  const ringA = orbitRing(R * 1.42, 240, COLORS.land, 0)
  const ringB = orbitRing(R * 1.66, 180, COLORS.city, 6)
  rings.add(ringA, ringB)
  tilt.add(rings)

  // ---- Drifting particles around the globe ---------------------------------
  const partPos: number[] = []
  const partCol: number[] = []
  const palette = [COLORS.star, COLORS.land, COLORS.city].map((c) => new Color(c))
  for (let i = 0; i < 700; i++) {
    const dir = new Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).normalize()
    const p = dir.multiplyScalar(R * (1.3 + rand() * 2.3))
    partPos.push(p.x, p.y, p.z)
    const c = palette[Math.floor(rand() * palette.length)]!.clone().multiplyScalar(
      0.35 + rand() * 0.5,
    )
    partCol.push(c.r, c.g, c.b)
  }
  const partGeo = track(new BufferGeometry())
  partGeo.setAttribute('position', new Float32BufferAttribute(partPos, 3))
  partGeo.setAttribute('color', new Float32BufferAttribute(partCol, 3))
  const particles = new Points(
    partGeo,
    track(
      new PointsMaterial({
        size: 0.055,
        map: sprite,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    ),
  )
  root.add(particles)

  // ---- Sizing: draw the globe over the anchor element ----------------------
  let pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
  const halfHeight = Math.tan(MathUtils.degToRad(FOV / 2)) * CAMERA_Z
  function layout() {
    const c = canvas.getBoundingClientRect()
    const a = anchor.getBoundingClientRect()
    if (!c.width || !c.height) return
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(c.width, c.height, false)
    camera.aspect = c.width / c.height
    camera.updateProjectionMatrix()
    const unitsPerPx = (2 * halfHeight) / c.height
    const cx = a.left + a.width / 2 - (c.left + c.width / 2)
    const cy = a.top + a.height / 2 - (c.top + c.height / 2)
    root.position.set(cx * unitsPerPx, -cy * unitsPerPx, 0)
    root.scale.setScalar(((a.width / 2) * unitsPerPx) / R)
    renderOnce()
  }
  const resizeObserver = new ResizeObserver(layout)
  resizeObserver.observe(canvas)
  resizeObserver.observe(anchor)

  // ---- Mouse: the globe leans gently towards the pointer -------------------
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  function onPointerMove(e: PointerEvent) {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true })

  // ---- Animation ----------------------------------------------------------
  const timer = new Timer()
  let elapsed = 0
  let slowFrames = 0
  let firstFrameDone = false
  const startSpin = -TUNIS.lon * DEG - 0.35 // Tunis just left of center at first

  function update(dt: number) {
    elapsed += dt
    const ease = Math.min(1, dt * 2)
    pointer.x += (pointer.tx - pointer.x) * ease
    pointer.y += (pointer.ty - pointer.y) * ease
    tilt.rotation.y = pointer.x * 0.18
    tilt.rotation.x = 0.38 + pointer.y * 0.1
    spin.rotation.y = startSpin + elapsed * 0.05
    rings.rotation.y = elapsed * 0.04
    ringB.rotation.y = -elapsed * 0.03
    particles.rotation.y = -elapsed * 0.012
    const t = (elapsed % 2.4) / 2.4
    pulse.scale.setScalar(1 + t * 2.4)
    pulseMat.opacity = 0.9 * (1 - t)
  }

  function renderOnce() {
    renderer.render(scene, camera)
  }

  function frame(time: number) {
    timer.update(time)
    const dt = Math.min(timer.getDelta(), 0.1)
    // Adaptive quality: if frames stay slow, render fewer pixels.
    slowFrames = dt > 0.025 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
    if (slowFrames > 45 && pixelRatio > 0.75) {
      pixelRatio = Math.max(0.75, pixelRatio - 0.25)
      slowFrames = 0
      layout()
    }
    update(dt)
    renderOnce()
    if (!firstFrameDone) {
      firstFrameDone = true
      onFirstFrame()
    }
  }

  // ---- Run only while visible ---------------------------------------------
  let onScreen = true
  let running = false
  let compiled = false
  let disposed = false
  function syncLoop() {
    const shouldRun = onScreen && document.visibilityState === 'visible' && compiled
    if (shouldRun === running) return
    running = shouldRun
    if (running) timer.reset()
    renderer.setAnimationLoop(running ? frame : null)
  }
  const visibilityObserver = new IntersectionObserver((entries) => {
    onScreen = entries.some((e) => e.isIntersecting)
    syncLoop()
  })
  visibilityObserver.observe(canvas)
  const onVisibilityChange = () => syncLoop()
  document.addEventListener('visibilitychange', onVisibilityChange)

  // Compile shaders off the main thread where the browser supports it, then start.
  update(0)
  layout()
  renderer
    .compileAsync(scene, camera)
    .catch(() => {})
    .then(() => {
      if (disposed) return
      compiled = true
      syncLoop()
    })

  function dispose() {
    disposed = true
    renderer.setAnimationLoop(null)
    resizeObserver.disconnect()
    visibilityObserver.disconnect()
    window.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('visibilitychange', onVisibilityChange)
    for (const d of disposables) d.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }

  return { dispose }
}
