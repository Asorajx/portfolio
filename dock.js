/* =========================
   Dock
   ========================= */

;(function setupDock() {
const badgeSizes = { dock: 44, desk: 58, cabinet: 64, record: 88 }

/* =========================
   Setup
   ========================= */

const PITCH = 62
const LINGER_LEAVE = 260
const LINGER_TOUCH = 1600

const byId = id => document.getElementById(id)
const root = document.documentElement
const header = byId('header')
const dock = byId('dock')
const scroller = byId('scroller')
const rail = byId('rail')
const stage = byId('stage')
const announce = byId('announce')
const bookmark = byId('bookmark')
const recordTitle = byId('title')
const recordHead = byId('recordHead')
const recordBody = byId('recordBody')
const emboss = byId('emboss')
const presetSelect = byId('presetSelect')
const shapeSelect = byId('shapeSelect')
const engineSelect = byId('engineSelect')
const depthRange = byId('depthRange')
const zoomRange = byId('zoomRange')
const countSelect = byId('countSelect')
const themeSelect = byId('themeSelect')
const effects = ['ripple', 'light', 'imprint', 'ink']
const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

let projects = []
let items = []
let selected = 3
let focused = null
let width = 0
let left = 0
let reach = 3
let pigment = '#000'

/* View Position */
const view = { value: 3, target: 3, speed: 0 }
const bend = { value: 0, speed: 0 }

/* Name Being Shown */
let named = -1
let leaving = -1
let hovering = null
let rewrite = false

let pointerX = null
let entryX = 0
let inside = false
let touched = false
let usedTouch = false
let lingerUntil = 0
let lastMove = -1000
let wasActive = false
let settleTimer = 0
let frame = 0
let previous = 0

const uses = name => byId(`${name}Check`).checked
const isOrbit = () => engineSelect.value === 'orbit'


/* =========================
   Collection
   ========================= */

/* Sample Projects */
function sampleProject(number) {
  const colour = ['#394b59', '#6b4a52', '#4d5f45', '#5a4f6e'][number % 4]
  const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${colour}"/><text x="32" y="43" font-family="sans-serif" font-size="30" font-weight="700" text-anchor="middle" fill="#fff">${number}</text></svg>`

  return {
    id: `sample-${number}`,
    shortTitle: `Sample ${number}`,
    title: `Sample ${number}`,
    type: 'Placeholder',
    date: 'Not dated',
    summary: 'A stand-in for testing a longer collection.',
    description: 'This entry is not a real project.',
    enamel: colour,
    logo: `data:image/svg+xml,${encodeURIComponent(logo)}`,
    finish: number % 3 === 0 ? 'celadon' : 'porcelain',
  }
}

function layer(className, parent) {
  const element = document.createElement('span')

  element.className = className
  parent.append(element)
  return element
}

function createItem(project, index) {
  const element = createBadge(project, { size: badgeSizes.dock, interactive: true, finish: project.finish, followPointer: false })
  const face = element.querySelector('.face')
  const word = createWordmark(project.shortTitle)
  const item = {
    element,
    word,
    body: element.querySelector('.body'),
    cast: element.querySelector('.shadow-cast'),
    shine: element.querySelector('.shine'),
    rim: layer('rim', face),
    caustic: layer('caustic', face),
    pool: layer('pool', element),
    bloom: layer('bloom', element),
    seal: layer('seal', element),
    pull: { value: 0, speed: 0, target: 0 },
    bend: { value: 0, speed: 0 },
    ink: { opacity: 0, progress: 1 },
    x: 0,
    sway: 0,
    animations: [],
  }

  word.tint(pigment, 1)

  /* Press Mark */
  const logo = element.querySelector('.logo')
  const press = () => {
    item.relief = pressRelief(logo, element.style.getPropertyValue('--enamel'), project.shortTitle[0])
    console.assert(!window.portfolioProjects.includes(project) || (item.relief.coverage > .03 && item.relief.coverage < .7), 'Pressed mark shape', project.id)
    if (items[selected] === item) drawMark()
  }

  logo.decode().then(press, press)
  element.addEventListener('click', () => select(index, true))
  element.addEventListener('focus', () => {
    focused = element.matches(':focus-visible') ? index : null
    if (focused !== null) reveal(index)
    draw()
  })
  element.addEventListener('blur', () => {
    focused = null
    draw()
  })
  return item
}

function build() {
  const count = Number(countSelect.value)
  const real = window.portfolioProjects
  const extra = Array.from({ length: Math.max(0, count - real.length) }, (unused, index) => sampleProject(index + real.length + 1))

  projects = real.concat(extra)
  selected = Math.min(selected, projects.length - 1)
  focused = hovering = null
  named = leaving = -1
  items = projects.map(createItem)
  stage.replaceChildren(...items.map(item => item.element), ...items.map(item => item.word.canvas))
  showRecord()
  markCurrent()
}


/* =========================
   View
   ========================= */

const fits = () => projects.length <= reach * 2 + 1

/* Turning Range */
function bounds() {
  const last = projects.length - 1

  if (fits()) return [last / 2, last / 2]

  return [reach, last - reach]
}

/* Resting Position */
function restView() {
  const [low, high] = bounds()

  return clamp(selected, low, high)
}

const currentView = () => isOrbit() ? view.value : bounds()[0] + scroller.scrollLeft / PITCH

function turnTo(position, instant) {
  const [low, high] = bounds()
  const next = clamp(position, low, high)

  view.target = next

  if (isOrbit()) {
    if (instant || motion.matches) view.value = next
  } else {
    scroller.scrollTo({ left: (next - low) * PITCH, behavior: instant || motion.matches ? 'instant' : 'smooth' })
  }

  draw()
}

/* Reveal A Badge */
function reveal(index) {
  if (index < view.target - reach) turnTo(index + reach)
  else if (index > view.target + reach) turnTo(index - reach)
}

/* Measure And Lay Out */
function refresh() {
  width = dock.clientWidth
  left = dock.getBoundingClientRect().left
  reach = clamp(Math.floor((width - 44) / (PITCH * 2)), 1, 3)
  dock.style.setProperty('--dock-width', `${width}px`)

  const [low, high] = bounds()

  rail.style.width = `${width + (high - low) * PITCH}px`
  rail.querySelectorAll('.snap').forEach(snap => snap.remove())

  for (let step = 0; step <= Math.round(high - low); step++) layer('snap', rail).style.left = `${step * PITCH}px`

  scroller.classList.toggle('is-orbit', isOrbit())
  scroller.scrollLeft = 0
  view.speed = 0
  turnTo(restView(), true)
}


/* =========================
   Motion
   ========================= */

/* Damped Spring */
function spring(state, target, stiffness, damping, steps, push = 0) {
  if (motion.matches) {
    state.value = target
    state.speed = 0
    return false
  }

  for (let step = 0; step < steps; step++) {
    state.speed = (state.speed + (target - state.value) * stiffness + push) * damping
    state.value += state.speed
  }

  if (Math.abs(target - state.value) > .002 || Math.abs(state.speed) > .002 || Math.abs(push) > .002) return true

  state.value = target
  state.speed = 0
  return false
}

/* Active State */
function isActive(now) {
  return inside || focused !== null || Boolean(drag?.moved) || now - lastMove < 200 || now < lingerUntil ||
    (isOrbit() && Math.abs(view.target - view.value) > .03)
}

function bendTarget(active) {
  if (shapeSelect.value === 'arc') return 1
  if (shapeSelect.value === 'straight') return 0

  return active ? 1 : 0
}

/* Arc Geometry */
function onArc(distance, amount, depth, half) {
  if (amount < .001) return { x: distance, y: 0, angle: 0 }

  const radius = (half * half + depth * depth) / (2 * depth) / amount
  const angle = distance / radius

  return { x: radius * Math.sin(angle), y: depth * amount / 2 - radius * (1 - Math.cos(angle)), angle }
}

function activate(active, still) {
  if (active === wasActive) return

  wasActive = active

  if (active) {
    entryX = pointerX ?? 0
    if (uses('light') && shapeSelect.value === 'adaptive' && bend.value < .3 && !still) sweepLight()
  } else {
    touched = false
    stopLight()
    /* Return To Selection */
    if (!usedTouch && Math.abs(selected - view.target) > reach) turnTo(restView())
  }
}

/* Badge Pull */
function pullBadges(centre, steps, still) {
  const ripple = uses('ripple') && !still
  let busy = false

  items.forEach((item, index) => {
    const distance = (index - centre) * PITCH
    let target = 0

    if (pointerX !== null && !drag?.moved) target = Math.exp(-(((pointerX - distance) / 58) ** 2))
    else if (index === focused) target = .25

    item.distance = distance
    item.pull.target = still ? 0 : target
  })

  /* Neighbours Share Their Movement */
  const offsets = items.map(item => item.pull.value - item.pull.target)

  items.forEach((item, index) => {
    const beside = ((offsets[index - 1] ?? offsets[index]) + (offsets[index + 1] ?? offsets[index])) / 2
    const push = ripple ? (beside - offsets[index]) * .11 : 0
    const far = ripple && pointerX !== null ? Math.min(1, Math.abs(pointerX - item.distance) / 190) : 0
    const shape = bendTarget(wasActive)

    busy = spring(item.pull, item.pull.target, .19 - far * .09, .66, steps, push) || busy

    if (ripple) {
      busy = spring(item.bend, shape, .2 - Math.min(1, Math.abs(item.distance - entryX) / 220) * .11, .64, steps) || busy
    } else {
      item.bend.value = bend.value
      item.bend.speed = 0
    }
  })

  return busy
}

function placeBadges(centre, depth, zoom) {
  const ripple = uses('ripple')
  const light = uses('light')
  const half = reach * PITCH
  const grown = items.map(item => item.pull.value * (zoom - 1) * 21)
  const total = grown.reduce((sum, value) => sum + value, 0)
  let before = 0

  items.forEach((item, index) => {
    const shift = before * 2 + grown[index] - total

    before += grown[index]

    const place = onArc(item.distance + shift, item.bend.value, depth, half)
    const seen = clamp((reach + .8 - Math.abs(index - centre)) / .6, 0, 1)
    const pull = Math.max(0, item.pull.value)
    const scale = 1 + (zoom - 1) * item.pull.value
    const y = place.y + (zoom > 1 ? (ripple ? pull * pull : pull) * 6 : 0)
    const style = item.element.style

    style.transform = `translate3d(${place.x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`
    style.opacity = seen.toFixed(2)
    style.pointerEvents = seen > .5 ? '' : 'none'
    style.zIndex = Math.round(100 + pull * 100)

    /* Cast Shadow */
    item.cast.style.translate = ripple ? `0 ${(pull * pull * 3).toFixed(2)}px` : ''
    item.cast.style.scale = ripple ? (1 + pull * .06).toFixed(3) : ''

    /* Moving Reflections */
    const toward = pointerX === null ? 0 : clamp((pointerX - place.x) / 70, -1, 1)

    item.sway = item.sway * .8 + clamp(place.x - item.x, -8, 8) * .2
    item.x = place.x

    const lean = light ? toward * 15 - item.sway * 9 : 0

    item.shine.style.transform = `translate3d(${(-17 + lean - place.angle * 40).toFixed(1)}%, -19%, 0)`
    item.rim.style.opacity = light ? Math.min(1, Math.abs(toward) * pull * 1.3 + Math.abs(item.sway) * .12).toFixed(3) : 0
    item.rim.style.scale = `${toward - item.sway < 0 ? -1 : 1} 1`
    item.pool.style.opacity = light ? (pull * pull * pull * .75).toFixed(3) : 0

    item.place = { x: place.x, y, scale, seen }
  })
}

/* =========================
   Ink Echo
   ========================= */

/* Nearest Badge */
function nearestBadge(centre) {
  const index = clamp(Math.round(pointerX / PITCH + centre), 0, projects.length - 1)

  return Math.abs(pointerX - (index - centre) * PITCH) < 42 ? index : hovering
}

function chooseName(centre) {
  let next = null

  if (drag?.moved) next = hovering
  else if (inside && pointerX !== null) next = nearestBadge(centre)
  else if (focused !== null) next = focused

  const name = next ?? selected
  const fresh = (next !== null && next !== hovering) || rewrite

  hovering = next
  rewrite = false

  if (name !== named) {
    /* One Fading Name */
    if (leaving >= 0 && leaving !== name) items[leaving].ink.opacity = 0
    leaving = named
    if (leaving >= 0) items[leaving].ink.opacity = Math.min(items[leaving].ink.opacity, .6)
    named = name

    const ink = items[name].ink

    ink.opacity = fresh ? 1 : Math.max(ink.opacity, .35)
    ink.progress = fresh ? 0 : 1
    items[name].word.paint(ink.progress)
  } else if (fresh) {
    items[name].ink.opacity = 1
    items[name].ink.progress = 0
    items[name].word.paint(0)
  }
}

/* Name Placement */
function writeNames(elapsed, still) {
  const writing = uses('ink') && !still
  let busy = false

  items.forEach((item, index) => {
    const { ink, word, place } = item
    const current = index === named

    if (current) {
      if (ink.progress < 1) {
        ink.progress = writing ? Math.min(1, ink.progress + elapsed / word.duration) : 1
        word.paint(ink.progress)
        busy = ink.progress < 1 || busy
      }
      if (ink.opacity < 1) {
        ink.opacity = still ? 1 : Math.min(1, ink.opacity + elapsed / 200)
        busy = ink.opacity < 1 || busy
      }
    } else if (ink.opacity > 0) {
      /* Crowded Fade */
      const other = items[named]
      const crowded = Math.abs(place.x - other.place.x) < (word.width + other.word.width) / 2 - 10

      if (crowded) ink.opacity = Math.min(ink.opacity, .4)
      ink.opacity = still || index !== leaving ? 0 : Math.max(0, ink.opacity - elapsed / (crowded ? 500 : 280))
      busy = ink.opacity > 0 || busy
    }

    item.element.classList.toggle('is-named', current)
    word.canvas.style.opacity = (ink.opacity * (place.seen > .5 ? 1 : 0)).toFixed(3)

    if (!ink.opacity) return

    const edge = Math.max(0, width / 2 - word.width / 2)
    const x = clamp(place.x, -edge, edge)
    const shrink = window.dockLabelScale || 1

    /* Pages can ask for names above the badges. The badge top is 52px there. */
    const y = window.dockLabels === 'above' ? 52 + place.y - 22 * (place.scale - 1) - INK_HEIGHT * (1 + shrink) / 2 - 4 : 39 + place.y + 26 * place.scale
    const grow = (1 + (place.scale - 1) * .2) * shrink

    word.canvas.style.transform = `translate3d(${(x - word.width / 2).toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${grow.toFixed(3)})`
    word.canvas.style.zIndex = current ? 300 : 250
  })

  return busy
}


/* =========================
   Frame Loop
   ========================= */

function render(now) {
  if (!items.length) {
    frame = 0
    return
  }

  const elapsed = clamp(now - previous, 8, 50)
  const steps = clamp(Math.round((now - previous) / 16.7) || 1, 1, 3)

  previous = now
  frame = 0

  const active = isActive(now)
  const still = motion.matches
  const zoom = still ? 1 : zoomRange.value / 100

  activate(active, still)

  let busy = now - lastMove < 220 || now < lingerUntil

  if (isOrbit() && !drag?.moved) busy = spring(view, view.target, .13, .7, steps) || busy
  busy = spring(bend, bendTarget(active), .15, .66, steps) || busy

  const centre = currentView()

  busy = pullBadges(centre, steps, still) || busy
  placeBadges(centre, Number(depthRange.value), zoom)
  chooseName(centre)
  busy = writeNames(elapsed, still) || busy
  busy = items.some(item => Math.abs(item.sway) > .05) || busy

  if (busy) draw()
}

function draw() {
  if (!frame) frame = requestAnimationFrame(render)
}


/* =========================
   Effects
   ========================= */

let pressing = []
let settling = []

/* Travelling Highlight */
function sweepLight() {
  const centre = currentView()
  const direction = entryX > 0 ? -1 : 1

  stopLight()
  items.forEach((item, index) => {
    if (Math.abs(index - centre) > reach + .5) return

    const timing = { duration: 560, delay: Math.abs((index - centre) * PITCH - entryX) * 1.1, easing: 'cubic-bezier(.35, .1, .3, 1)' }

    item.animations = [
      item.caustic.animate([
        { opacity: 0, transform: `translateX(${-34 * direction}%)` },
        { opacity: .85, offset: .45 },
        { opacity: 0, transform: `translateX(${34 * direction}%)` },
      ], timing),
    ]
  })
}

function stopLight() {
  items.forEach(item => {
    item.animations.forEach(animation => animation.cancel())
    item.animations = []
  })
}

/* Collector's Imprint */
function imprint(index) {
  pressing.forEach(animation => animation.cancel())
  pressing = []
  if (!uses('imprint') || motion.matches) return

  const item = items[index]

  pressing = [
    item.body.animate([
      { translate: '0 0', scale: 1 },
      { translate: '0 5px', scale: .965, offset: .26 },
      { translate: '0 -1px', scale: 1, offset: .68 },
      { translate: '0 0', scale: 1 },
    ], { duration: 400, easing: 'ease-out' }),
    item.bloom.animate([{ opacity: 0, scale: .8 }, { opacity: .9, scale: 1, offset: .25 }, { opacity: 0, scale: 1.35 }], { duration: 620, easing: 'ease-out' }),
    emboss.animate([{ opacity: 0, scale: 1.1 }, { opacity: 1, scale: .975, offset: .55 }, { opacity: 1, scale: 1 }], { duration: 360, delay: 100, fill: 'backwards', easing: 'ease-out' }),
  ]
}


/* =========================
   Selection
   ========================= */

function drawMark() {
  const style = getComputedStyle(root)
  const colours = ['floor', 'shade', 'light'].map(name => style.getPropertyValue(`--emboss-${name}`).trim())
  const { relief } = items[selected]

  if (relief) drawRelief(emboss, relief, colours)
  else emboss.getContext('2d').clearRect(0, 0, emboss.width, emboss.height)
}

/* Project Record */
function showRecord() {
  const project = projects[selected]

  recordTitle.textContent = project.title
  byId('meta').textContent = `${project.type} · ${project.date}`
  byId('summary').textContent = project.summary
  byId('description').textContent = project.description
  byId('recordBadge').replaceChildren(createBadge(project, { size: badgeSizes.record, finish: project.finish }))
  drawMark()
}

/* Record Settle */
function settleRecord() {
  settling.forEach(animation => animation.cancel())
  settling = []
  if (motion.matches) return

  settling = [recordHead, recordBody].map((element, index) =>
    element.animate([{ opacity: .2, translate: '0 5px' }, { opacity: 1, translate: '0 0' }], { duration: 260, delay: index * 50, fill: 'backwards', easing: 'ease-out' }))
}

function markCurrent() {
  items.forEach((item, index) => {
    item.element.classList.toggle('is-current', index === selected)
    item.element.tabIndex = index === (focused ?? selected) ? 0 : -1
    if (index === selected) item.element.setAttribute('aria-current', 'true')
    else item.element.removeAttribute('aria-current')
  })
}

/* Selection */
function select(index, pressed) {
  const changed = index !== selected

  selected = index
  markCurrent()

  if (changed) {
    showRecord()
    settleRecord()
    announce.textContent = projects[index].title
    window.dispatchEvent(new CustomEvent('dock:select', { detail: { id: projects[index].id, pressed: !!pressed } }))
    /* Write After Tap */
    if (hovering === null) rewrite = true
  }

  if (pressed) imprint(index)
  draw()
}


/* =========================
   Input
   ========================= */

let drag = null
let dragged = false

function point(event) {
  inside = true
  usedTouch = false
  pointerX = event.clientX - left - width / 2
  draw()
}

dock.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse') return

  left = dock.getBoundingClientRect().left
  point(event)
  entryX = pointerX
})

