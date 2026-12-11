import * as THREE from 'three'
import { type Look } from '../shared/core/roster'
import { MINI_TURBO_CHARGE, SUPER_TURBO_CHARGE, type Kart } from '../shared/drive/kart'
import { model, paint } from './assets'
import { nameTag } from './nameTag'

const SPARK_COLORS = { none: '#ffffff', mini: '#4fe6ff', super: '#ff8a2d' }

export class KartView {
  readonly root = new THREE.Group()
  private readonly body = new THREE.Group()
  private readonly wheels: THREE.Object3D[] = []
  private readonly head: THREE.Object3D | undefined
  private readonly shield: THREE.Mesh
  private readonly sparks: THREE.Mesh[]
  private readonly flames: THREE.Mesh[]
  private roll = 0
  private clock = 0

  constructor({ kart, driver, color }: Look, name?: string) {
    const chassis = model(`karts/${kart}`)
    paint(chassis, color)
    const pilot = model(`drivers/${driver}`)
    paint(pilot, color)
    chassis.getObjectByName('seat')?.add(pilot)
    chassis.traverse((child) => {
      if (/^wheel_\d/.test(child.name)) this.wheels.push(child)
    })
    this.head = pilot.getObjectByName('head')

    this.shield = new THREE.Mesh(
      new THREE.SphereGeometry(2, 16, 12),
      new THREE.MeshBasicMaterial({ color: '#7fd4ff', transparent: true, opacity: 0.25, depthWrite: false }),
    )
    this.shield.position.y = 0.9
    const glow = new THREE.MeshBasicMaterial({ color: SPARK_COLORS.none })
    this.sparks = [-0.75, 0.75].map((x) => {
      const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.25), glow)
      spark.position.set(x, 0.2, -1.1)
      return spark
    })
    const fire = new THREE.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: 0.85 })
    this.flames = [-0.35, 0.35].map((x) => {
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.1, 8), fire)
      flame.rotation.x = -Math.PI / 2
      flame.position.set(x, 0.55, -1.9)
      return flame
    })
    this.body.add(chassis, this.shield, ...this.sparks, ...this.flames)
    this.root.add(this.body)
    if (!name) return
    const tag = nameTag(name)
    tag.position.y = 3.1
    this.root.add(tag)
  }

  update(kart: Kart, steer: number, dt: number): void {
    this.clock += dt
    this.root.position.set(kart.x, kart.y, kart.z)
    this.root.rotation.y = kart.heading
    // The body points into the slide, spins when hit and pitches in the air.
    const skid = kart.spin > 0 ? this.body.rotation.y + dt * 13 : -kart.drift * 0.35
    this.body.rotation.y = kart.spin > 0 ? skid : THREE.MathUtils.damp(Math.atan2(Math.sin(this.body.rotation.y), Math.cos(this.body.rotation.y)), skid, 12, dt)
    this.body.rotation.x = THREE.MathUtils.damp(this.body.rotation.x, kart.airborne ? -kart.vy * 0.025 : 0, 8, dt)
    this.roll += (kart.speed * dt) / 0.34
    this.wheels.forEach((wheel, i) => wheel.rotation.set(this.roll, i < 2 ? -steer * 0.4 : 0, 0, 'YXZ'))
    if (this.head) this.head.rotation.y = THREE.MathUtils.damp(this.head.rotation.y, -steer * 0.5, 8, dt)
    this.shield.visible = kart.shield > 0
    const level = kart.charge >= SUPER_TURBO_CHARGE ? 'super' : kart.charge >= MINI_TURBO_CHARGE ? 'mini' : 'none'
    this.sparks.forEach((spark) => {
      spark.visible = kart.drift !== 0
      spark.rotation.set(this.clock * 17, this.clock * 23, 0)
      spark.scale.setScalar(0.6 + Math.abs(Math.sin(this.clock * 31)))
      ;(spark.material as THREE.MeshBasicMaterial).color.set(SPARK_COLORS[level])
    })
    this.flames.forEach((flame) => {
      flame.visible = kart.boost > 0
      flame.scale.y = 0.8 + Math.abs(Math.sin(this.clock * 40)) * 0.6
    })
    this.root.scale.setScalar(kart.slow > 0 ? 0.8 : 1)
  }
}
