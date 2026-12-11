import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { writeGlb } from './glb.ts'
import { palette } from './kit.ts'
import { KART_MODELS } from './karts.ts'
import { DRIVER_MODELS } from './drivers.ts'
import { ITEM_MODELS, SCENERY_MODELS } from './props.ts'

const TRIANGLE_BUDGET = 3000
const outRoot = process.env.MODELS_OUT ?? resolve(import.meta.dirname, '../../public/models')
const GROUPS = { karts: KART_MODELS, drivers: DRIVER_MODELS, items: ITEM_MODELS, scenery: SCENERY_MODELS }
const names = process.argv.slice(2)

const unknown = names.filter((name) => Object.values(GROUPS).every((models) => !(name in models)))
if (unknown.length > 0) {
  console.error(`unknown models: ${unknown.join(', ')}`)
  process.exit(1)
}

for (const [dir, models] of Object.entries(GROUPS)) {
  const outDir = resolve(outRoot, dir)
  mkdirSync(outDir, { recursive: true })
  for (const [name, model] of Object.entries(models)) {
    if (names.length && !names.includes(name)) continue
    const triangles = await writeGlb(resolve(outDir, `${name}.glb`), name, model(), palette)
    console.log(`${dir}/${name}: ${triangles} tris (${triangles > TRIANGLE_BUDGET ? 'OVER BUDGET' : 'ok'})`)
  }
}