dock.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse') point(event)
})

dock.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'mouse') return

  inside = false
  pointerX = null
  lingerUntil = performance.now() + LINGER_LEAVE
  draw()
})

/* Touch Linger */
function lingerTouch() {
  usedTouch = true
  lingerUntil = performance.now() + LINGER_TOUCH
  draw()
}

dock.addEventListener('pointerup', event => {
  if (event.pointerType !== 'mouse') lingerTouch()
})

document.addEventListener('pointerdown', event => {
  if (dock.contains(event.target)) return

  lingerUntil = 0
  draw()
})

/* Native Touch Scroll */
scroller.addEventListener('touchstart', () => { touched = !isOrbit() }, { passive: true })

scroller.addEventListener('scroll', () => {
  if (isOrbit()) {
    scroller.scrollLeft = 0
    return
  }

  /* Ignore Return Scroll */
  if (wasActive || touched) lastMove = performance.now()
  if (touched) lingerTouch()
  clearTimeout(settleTimer)
  settleTimer = setTimeout(() => {
    if (!drag) view.target = currentView()
  }, 140)
  draw()
})

/* Drag Start */
scroller.addEventListener('pointerdown', event => {
  dragged = false
  if (event.button !== 0 || (!isOrbit() && event.pointerType !== 'mouse')) return

  drag = { id: event.pointerId, x: event.clientX, from: currentView(), moved: false, trail: [] }
}, true)

