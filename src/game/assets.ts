import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRIVERS, KARTS } from '../shared/core/roster'

const SCENERY = [
  'container', 'crane', 'barrel', 'crate', 'lamp', 'neon', 'dice', 'palm', 'chips', 'junk', 'tyres', 'wreck', 'pine', 'rock', 'cabin', 'arch', 'ramp',
]

const PATHS = [
  ...KARTS.map((name) => `karts/${name}`),
  ...DRIVERS.map((name) => `drivers/${name}`),
  ...['itembox', 'banana', 'fish'].map((name) => `items/${name}`),
  ...SCENERY.map((name) => `scenery/${name}`),
]

const models = new Map<string, THREE.Object3D>()
let loading: Promise<void> | null = null

export const loadAssets = (): Promise<void> => {
  const loader = new GLTFLoader()
  loading ??= Promise.all(
    PATHS.map(async (path) => {
      const { scene } = await loader.loadAsync(`${import.meta.env.BASE_URL}models/${path}.glb`)
      models.set(path, scene)
    }),
  ).then(
    () => {},
    (error) => {
      loading = null
      throw error
    },
  )
  return loading
}

// Geometry and materials are shared between clones.
export const model = (path: string): THREE.Object3D => {
  const found = models.get(path)
  if (!found) throw new Error(`model not loaded: ${path}`)
  return found.clone(true)
}

export const paint = (object: THREE.Object3D, color: string): void => {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || !child.name.startsWith('colour')) return
    const material = (child.material as THREE.MeshStandardMaterial).clone()
    material.color.set(color)
    child.material = material
  })
}
