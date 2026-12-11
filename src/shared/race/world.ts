import { BOX_RESPAWN_SECONDS, COUNTDOWN_SECONDS, FINISH_GRACE_SECONDS, GRAND_PRIX_POINTS, ITEM_SLOTS, MAX_RACERS, NAME_LENGTH } from '../core/config'
import { DRIVERS, KARTS, KART_STATS, COLORS, sanitizeLook, type Look } from '../core/roster'
import { bump } from '../drive/bump'
import { takeHit, takeRaid, useNitro, useVest } from '../drive/effects'
import { createKart, putBackOnRoad, stepKart, type Kart } from '../drive/kart'
import { TRACK_IDS, getTrack } from '../track/tracks'
import { locate, wrapDistance, type Track, type TrackId } from '../track/track'
import { botControls, botStats } from './bot'
import { dropBanana, launchFish, rollItem, stepEntity, touches } from './items'
import { rankEntries, updateProgress } from './progress'
import { DEFAULT_SETTINGS, type Action, type Entry, type GrandPrix, type Member, type Phase, type Race, type Settings, type Snapshot } from './types'

const BOT_NAMES = ['Rico', 'Vinnie', 'Lola', 'Tony', 'Gina', 'Marcel', 'Dolores', 'Nino']
const BOX_RADIUS = 2.2
const RAID_LIFETIME = 3
const STUCK_SECONDS = 2.5

export interface WorldSave {
  phase: Phase
  settings: Settings
  members: Member[]
  race: Race | null
  grandPrix: GrandPrix | null
  nextId: number
}

const cleanName = (name: unknown, fallback: string) => (typeof name === 'string' ? name.trim().slice(0, NAME_LENGTH) : '') || fallback

const KART_FIELDS = ['x', 'y', 'z', 'heading', 'speed', 'vy', 'drift', 'charge', 'boost', 'spin', 'slow', 'shield', 'index'] as const

// Karts come from other devices: a reply with a missing or absurd number is dropped.
const isKart = (kart: Kart) => !!kart && KART_FIELDS.every((field) => Number.isFinite(kart[field]))

export class World {
  host = ''
  // Bumped on every change worth copying to the successor at once.
  revision = 0
  private state: WorldSave = { phase: 'lobby', settings: { ...DEFAULT_SETTINGS }, members: [], race: null, grandPrix: null, nextId: 1 }
  private readonly stuck = new Map<string, number>()
  private readonly botDelays = new Map<string, number>()

  constructor(private readonly random: () => number = Math.random) {}

  static restore(save: WorldSave, random?: () => number): World {
    const world = new World(random)
    world.state = structuredClone(save)
    return world
  }

  save(): WorldSave {
    return structuredClone(this.state)
  }

  snapshotFor(selfId: string): Snapshot {
    const { phase, settings, members, race, grandPrix } = this.state
    return { selfId, hostId: this.host, phase, settings, members, race, grandPrix }
  }

  nameOf(id: string): string | undefined {
    return this.member(id)?.name
  }

  has(id: string): boolean {
    return !!this.member(id)
  }

  add(id: string, name: string, look?: Look): boolean {
    if (this.humans().length >= MAX_RACERS) return false
    this.state.members.push({
      id,
      name: cleanName(name, 'Guest'),
      bot: false,
      look: sanitizeLook(look),
      connected: true,
      voice: false,
      vote: null,
      points: 0,
    })
    this.revision++
    return true
  }

  // In the lobby a leaver is forgotten; during a race a bot drives their kart until they are back.
  disconnect(id: string): void {
    const member = this.member(id)
    if (!member) return
    member.connected = false
    member.voice = false
    if (this.state.phase === 'lobby') this.state.members = this.state.members.filter((other) => other !== member)
    this.revision++
  }

  reconnect(id: string): void {
    const member = this.member(id)
    if (!member) return
    member.connected = true
    this.revision++
  }

  holdPlacesBut(selfId: string): void {
    this.humans().forEach((member) => {
      if (member.id !== selfId) member.connected = false
    })
  }

  successor(): string | null {
    return this.humans().find((member) => member.connected && member.id !== this.host)?.id ?? null
  }

  // Everyone with voice chat on hears everyone else who has it on.
  hearing(): Map<string, string[]> {
    const talking = this.humans().filter((member) => member.connected && member.voice)
    return new Map(talking.map((listener) => [listener.id, talking.filter((other) => other !== listener).map((other) => other.id)]))
  }

  configure(changes: Partial<Settings>): void {
    if (this.state.phase !== 'lobby') return
    Object.assign(this.state.settings, changes)
    this.revision++
  }

  start(track?: TrackId): void {
    if (this.state.phase !== 'lobby') return
    this.state.members = this.humans().filter((member) => member.connected)
    this.state.members.forEach((member) => (member.points = 0))
    if (this.state.settings.fillBots) this.fillWithBots()
    const first = track ?? this.votedTrack()
    const grandPrix = this.state.settings.mode === 'grandprix'
    this.state.grandPrix = grandPrix
      ? { tracks: [...TRACK_IDS.slice(TRACK_IDS.indexOf(first)), ...TRACK_IDS.slice(0, TRACK_IDS.indexOf(first))], round: 0 }
      : null
    this.startRace(first)
  }

