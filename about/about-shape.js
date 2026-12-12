/* =========================
   Planet Shape
   ========================= */

/* Sea Depth Below The Waterline */
const SEA_DEPTH = 270

/* Glass Ellipse, tangent to the planet circle at the waterline */
function glassFor(depth) {
  const rise = WORLD.centre - WORLD.water
  const join = Math.sqrt(WORLD.radius ** 2 - rise ** 2)
  let low = 0, high = depth
  for (let i = 0; i < 40; i++) {
    const tall = (low + high) / 2
    const square = (join ** 2 + Math.sqrt(join ** 4 + 4 * rise ** 2 * tall ** 2)) / 2
    const drop = rise * tall ** 2 / square
    if (drop + tall > depth) high = tall
    else low = tall
  }
  const square = (join ** 2 + Math.sqrt(join ** 4 + 4 * rise ** 2 * low ** 2)) / 2
  return { join, depth, wide: Math.sqrt(square), tall: low, drop: rise * low ** 2 / square }
}

const GLASS = glassFor(SEA_DEPTH)

/* Glass Depth Below The Waterline */
function glassAt(x, glass = GLASS) {
  return glass.drop + glass.tall * Math.sqrt(Math.max(0, 1 - (x / glass.wide) ** 2))
}

/* Sand Surface Below The Waterline, settled near level */
function sandAt(x) {
  const level = SEA_DEPTH - 46 + Math.sin(x / 71 + 1) * 6 + Math.sin(x / 29) * 3
  return Math.max(0, Math.min(level, glassAt(x) - 12))
}
