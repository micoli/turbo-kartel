import * as THREE from 'three'
import { edgeOf, locate, PAD_LENGTH, PAD_WIDTH, pointAt, type Track } from '../shared/track/track'
import { model } from './assets'

const SCENERY_SPACING = 18
const KERB = 0.7

// A strip following the road between two offsets from its centre line.
const ribbon = (track: Track, from: number, to: number, lift: number, colorAt: (i: number) => THREE.Color) => {
  const positions: number[] = []
  const colors: number[] = []
  const count = track.samples.length
  for (let i = 0; i < count; i++) {
    const corner = (k: number, offset: number) => {
      const { x, y, z, dx, dz } = track.samples[k % count]
      return [x + dz * offset, y + lift, z - dx * offset]
    }
    const [a, b, c, d] = [corner(i, from), corner(i, to), corner(i + 1, from), corner(i + 1, to)]
    positions.push(...a, ...c, ...b, ...b, ...c, ...d)
    const { r, g, b: blue } = colorAt(i)
    for (let v = 0; v < 6; v++) colors.push(r, g, blue)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))
  mesh.receiveShadow = true
  return mesh
}

const road = (track: Track) => {
  const { theme, width, walls } = track.def
  const half = width / 2
  const edge = edgeOf(track)
  const asphalt = new THREE.Color(theme.road)
  const stripe = new THREE.Color(theme.edge)
  const white = new THREE.Color('#e8e8e8')
  const shoulder = new THREE.Color(theme.ground).multiplyScalar(0.8)
  const kerb = (i: number) => (Math.floor(i / 2) % 2 ? stripe : white)
  const parts = [
    ribbon(track, -half, half, 0.02, (i) => (i % 8 < 4 ? asphalt : asphalt.clone().multiplyScalar(1.08))),
    ribbon(track, -half - KERB, -half, 0.04, kerb),
    ribbon(track, half, half + KERB, 0.04, kerb),
    ribbon(track, -edge, -half - KERB, 0, () => shoulder),
    ribbon(track, half + KERB, edge, 0, () => shoulder),
    ribbon(track, -0.12, 0.12, 0.05, (i) => (i % 5 < 2 ? white : asphalt)),
  ]
  if (walls) parts.push(wall(track, -edge - 0.3, kerb), wall(track, edge + 0.3, kerb))
  return parts
}

const wall = (track: Track, offset: number, colorAt: (i: number) => THREE.Color) => {
  const positions: number[] = []
  const colors: number[] = []
  const count = track.samples.length
  for (let i = 0; i < count; i++) {
    const foot = (k: number) => {
      const { x, y, z, dx, dz } = track.samples[k % count]
      return [x + dz * offset, y, z - dx * offset]
    }
    const [a, b] = [foot(i), foot(i + 1)]
    const raised = ([x, y, z]: number[]) => [x, y + 1, z]
    positions.push(...a, ...b, ...raised(a), ...raised(a), ...b, ...raised(b))
    const color = colorAt(i)
    for (let v = 0; v < 6; v++) colors.push(color.r, color.g, color.b)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))
}

// On a walled track the land follows the road; without walls it lies far below, so the road reads as a ledge.
const ground = (track: Track) => {
  const material = new THREE.MeshLambertMaterial({ color: track.def.theme.ground })
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), material)
  plane.rotation.x = -Math.PI / 2
  const lowest = Math.min(...track.samples.map((sample) => sample.y))
  plane.position.y = lowest - (track.def.walls ? 0.15 : 12)
  const embankments = [-1, 1].map((side) => {
    const positions: number[] = []
    const count = track.samples.length
    for (let i = 0; i < count; i++) {
      const rim = (k: number) => {
        const { x, y, z, dx, dz } = track.samples[k % count]
        const offset = side * (edgeOf(track) + 0.2)
        return [x + dz * offset, y - 0.01, z - dx * offset]
      }
      const [a, b] = [rim(i), rim(i + 1)]
      const down = ([x, , z]: number[]) => [x, plane.position.y, z]
      positions.push(...a, ...b, ...down(a), ...down(a), ...b, ...down(b))
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.computeVertexNormals()
    const color = new THREE.Color(track.def.theme.ground).multiplyScalar(0.7)
    return new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }))
  })
  return [plane, ...embankments]
}

