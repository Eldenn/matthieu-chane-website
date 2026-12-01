// The brain of the Skills app (docs/design/os/spec.md §5.3): a WebGL scene drawn over the list of
// skills, and one line per group from its heading to its area of the brain. Loaded on demand, by
// skills.tsx, the first time the window is wide enough to show it.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

import type { SkillGroupId } from '@/content/types'

const MODEL_URL = '/skills/brain.glb'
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
    model = (await new GLTFLoader().loadAsync(MODEL_URL)).scene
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
  const dot = new THREE.SphereGeometry(0.03)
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
    const line = svg.appendChild(document.createElementNS(SVG_NS, 'line'))
    return { element, heading: element.querySelector('h3') ?? element, point, marker, line }
  })
  const glow = new THREE.PointLight(cyan, 0, 1.2)
  pivot.add(glow)

  let yaw = START.yaw
  let pitch = START.pitch
  let active = -1
  function setActive(index: number) {
    if (index === active) return
    active = index
    links.forEach(({ marker, line, point }, i) => {
      marker.material.color.copy(i === active ? signal : cyan)
      marker.scale.setScalar(i === active ? 2 : 1)
      line.toggleAttribute('data-active', i === active)
      if (i === active) glow.position.copy(point).multiplyScalar(1.2)
    })
    glow.intensity = active < 0 ? 0 : 6
  }
  const onOver = (event: PointerEvent) =>
    setActive(groups.indexOf((event.target as Element).closest<HTMLElement>('[data-group]')!))
  const onLeave = () => setActive(-1)
  root.addEventListener('pointerover', onOver)
  root.addEventListener('pointerleave', onLeave)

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
        // The area of the group under the pointer turns to face the visitor.
        const { point } = target
        const rest = -Math.atan2(point.x, point.z) - yaw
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
    for (const { heading, point, line } of links) {
      world.copy(point).applyMatrix4(pivot.matrixWorld)
      toCamera.copy(camera.position).sub(world)
      // An area on the far side of the brain keeps its link, dimmed.
      line.toggleAttribute('data-far', world.dot(toCamera) < 0)
      world.project(camera)
      const x = stageBox.left - rootBox.left + ((world.x + 1) / 2) * width
      const y = stageBox.top - rootBox.top + ((1 - world.y) / 2) * height
      const box = heading.getBoundingClientRect()
      // From the point of the heading's box that is nearest to the area.
      const fromX = THREE.MathUtils.clamp(x + rootBox.left, box.left, box.right) - rootBox.left
      const fromY = THREE.MathUtils.clamp(y + rootBox.top, box.top, box.bottom) - rootBox.top
      line.setAttribute('x1', String(fromX))
      line.setAttribute('y1', String(fromY))
      line.setAttribute('x2', String(x))
      line.setAttribute('y2', String(y))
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
    canvas.remove()
    svg.remove()
  })
  return dispose
}
