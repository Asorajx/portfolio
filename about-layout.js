/* =========================
   World Layout
   ========================= */

/* World Layout */
const WORLD = {
  /* Planet Circle */
  radius: 640, centre: 380, water: 255,
  tree: -430, read: -334, stand: -84, stone: 36, sleep: -80, bench: 206, cottage: 408,
  /* Platform Heights */
  levels: [-19, -2, 54],
}

/* Art Scale */
const ART = 1.5

/* Art Margin */
const MARGIN = { side: 24, top: 60 }

/* Level Pads */
const PADS = [['tree', -78, 72], ['read', -70, 70], ['stand', -52, 52], ['sleep', -80, 80], ['stone', -30, 30], ['bench', -92, 74], ['cottage', -124, 110]]

/* Cottage Corner */
const PEEK_EDGE = -82


/* Planet Rim */
const rimAt = x => WORLD.centre - Math.sqrt(Math.max(0, WORLD.radius ** 2 - x * x))

/* Platforms */
const PLATFORMS = (() => {
  const list = []
  const pads = PADS.map(([spot, from, to]) => ({ left: WORLD[spot] + from, right: WORLD[spot] + to }))

  for (const pad of pads.sort((a, b) => a.left - b.left)) {
    const last = list[list.length - 1]
    if (last && pad.left - last.right < 24) last.right = Math.max(last.right, pad.right)
    else list.push(pad)
  }
  list.forEach((platform, i) => { platform.y = WORLD.levels[i] })
  return list
})()

const ease = t => t * t * (3 - 2 * t)

/* Walkable Surface */
function surfaceAt(x) {
  const next = PLATFORMS.findIndex(platform => x <= platform.right)
  const after = PLATFORMS[next], before = PLATFORMS[next < 0 ? PLATFORMS.length - 1 : next - 1]

  if (after && x >= after.left) return after.y
  if (after && before) return before.y + (after.y - before.y) * ease((x - before.right) / (after.left - before.right))

  const end = after || before
  const edge = after ? end.left : end.right
  return rimAt(x) + (end.y - rimAt(edge)) * (1 - ease(Math.min(1, Math.abs(x - edge) / 60)))
}

/* Flower Beds */
const BEDS = [-540, -486, -214, -178, -16, 86, 128, 506, 540]

/* Tree Vines */
const VINES = [[-105, -113, 60], [-86, -109, 92], [-57, -119, 46], [109, -113, 36]]
