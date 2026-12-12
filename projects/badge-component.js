/* =========================
   Shared Badge
   ========================= */

/* The finish and enamel colour belong to the project, so it looks the same everywhere. */
const badgeProjects = {
  mosaic: { finish: 'porcelain', enamel: '#fcfbf7' },
  honeypot: { finish: 'celadon', enamel: '#faf9f3' },
  writepretty: { finish: 'porcelain', enamel: '#202327' },
  loop: { finish: 'celadon', enamel: '#141318' },
  starjot: { finish: 'porcelain', enamel: '#4f66d8' },
  exceldex: { finish: 'porcelain', enamel: '#f3f1e9' },
  tenax: { finish: 'celadon', enamel: '#191d23' },
  aekumi: { finish: 'porcelain', enamel: '#443630' },
}

/* Side colours from the surface (0) up to the face (1). */
const badgeSides = {
  porcelain: [[0, '#88c4a2'], [.14, '#468e6c'], [.42, '#1f5d43'], [.68, '#357a5b'], [.9, '#76ac90'], [.91, '#e4ddca'], [1, '#fcf9f0']],
  celadon: [[0, '#8d6c4f'], [.2, '#bd9a77'], [.23, '#4d7765'], [.4, '#6e9a86'], [.8, '#a3c6b4'], [1, '#dbebdd']],
}

function mixBadgeColour(stops, t) {
  const next = stops.findIndex(([at]) => at >= t)

  if (next <= 0) return stops[Math.max(next, 0)][1]

  const [from, a] = stops[next - 1]
  const [to, b] = stops[next]

  return `color-mix(in srgb, ${b} ${Math.round((t - from) / (to - from) * 100)}%, ${a})`
}

function badgeLayer(className) {
  const element = document.createElement('span')

  element.className = className
  return element
}

/* The highlight follows the pointer, and pressing works for touch, mouse and keys. */
function followBadge(badge, shine, followPointer) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const press = down => badge.classList.toggle('is-pressed', down)

  function rest() {
    press(false)
    shine.style.transform = ''
  }

  badge.addEventListener('pointermove', event => {
    if (motion.matches || !followPointer) return

    const box = badge.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)) - .5
    const y = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)) - .5

    shine.style.transform = `translate3d(${(x * 46).toFixed(1)}%, ${(y * 46).toFixed(1)}%, 0)`
  })
  badge.addEventListener('pointerdown', () => press(true))
  badge.addEventListener('pointerup', () => press(false))
  badge.addEventListener('pointercancel', rest)
  badge.addEventListener('pointerleave', rest)
  badge.addEventListener('blur', rest)
  badge.addEventListener('keydown', event => { if (event.key === ' ' || event.key === 'Enter') press(true) })
  badge.addEventListener('keyup', () => press(false))
}

/* size: width in pixels. interactive: a button that reacts to input, or a plain picture. */
/* finish: porcelain or celadon, only to override the project's own. logoPath: the logo folder. */
/* followPointer: false leaves the moving highlight to the page. A project may bring its own logo and enamel. */
function createBadge(project, { size = 54, interactive = false, finish, logoPath = 'assets/badges/', followPointer = true } = {}) {
  const { finish: own = 'porcelain', enamel = project.enamel || '#f3f1e9' } = badgeProjects[project.id] || {}
  const material = finish || own
  const badge = document.createElement(interactive ? 'button' : 'span')
  const body = badgeLayer('body')
  const face = badgeLayer('face')
  const well = badgeLayer('well')
  const shine = badgeLayer('shine')
  const logo = document.createElement('img')
  const slices = Math.min(48, Math.max(12, Math.round(size * .24)))

  badge.className = `badge badge-${material}`
  badge.style.setProperty('--s', `${size}px`)
  badge.style.setProperty('--enamel', enamel)

  if (interactive) badge.type = 'button'
  else badge.setAttribute('role', 'img')

  badge.setAttribute('aria-label', project.shortTitle)

  for (let index = 0; index < slices; index++) {
    const slice = badgeLayer('slice')

    slice.style.setProperty('--t', (index / slices).toFixed(3))
    slice.style.backgroundColor = mixBadgeColour(badgeSides[material], index / (slices - 1))
    body.append(slice)
  }

  logo.className = 'logo'
  logo.src = project.logo || `${logoPath}${project.id}.png`
  logo.alt = ''
  logo.draggable = false
  well.append(logo)
  face.append(well, badgeLayer('gloss'), badgeLayer('ambient'), shine)
  body.append(face)
  badge.append(badgeLayer('shadow shadow-cast'), badgeLayer('shadow shadow-contact'), body)

  if (interactive) followBadge(badge, shine, followPointer)
  return badge
}