window.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id) return

  const travel = event.clientX - drag.x

  if (!drag.moved && Math.abs(travel) < 6) return

  if (!drag.moved) {
    drag.moved = true
    scroller.setPointerCapture(drag.id)
    scroller.classList.add('is-dragging')
  }

  const [low, high] = bounds()
  let position = drag.from - travel / PITCH

  /* End Resistance */
  if (position < low) position = low - Math.min(.3, (low - position) * .18)
  if (position > high) position = high + Math.min(.3, (position - high) * .18)

  if (isOrbit()) view.value = view.target = position
  else scroller.scrollLeft = (position - low) * PITCH

  lastMove = performance.now()
  drag.trail.push({ position, time: event.timeStamp })
  drag.trail = drag.trail.filter(entry => event.timeStamp - entry.time < 100)
  draw()
})

/* Release And Snap */
function release(event) {
  if (!drag || event.pointerId !== drag.id) return

  const { moved, trail } = drag

  drag = null
  if (!moved) return

  dragged = true
  scroller.classList.remove('is-dragging')

  const first = trail[0]
  const last = trail[trail.length - 1]
  const fresh = event.timeStamp - last.time < 80 && last.time > first.time
  const speed = fresh ? (last.position - first.position) / (last.time - first.time) : 0

  if (event.pointerType !== 'mouse') lingerTouch()
  lastMove = performance.now()
  turnTo(Math.round(last.position + (motion.matches ? 0 : clamp(speed * 110, -1.5, 1.5))))
}