  next(): void {
    const { phase, grandPrix } = this.state
    if (phase !== 'results') return
    if (!grandPrix || grandPrix.round + 1 >= grandPrix.tracks.length) return this.backToLobby()
    grandPrix.round++
    this.startRace(grandPrix.tracks[grandPrix.round])
  }

  backToLobby(): void {
    this.state.phase = 'lobby'
    this.state.race = null
    this.state.grandPrix = null
    this.state.members = this.humans().filter((member) => member.connected)
    this.state.members.forEach((member) => (member.vote = null))
    this.revision++
  }

  report(id: string, raceId: number, kart: Kart): void {
    const race = this.state.race
    if (!race || race.id !== raceId || race.time < 0 || !isKart(kart)) return
    const entry = this.entry(id)
    if (!entry) return
    const track = getTrack(race.track)
    entry.kart = { ...kart, index: Math.abs(Math.trunc(kart.index)) % track.samples.length }
    updateProgress(entry, track, race.time)
  }

  act(id: string, action: Action): void {
    const member = this.member(id)
    if (!member) return
    if (action.kind === 'use') return this.use(id, action.slot)
    if (action.kind === 'hit') return this.consume(action.entity)
    if (action.kind === 'voice') member.voice = !!action.enabled
    if (action.kind === 'rename' && this.state.phase === 'lobby') member.name = cleanName(action.name, member.name)
    if (action.kind === 'look' && this.state.phase === 'lobby') member.look = sanitizeLook(action.look, member.look)
    if (action.kind === 'vote' && this.state.phase === 'lobby' && TRACK_IDS.includes(action.track)) member.vote = action.track
    this.revision++
  }

  step(dt: number): void {
    const race = this.state.race
    if (this.state.phase !== 'racing' || !race) return
    race.time += dt
    if (race.time <= 0) return
    // Only the part of this step after the green light is driven.
    dt = Math.min(dt, race.time)
    const track = getTrack(race.track)
    this.driveBots(race, track, dt)
    this.moveEntities(race, track, dt)
    rankEntries(race.entries)
    this.collectBoxes(race, track, dt)
    race.raids = race.raids.filter((raid) => (raid.age += dt) < RAID_LIFETIME)
    if (this.isOver(race)) this.finish(race)
  }

  private member(id: string): Member | undefined {
    return this.state.members.find((member) => member.id === id)
  }

  private entry(id: string): Entry | undefined {
    return this.state.race?.entries.find((entry) => entry.id === id)
  }

  private humans(): Member[] {
    return this.state.members.filter((member) => !member.bot)
  }

  private isAutopiloted(id: string): boolean {
    const member = this.member(id)
    return !member || member.bot || !member.connected
  }

  private fillWithBots(): void {
    const pick = <T>(options: readonly T[]) => options[Math.floor(this.random() * options.length)]
    for (let i = 0; this.state.members.length < MAX_RACERS; i++) {
      const taken = this.state.members.map((member) => member.look.driver)
      const free = DRIVERS.filter((driver) => !taken.includes(driver))
      this.state.members.push({
        id: `bot-${this.state.nextId++}`,
        name: BOT_NAMES[i % BOT_NAMES.length],
        bot: true,
        look: { driver: pick(free.length ? free : DRIVERS), kart: pick(KARTS), color: pick(COLORS) },
        connected: true,
        voice: false,
        vote: null,
        points: 0,
      })
    }
  }

  private votedTrack(): TrackId {
    const votes = this.state.members.flatMap((member) => member.vote ?? [])
    const count = (id: TrackId) => votes.filter((vote) => vote === id).length
    const best = Math.max(...TRACK_IDS.map(count))
    const leaders = TRACK_IDS.filter((id) => count(id) === best)
    return leaders[Math.floor(this.random() * leaders.length)]
  }

  private startRace(trackId: TrackId): void {
    const track = getTrack(trackId)
    // The best placed so far start at the back of the grid; bots go in front of players for a first race.
    const grid = [...this.state.members].sort((a, b) => a.points - b.points || Number(b.bot) - Number(a.bot))
    const entries = grid.map((member, i): Entry => {
      const back = 5 + Math.floor(i / 2) * 5 + (i % 2) * 2
      const s = wrapDistance(track, -back)
      return {
        id: member.id,
        kart: createKart(track, s, (i % 2 ? -1 : 1) * track.def.width * 0.2),
        items: Array(ITEM_SLOTS).fill(null),
        distance: -back,
        s,
        rank: i + 1,
        finishedAt: null,
      }
    })
    rankEntries(entries)
    this.stuck.clear()
    this.botDelays.clear()
    this.state.race = {
      id: this.state.nextId++,
      track: trackId,
      time: -COUNTDOWN_SECONDS,
      entries,
      entities: [],
      boxes: track.boxes.map(() => 0),
      raids: [],
    }
    this.state.phase = 'racing'
    this.revision++
  }

