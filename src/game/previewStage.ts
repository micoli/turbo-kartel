import * as THREE from 'three'
import type { Look } from '../shared/core/roster'
import { loadAssets } from './assets'
import { KartView } from './kartView'
import { createKart } from '../shared/drive/kart'
import { getTrack } from '../shared/track/tracks'

// A turntable showing the chosen driver in the chosen kart.
export class PreviewStage {
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
  private view: KartView | null = null
  private wanted: Look | null = null
  private disposed = false

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    const sun = new THREE.DirectionalLight('#fff4de', 2)
    sun.position.set(3, 6, 4)
    this.scene.add(sun, new THREE.HemisphereLight('#ffffff', '#554466', 1.4))
    this.camera.position.set(0, 3, 7.2)
    this.camera.lookAt(0, 1.1, 0)
  }

  show(look: Look): void {
    this.wanted = look
    void loadAssets().then(() => {
      if (this.disposed || this.wanted !== look) return
      if (this.view) this.scene.remove(this.view.root)
      this.view = new KartView(look)
      const still = createKart(getTrack('docks'), 0)
      this.view.update({ ...still, x: 0, y: 0, z: 0, heading: this.angle() }, 0, 0)
      this.scene.add(this.view.root)
      this.renderer.setAnimationLoop(() => this.frame())
    })
  }

  dispose(): void {
    this.disposed = true
    this.renderer.setAnimationLoop(null)
    this.renderer.dispose()
  }

  private angle(): number {
    return performance.now() / 1800
  }

  private frame(): void {
    const { clientWidth, clientHeight } = this.canvas
    if (!clientWidth || !clientHeight || !this.view) return
    this.renderer.setSize(clientWidth, clientHeight, false)
    this.camera.aspect = clientWidth / clientHeight
    this.camera.updateProjectionMatrix()
    this.view.root.rotation.y = this.angle()
    this.renderer.render(this.scene, this.camera)
  }
}