const scenery = (track: Track) => {
  const props: THREE.Object3D[] = []
  const floor = Math.min(...track.samples.map((sample) => sample.y)) - (track.def.walls ? 0.15 : 12)
  const clearance = edgeOf(track) + 4
  for (let i = 0; i * SCENERY_SPACING < track.length; i++) {
    for (const side of [-1, 1]) {
      const seed = i * 2 + (side + 1) / 2
      const distance = clearance + 2 + ((seed * 7) % 13)
      const { x, z, heading } = pointAt(track, i * SCENERY_SPACING + (side > 0 ? 7 : 0), side * distance)
      // The inside of a bend can bring a prop back onto another stretch of road.
      if (Math.abs(locate(track, x, z).lateral) < clearance) continue
      const name = track.def.scenery[(seed * 5 + Math.floor(seed / 3)) % track.def.scenery.length]
      const prop = model(`scenery/${name}`)
      prop.position.set(x, floor, z)
      // Fronts face the road.
      prop.rotation.y = heading + (side * Math.PI) / 2
      prop.scale.setScalar(0.9 + ((seed * 3) % 5) / 10)
      props.push(prop)
    }
  }
  return props
}

const furniture = (track: Track) => {
  const arch = model('scenery/arch')
  const start = pointAt(track, 0)
  arch.position.set(start.x, start.y, start.z)
  arch.rotation.y = start.heading
  arch.scale.x = (edgeOf(track) + 0.5) / 11
  const ramps = track.ramps.map((s) => {
    const ramp = model('scenery/ramp')
    const { x, y, z, heading } = pointAt(track, s - 2)
    ramp.position.set(x, y + 0.03, z)
    ramp.rotation.y = heading
    ramp.scale.x = track.def.width
    return ramp
  })
  const chevrons = new THREE.MeshBasicMaterial({ map: arrows(), transparent: true })
  const pads = track.pads.map(({ s, lateral }) => {
    const { x, y, z, heading } = pointAt(track, s, lateral)
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(PAD_WIDTH, PAD_LENGTH), chevrons)
    pad.rotation.set(-Math.PI / 2, 0, heading, 'XYZ')
    pad.position.set(x, y + 0.07, z)
    return pad
  })
  const mud = track.mud.map(({ x, z, radius }) => {
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(radius, 14), new THREE.MeshLambertMaterial({ color: '#3d2c18' }))
    puddle.rotation.x = -Math.PI / 2
    puddle.position.set(x, locate(track, x, z).y + 0.08, z)
    return puddle
  })
  const line = pointAt(track, 0)
  const startLine = new THREE.Mesh(new THREE.PlaneGeometry(track.def.width, 2), new THREE.MeshLambertMaterial({ map: chequered() }))
  startLine.rotation.set(-Math.PI / 2, 0, line.heading, 'XYZ')
  startLine.position.set(line.x, line.y + 0.07, line.z)
  return [arch, startLine, ...ramps, ...pads, ...mud]
}

// The top of the texture lies towards the back of the pad, so the chevrons point down it.
const arrows = () => {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 96
  const context = canvas.getContext('2d')!
  context.fillStyle = '#1a1230d0'
  context.fillRect(0, 0, 64, 96)
  context.strokeStyle = '#ffc83d'
  context.lineWidth = 9
  context.lineJoin = 'round'
  context.lineCap = 'round'
  for (const top of [10, 40, 70]) {
    context.beginPath()
    context.moveTo(10, top)
    context.lineTo(32, top + 16)
    context.lineTo(54, top)
    context.stroke()
  }
  context.strokeStyle = '#ff6b4a'
  context.lineWidth = 4
  context.strokeRect(2, 2, 60, 92)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

const chequered = () => {
  const canvas = document.createElement('canvas')
  canvas.width = 16
  canvas.height = 2
  const context = canvas.getContext('2d')!
  for (let x = 0; x < 16; x++) {
    for (let y = 0; y < 2; y++) {
      context.fillStyle = (x + y) % 2 ? '#111' : '#eee'
      context.fillRect(x, y, 1, 1)
    }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.magFilter = THREE.NearestFilter
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export const buildScene = (track: Track): THREE.Scene => {
  const { theme } = track.def
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(theme.sky)
  scene.fog = new THREE.Fog(theme.sky, 120, 420)
  const sun = new THREE.DirectionalLight('#fff4de', theme.sun)
  sun.position.set(60, 100, 30)
  scene.add(sun, new THREE.HemisphereLight('#ffffff', theme.ground, theme.ambient))
  scene.add(...ground(track), ...road(track), ...scenery(track), ...furniture(track))
  return scene
}