window.addEventListener('pointerup', release)
window.addEventListener('pointercancel', release)

/* Click Suppression */
scroller.addEventListener('click', event => {
  if (dragged) event.stopPropagation()
  dragged = false
}, true)

/* Wheel And Trackpad */
scroller.addEventListener('wheel', event => {
  const delta = event.shiftKey ? event.deltaX || event.deltaY : event.deltaX

  if (!isOrbit() || fits() || (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY))) return

  const [low, high] = bounds()

  event.preventDefault()
  view.value = view.target = clamp(view.value + delta / (PITCH * 1.5), low, high)
  lastMove = performance.now()
  clearTimeout(settleTimer)
  settleTimer = setTimeout(() => turnTo(Math.round(view.value)), 140)
  draw()
}, { passive: false })

/* Keyboard */
dock.addEventListener('keydown', event => {
  const at = focused ?? selected
  const moves = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: projects.length - 1 }

  if (!(event.key in moves)) return

  event.preventDefault()
  usedTouch = false

  const next = clamp(moves[event.key], 0, projects.length - 1)

  focused = next
  markCurrent()
  items[next].element.focus({ preventScroll: true, focusVisible: true })
  reveal(next)
})


/* =========================
   Retraction
   ========================= */

let lastScroll = window.scrollY

