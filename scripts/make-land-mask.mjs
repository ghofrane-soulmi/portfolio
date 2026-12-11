// Usage (from the repo root, tools are not project dependencies):
//   npm i --no-save world-atlas@2 topojson-client@3 d3-geo@3
//   node scripts/make-land-mask.mjs app/three/landMask.ts 24000
// Builds a land/sea bitmask over a Fibonacci sphere, from Natural Earth (public domain) via world-atlas.
// Output: a TS module with the point count and a base64 bitmask (1 bit per point, 1 = land).
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { feature } from 'topojson-client'
import { geoContains } from 'd3-geo'

const require = createRequire(import.meta.url)
const N = Number(process.argv[3] || 20000)
const topo = JSON.parse(readFileSync(require.resolve('world-atlas/land-50m.json'), 'utf8'))
const land = feature(topo, topo.objects.land)

const golden = Math.PI * (3 - Math.sqrt(5))
const bits = new Uint8Array(Math.ceil(N / 8))
let count = 0
for (let i = 0; i < N; i++) {
  // Same formula as the runtime (app/three/landMask.ts): y from 1 to -1, angle by golden ratio.
  const y = 1 - (i + 0.5) * (2 / N)
  const theta = golden * i
  const lat = (Math.asin(y) * 180) / Math.PI
  let lon = ((theta * 180) / Math.PI) % 360
  if (lon > 180) lon -= 360
  if (geoContains(land, [lon, lat])) {
    bits[i >> 3] |= 1 << (i & 7)
    count++
  }
}

const b64 = Buffer.from(bits).toString('base64')
const out = `/**
 * Land/sea bitmask for the hero globe, generated from Natural Earth land (public domain,
 * via world-atlas 50m). One bit per point of a ${N}-point Fibonacci sphere; 1 = land.
 * ${count} land points. Regenerate with scripts/make-land-mask.mjs (usage at the top of that file).
 */
export const LAND_POINT_COUNT = ${N}
export const LAND_MASK_BASE64 =
  '${b64}'
`
writeFileSync(process.argv[2], out)
console.log(
  `N=${N} land=${count} (${((count / N) * 100).toFixed(1)}%) mask=${bits.length} bytes, base64=${b64.length} chars`,
)
