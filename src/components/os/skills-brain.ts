// The brain of the Skills app (docs/design/os/spec.md §5.3): a WebGL scene drawn over the list of
// skills, and one line per group from its heading to its area of the brain. Loaded on demand, by
// skills.tsx, the first time the window is wide enough to show it.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

import type { SkillGroupId } from '@/content/types'

// 0.9 MB: geometry in meshopt, textures in WebP (the 2.7 MB original, compressed with
// `gltf-transform optimize --compress meshopt --texture-compress webp --simplify false`).
// Imported rather than in public/: the build fingerprints it, so it is cached for good.
import MODEL_URL from './brain.glb?url'
const SVG_NS = 'http://www.w3.org/2000/svg'

/**
 * Where each group is tied, in the model's space: y is up, the forehead is at −z and the model is
 * about 1.1 × 1.9 × 1.8. The point is then dropped onto the surface along the line to `CENTER`.
 */
const AREAS: Record<SkillGroupId, [number, number, number]> = {
  frontend: [-0.3, 0.55, -0.7], // frontal lobe: the front
  practices: [0.3, 0.75, -0.45], // prefrontal cortex: judgement
  ai: [-0.2, 0.95, 0.15], // parietal lobe, at the top
  data: [0.6, 0.2, -0.05], // temporal lobe: memory
  backend: [-0.25, 0.5, 0.8], // occipital lobe: the back
  devops: [0.3, -0.35, 0.55], // cerebellum: what keeps it running
  past: [0, -0.9, 0.37], // brain stem: the old reflexes
}
const CENTER = new THREE.Vector3(0, 0.25, 0)

/** Radians per second of the idle turn: one turn in about 30 seconds. */
const IDLE_SPEED = 0.2
const DRAG_SPEED = 0.01
const MAX_PITCH = 0.6
const START = { yaw: Math.PI - 0.7, pitch: 0.15 }
/** How far from straight ahead, in radians, an active area is turned towards its group's column. */
const ACTIVE_LEAN = 0.6

/**
 * Draws the brain in `stage` and the links in `root`, whose `[data-group]` elements are the groups.
 * Rejects when WebGL or the model is not available. Resolves to what removes everything it added.
 */