function setRetracted(away) {
  if (window.dockPinned) return
  header.classList.toggle('is-retracted', away)
  header.inert = away
  bookmark.classList.toggle('is-shown', away)
}

/* Retract On Scroll */
window.addEventListener('scroll', () => {
  const y = window.scrollY
  const change = y - lastScroll

  if (Math.abs(change) < 6) return

  lastScroll = y
  if (y < 60 || change < 0) setRetracted(false)
  else if (y > 160 && !drag && focused === null) setRetracted(true)
}, { passive: true })

bookmark.addEventListener('click', event => {
  setRetracted(false)
  if (event.detail === 0) items[selected].element.focus({ preventScroll: true })
})


/* =========================
   Controls
   ========================= */

const presets = {
  combined: { shape: 'adaptive', zoom: 140, on: effects },
  minimal: { shape: 'straight', zoom: 100, on: [] },
}

/* Theme Colours */
function readTheme() {
  pigment = getComputedStyle(root).getPropertyValue('--pigment').trim()
  items.forEach(item => item.word.tint(pigment, item.ink.progress))
  if (items.length) drawMark()
  draw()
}

function applyEffects() {
  emboss.hidden = !uses('imprint')
  if (!uses('light')) stopLight()
  draw()
}

function applyPreset(name) {
  const preset = presets[name]

  if (!preset) return

  shapeSelect.value = preset.shape
  zoomRange.value = preset.zoom
  effects.forEach(effect => { byId(`${effect}Check`).checked = preset.on.includes(effect) })
  applyEffects()
}

