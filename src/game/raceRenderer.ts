import * as THREE from 'three'
import type { Session } from '../net/session'
import { COUNTDOWN_SECONDS } from '../shared/core/config'
import { IDLE, type Kart } from '../shared/drive/kart'
import type { Race, Snapshot } from '../shared/race/types'
import { pointAt } from '../shared/track/track'
import { getTrack } from '../shared/track/tracks'
import { model } from './assets'
import { clearInput, readInput } from './input'
import { KartView } from './kartView'
import { Pilot, type Other } from './pilot'
import { buildScene } from './trackScene'

const SMOOTHING = 14
const MAX_PREDICTION = 0.25

interface Remote {
  view: KartView
  shown: Kart
}

export interface RaceOptions {
  session: Session
  // Whether the keyboard, pad and screen buttons drive this kart.
  driving: () => boolean
  autoAccelerate: () => boolean
  // Called when the player launches an item.
  launched?: () => void
  // Called every frame with the race clock and the speed of the kart the camera follows.
  tick?: (clock: number, speed: number) => void
}

export class RaceRenderer {
  private readonly renderer: THREE.WebGLRenderer
  private readonly camera = new THREE.PerspectiveCamera(65, 1, 0.5, 900)
  private readonly pilot: Pilot
  private scene = new THREE.Scene()
  private raceId = 0
  private snapshot: Snapshot | null = null
  private receivedAt = 0
  private last = performance.now()
  private readonly karts = new Map<string, Remote>()
  private readonly entities = new Map<number, THREE.Object3D>()
  private boxes: THREE.Object3D[] = []
  private cameraHeading = 0

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly options: RaceOptions,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.pilot = new Pilot(options.session)
    clearInput()
    this.renderer.setAnimationLoop(() => this.frame())
  }

  update(snapshot: Snapshot): void {
    this.snapshot = snapshot
    this.receivedAt = performance.now()
  }

  dispose(): void {
    this.renderer.setAnimationLoop(null)
    this.renderer.dispose()
  }

  private frame(): void {
    const now = performance.now()
    const dt = Math.min((now - this.last) / 1000, 0.1)
    this.last = now
    const snapshot = this.snapshot
    const race = snapshot?.race
    if (!snapshot || !race) return
    if (race.id !== this.raceId) this.build(snapshot, race)
    this.resize()

    const age = Math.min((now - this.receivedAt) / 1000, MAX_PREDICTION)
    const clock = Math.max(race.time + (snapshot.phase === 'racing' ? age : 0), -COUNTDOWN_SECONDS)
    const input = this.options.driving() ? readInput(this.options.autoAccelerate()) : { controls: IDLE, rear: false, items: [] }
    const others = this.moveOthers(snapshot, race, age, dt)
    this.pilot.frame(snapshot, clock, input.controls, others, dt)
    input.items.forEach((slot) => {
      if (this.pilot.useItem(snapshot, clock, slot)) this.options.launched?.()
    })

    const own = this.pilot.kart
    if (own) this.karts.get(snapshot.selfId)?.view.update(own, this.pilot.steer, dt)
    // A spectator follows the leader.
    const leader = race.entries.find((entry) => entry.rank === 1)
    const target = own ?? (leader && this.karts.get(leader.id)?.shown)
    if (target) this.follow(target, input.rear, dt)
    this.options.tick?.(clock, own?.speed ?? 0)
    this.animateTrack(race, now / 1000)
    this.renderer.render(this.scene, this.camera)
  }

  private build(snapshot: Snapshot, race: Race): void {
    this.raceId = race.id
    const track = getTrack(race.track)
    this.scene = buildScene(track)
    this.karts.clear()
    this.entities.clear()
    race.entries.forEach((entry) => {
      const member = snapshot.members.find(({ id }) => id === entry.id)
      if (!member) return
      const view = new KartView(member.look, entry.id === snapshot.selfId ? undefined : member.name)
      view.update(entry.kart, 0, 0)
      this.karts.set(entry.id, { view, shown: { ...entry.kart } })
      this.scene.add(view.root)
    })
    this.boxes = track.boxes.map(({ x, y, z }) => {
      const box = model('items/itembox')
      box.position.set(x, y, z)
      this.scene.add(box)
      return box
    })
    const own = race.entries.find(({ id }) => id === snapshot.selfId) ?? race.entries[0]
    this.cameraHeading = own.kart.heading
    this.camera.position.set(own.kart.x - Math.sin(own.kart.heading) * 9, own.kart.y + 4, own.kart.z - Math.cos(own.kart.heading) * 9)
  }

  // Other karts are drawn slightly ahead of their last known position, and eased there.
  private moveOthers(snapshot: Snapshot, race: Race, age: number, dt: number): Other[] {
    const ease = 1 - Math.exp(-SMOOTHING * dt)
    return race.entries.flatMap((entry) => {
      const remote = this.karts.get(entry.id)
      if (!remote || entry.id === snapshot.selfId) return []
      const { kart } = entry
      const ahead = race.time > 0 ? kart.speed * age : 0
      const x = kart.x + Math.sin(kart.heading) * ahead
      const z = kart.z + Math.cos(kart.heading) * ahead
      const shown = remote.shown
      const turn = Math.atan2(Math.sin(kart.heading - shown.heading), Math.cos(kart.heading - shown.heading))
      remote.shown = {
        ...kart,
        x: shown.x + (x - shown.x) * ease,
        y: shown.y + (kart.y - shown.y) * ease,
        z: shown.z + (z - shown.z) * ease,
        heading: shown.heading + turn * ease,
      }
      remote.view.update(remote.shown, Math.max(-1, Math.min(1, -turn * 4)), dt)
      return [{ id: entry.id, kart: remote.shown }]
    })
  }

  private follow(kart: Kart, rear: boolean, dt: number): void {
    const turn = Math.atan2(Math.sin(kart.heading - this.cameraHeading), Math.cos(kart.heading - this.cameraHeading))
    this.cameraHeading += turn * (1 - Math.exp(-6 * dt))
    const heading = this.cameraHeading + (rear ? Math.PI : 0)
    const back = 7.5
    const wanted = new THREE.Vector3(kart.x - Math.sin(heading) * back, kart.y + 3.6, kart.z - Math.cos(heading) * back)
    this.camera.position.lerp(wanted, rear ? 1 : 1 - Math.exp(-14 * dt))
    this.camera.lookAt(kart.x + Math.sin(heading) * 5, kart.y + 1.2, kart.z + Math.cos(heading) * 5)
    const fov = kart.boost > 0 ? 78 : 65
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, fov, 5, dt)
    this.camera.updateProjectionMatrix()
  }

  private animateTrack(race: Race, time: number): void {
    this.boxes.forEach((box, i) => {
      box.visible = race.boxes[i] <= 0
      box.rotation.y = time * 1.5 + i
    })
    const alive = new Set(race.entities.map((entity) => entity.id))
    this.entities.forEach((object, id) => {
      if (alive.has(id)) return
      this.scene.remove(object)
      this.entities.delete(id)
    })
    race.entities.forEach((entity) => {
      let object = this.entities.get(entity.id)
      if (!object) {
        object = model(`items/${entity.kind}`)
        object.position.set(entity.x, entity.y, entity.z)
        this.entities.set(entity.id, object)
        this.scene.add(object)
      }
      const { x, y, z } = entity
      object.position.lerp(new THREE.Vector3(x, y, z), 0.5)
      if (entity.kind === 'fish') object.rotation.y = pointAt(getTrack(race.track), entity.s).heading
    })
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.canvas
    const size = this.renderer.getSize(new THREE.Vector2())
    if (!clientWidth || !clientHeight || (size.x === clientWidth && size.y === clientHeight)) return
    this.renderer.setSize(clientWidth, clientHeight, false)
    this.camera.aspect = clientWidth / clientHeight
    this.camera.updateProjectionMatrix()
  }
}