export async function mountBrain(
  root: HTMLElement,
  stage: HTMLElement,
  reducedMotion: boolean,
): Promise<() => void> {
  const css = getComputedStyle(root)
  const brand = (token: string) => new THREE.Color(css.getPropertyValue(token).trim())
  const cyan = brand('--cyan')
  const signal = brand('--signal')

  const canvas = document.createElement('canvas')
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  // The model is metallic: without something to reflect it renders black.
  scene.environment = pmrem.fromScene(new RoomEnvironment()).texture
  // Dimmed: the panels stay dark, as painted, and the traces stand out.
  scene.environmentIntensity = 0.1
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20)

  const cleanups: (() => void)[] = [() => pmrem.dispose(), () => renderer.dispose()]
  const dispose = () => cleanups.forEach((cleanup) => cleanup())
  let model: THREE.Object3D
  try {
    model = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(MODEL_URL)).scene
  } catch (error) {
    dispose()
    throw error
  }
  model.traverse((object) => {
    const material = (object as THREE.Mesh).material
    if (material instanceof THREE.MeshStandardMaterial) {
      // The circuit traces are painted in the colour texture: lit from within, they glow.
      material.emissiveMap = material.map
      material.emissive.setScalar(1)
      material.emissiveIntensity = 1
    }
  })
  const pivot = new THREE.Group()
  pivot.add(model)
  scene.add(pivot)
  pivot.updateMatrixWorld(true)

  const groups = [...root.querySelectorAll<HTMLElement>('[data-group]')]
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('class', 'skills__links')
  svg.setAttribute('aria-hidden', 'true')
  // About 6px on screen.
  const dot = new THREE.SphereGeometry(0.012)
  const raycaster = new THREE.Raycaster()
  const links = groups.map((element) => {
    const out = new THREE.Vector3(...AREAS[element.dataset.group as SkillGroupId])
      .sub(CENTER)
      .normalize()
    raycaster.set(CENTER.clone().addScaledVector(out, 3), out.clone().negate())
    const point = raycaster.intersectObject(model)[0]?.point ?? CENTER.clone().add(out)
    const marker = new THREE.Mesh(dot, new THREE.MeshBasicMaterial({ color: cyan }))
    marker.position.copy(point).addScaledVector(out, 0.02)
    pivot.add(marker)
    const line = svg.appendChild(document.createElementNS(SVG_NS, 'polyline'))
    // Focusable only while there is a brain to turn: focus does what the pointer does.
    element.tabIndex = 0
    const heading = element.querySelector('h3') ?? element
    // `side`: −1 for a group left of the brain, 1 for one on its right; set at each frame.
    return { element, heading, point, marker, line, side: 1 }
  })
  const glow = new THREE.PointLight(cyan, 0, 1.2)
  pivot.add(glow)

  let yaw = START.yaw
  let pitch = START.pitch
  let active = -1
  function setActive(index: number) {
    if (index === active) return
    active = index
    links.forEach(({ element, marker, line, point }, i) => {
      marker.material.color.copy(i === active ? signal : cyan)
      marker.scale.setScalar(i === active ? 1.5 : 1)
      line.toggleAttribute('data-active', i === active)
      element.toggleAttribute('data-active', i === active)
      if (i === active) glow.position.copy(point).multiplyScalar(1.2)
    })
    glow.intensity = active < 0 ? 0 : 6
  }
  const onOver = (event: Event) =>
    setActive(groups.indexOf((event.target as Element).closest<HTMLElement>('[data-group]')!))
  // A finger leaves as soon as it lifts: a tapped group stays active until a tap elsewhere.
  const onLeave = (event: PointerEvent) => event.pointerType === 'mouse' && setActive(-1)
  const onBlur = () => setActive(-1)
  root.addEventListener('pointerover', onOver)
  root.addEventListener('pointerleave', onLeave)
  root.addEventListener('focusin', onOver)
  root.addEventListener('focusout', onBlur)

  let drag: { id: number; x: number; y: number } | null = null
  const onDown = (event: PointerEvent) => {
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY }
    canvas.setPointerCapture(event.pointerId)
  }
  const onMove = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return
    yaw += (event.clientX - drag.x) * DRAG_SPEED
    pitch = THREE.MathUtils.clamp(
      pitch + (event.clientY - drag.y) * DRAG_SPEED,
      -MAX_PITCH,
      MAX_PITCH,
    )
    drag = { id: drag.id, x: event.clientX, y: event.clientY }
  }
  const onUp = () => (drag = null)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, onUp)
  }

  const world = new THREE.Vector3()
  const toCamera = new THREE.Vector3()
  let frame = 0
  let last = 0
  let size = { width: 0, height: 0 }
  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    const dt = Math.min((now - last) / 1000, 0.1)
    last = now
    const width = stage.clientWidth
    const height = stage.clientHeight
    if (!width || !height) return
    if (width !== size.width || height !== size.height) {
      size = { width, height }
      renderer.setSize(width, height)
      camera.aspect = width / height
      // The brain is taller than wide: in a narrow stage the camera steps back to keep its sides.
      camera.position.z = 3.7 / Math.min(1, camera.aspect * 1.1)
      camera.updateProjectionMatrix()
    }
    if (!drag) {
      const target = links[active]
      if (target) {
        // The area of the active group turns to face the visitor, leaning towards its group.
        const { point, side } = target
        const rest = -Math.atan2(point.x, point.z) + side * ACTIVE_LEAN - yaw
        const shortest = Math.atan2(Math.sin(rest), Math.cos(rest))
        yaw += reducedMotion ? shortest : shortest * Math.min(1, dt * 5)
      } else if (!reducedMotion) {
        yaw += IDLE_SPEED * dt
      }
    }
    pivot.rotation.set(pitch, yaw, 0)
    pivot.updateMatrixWorld(true)

    const rootBox = root.getBoundingClientRect()
    const stageBox = stage.getBoundingClientRect()
    for (const link of links) {
      const { heading, point, line } = link
      world.copy(point).applyMatrix4(pivot.matrixWorld)
      toCamera.copy(camera.position).sub(world)
      const facing = world.dot(toCamera) > 0
      world.project(camera)
      const box = heading.getBoundingClientRect()
      link.side = box.left + box.width / 2 < stageBox.left + width / 2 ? -1 : 1
      // Level from the heading to the edge of the stage, then one bend to the area. The bend is
      // drawn only while the area is in sight on the group's half of the brain, so that no line
      // crosses the brain; the rest of the time the link stops at the stage, dimmed.
      const near = facing && world.x * link.side > 0
      line.toggleAttribute('data-far', !near)
      const fromX = (link.side < 0 ? box.right : box.left) - rootBox.left
      const fromY = box.top + box.height / 2 - rootBox.top
      const edgeX = (link.side < 0 ? stageBox.left : stageBox.right) - rootBox.left
      const x = stageBox.left - rootBox.left + ((world.x + 1) / 2) * width
      const y = stageBox.top - rootBox.top + ((1 - world.y) / 2) * height
      line.setAttribute(
        'points',
        `${fromX},${fromY} ${edgeX},${fromY}` + (near ? ` ${x},${y}` : ''),
      )
    }
    renderer.render(scene, camera)
  }

  // Nothing is drawn while the window is closed, minimised or too narrow for the brain.
  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry?.isIntersecting) frame = requestAnimationFrame(draw)
  })
  stage.append(canvas)
  root.append(svg)
  visibility.observe(stage)

  cleanups.push(() => {
    cancelAnimationFrame(frame)
    visibility.disconnect()
    root.removeEventListener('pointerover', onOver)
    root.removeEventListener('pointerleave', onLeave)
    root.removeEventListener('focusin', onOver)
    root.removeEventListener('focusout', onBlur)
    for (const { element } of links) {
      element.removeAttribute('tabindex')
      element.removeAttribute('data-active')
    }
    canvas.remove()
    svg.remove()
  })
  return dispose
}