function rebuild() {
  build()
  refresh()
  applyEffects()
}

const query = new URLSearchParams(window.location.search)

/* Address Presets */
presetSelect.value = query.get('preset') || 'combined'
engineSelect.value = query.get('motion') || 'orbit'
countSelect.value = query.get('count') || '7'
themeSelect.value = query.get('theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')

presetSelect.addEventListener('change', () => applyPreset(presetSelect.value))
effects.forEach(effect => byId(`${effect}Check`).addEventListener('change', () => {
  presetSelect.value = 'custom'
  applyEffects()
}))
;[shapeSelect, depthRange, zoomRange].forEach(control => control.addEventListener('input', draw))
themeSelect.addEventListener('change', readTheme)
engineSelect.addEventListener('change', refresh)
countSelect.addEventListener('change', rebuild)

/* Resize */
window.addEventListener('resize', () => {
  if (!items.length) return
  if (dock.clientWidth !== width) refresh()
  else left = dock.getBoundingClientRect().left
})
motion.addEventListener('change', draw)

readTheme()
applyPreset(presetSelect.value)
if (query.get('shape')) shapeSelect.value = query.get('shape')

/* Brush Font Loading */
document.fonts.load(`${INK_SIZE}px ${INK_FONT}`).catch(() => {}).then(() => {
  rebuild()

  /* Self-Check */
  console.assert(Math.abs(onArc(186, 1, 26, 186).y + 13) < 1, 'The arc depth is wrong')
  console.assert(window.portfolioProjects.every(project => badgeProjects[project.id]), 'A project has no badge finish')
  console.assert(window.portfolioProjects.every(project => [...project.shortTitle].every(letter => penPaths[letter])), 'A letter has no writing order')
})

/* Page Control */
window.addEventListener('dock:goto', event => {
  const index = projects.findIndex(project => project.id === event.detail.id)

  if (index < 0) return
  if (index !== selected) select(index, false)
  turnTo(restView(), event.detail.instant)
})
})()