  private driveBots(race: Race, track: Track, dt: number): void {
    const players = race.entries.filter((entry) => !this.isAutopiloted(entry.id))
    const best = players.length ? Math.max(...players.map((entry) => entry.distance)) : null
    const { difficulty } = this.state.settings
    race.entries.forEach((entry, i) => {
      if (!this.isAutopiloted(entry.id)) return
      const look = this.member(entry.id)!.look
      const stats = botStats(KART_STATS[look.kart], difficulty, best === null ? null : entry.distance - best)
      stepKart(entry.kart, botControls(track, entry, i, difficulty), stats, track, dt)
      race.entries.forEach((other) => {
        if (other !== entry) bump(entry.kart, stats.weight, other.kart, KART_STATS[this.member(other.id)!.look.kart].weight)
      })
      updateProgress(entry, track, race.time)
      this.unstick(entry, track, dt)
      const hit = race.entities.find((entity) => touches(entity, entry))
      if (hit) {
        takeHit(entry.kart)
        this.consume(hit.id)
      }
      this.useBotItem(entry, dt)
    })
  }

  private unstick(entry: Entry, track: Track, dt: number): void {
    const still = Math.abs(entry.kart.speed) < 4 && entry.kart.spin <= 0 ? (this.stuck.get(entry.id) ?? 0) + dt : 0
    this.stuck.set(entry.id, still)
    if (still < STUCK_SECONDS) return
    this.stuck.set(entry.id, 0)
    putBackOnRoad(entry.kart, track, locate(track, entry.kart.x, entry.kart.z, entry.kart.index).s)
  }

  // Bots hold an item for a moment before using it.
  private useBotItem(entry: Entry, dt: number): void {
    const slot = entry.items.findIndex(Boolean)
    if (slot < 0) return
    const delay = (this.botDelays.get(entry.id) ?? 1 + this.random() * 3) - dt
    if (delay > 0) return void this.botDelays.set(entry.id, delay)
    this.botDelays.delete(entry.id)
    this.use(entry.id, slot)
  }

  // A player's own browser applies the effects on its kart; the host applies them to the karts it drives.
  private use(id: string, slot: number): void {
    const race = this.state.race
    const entry = this.entry(id)
    const item = entry?.items[slot]
    if (!race || !entry || !item || race.time < 0) return
    entry.items[slot] = null
    this.revision++
    const track = getTrack(race.track)
    const own = this.isAutopiloted(id)
    if (item === 'nitro' && own) return useNitro(entry.kart)
    if (item === 'vest' && own) return useVest(entry.kart)
    if (item === 'banana') return void race.entities.push(dropBanana(this.state.nextId++, track, entry))
    if (item === 'fish') {
      const ahead = race.entries.find((other) => other.rank === entry.rank - 1)
      return void race.entities.push(launchFish(this.state.nextId++, track, entry, ahead?.id ?? null))
    }
    if (item !== 'raid') return
    const targets = race.entries.filter((other) => other.rank < entry.rank && other.finishedAt === null)
    targets.filter((other) => this.isAutopiloted(other.id)).forEach((other) => takeRaid(other.kart))
    race.raids.push({ id: this.state.nextId++, by: id, targets: targets.map((other) => other.id), age: 0 })
  }

  private consume(entityId: number): void {
    const race = this.state.race
    if (!race) return
    race.entities = race.entities.filter((entity) => entity.id !== entityId)
  }

  private moveEntities(race: Race, track: Track, dt: number): void {
    race.entities = race.entities.filter((entity) =>
      stepEntity(entity, track, race.entries.find((entry) => entry.id === entity.target), dt),
    )
  }

  private collectBoxes(race: Race, track: Track, dt: number): void {
    race.boxes = race.boxes.map((wait) => Math.max(0, wait - dt))
    track.boxes.forEach((box, i) => {
      if (race.boxes[i] > 0) return
      const taker = race.entries.find(
        ({ kart }) => Math.hypot(kart.x - box.x, kart.z - box.z) < BOX_RADIUS && Math.abs(kart.y - box.y) < 3,
      )
      if (!taker) return
      race.boxes[i] = BOX_RESPAWN_SECONDS
      const slot = taker.items.indexOf(null)
      if (slot < 0 || taker.finishedAt !== null) return
      taker.items[slot] = rollItem(taker.rank, race.entries.length, this.random)
      this.revision++
    })
  }

  private isOver(race: Race): boolean {
    const finished = race.entries.filter((entry) => entry.finishedAt !== null)
    if (finished.length === race.entries.length) return true
    const waitingFor = race.entries.filter((entry) => !this.isAutopiloted(entry.id) && entry.finishedAt === null)
    const anyPlayer = race.entries.some((entry) => !this.isAutopiloted(entry.id))
    if (anyPlayer && !waitingFor.length) return true
    return finished.length > 0 && race.time - Math.min(...finished.map((entry) => entry.finishedAt!)) > FINISH_GRACE_SECONDS
  }

  private finish(race: Race): void {
    rankEntries(race.entries)
    race.entries.forEach((entry) => {
      const member = this.member(entry.id)
      if (member) member.points += GRAND_PRIX_POINTS[entry.rank - 1] ?? 0
    })
    this.state.phase = 'results'
    this.revision++
  }
}
