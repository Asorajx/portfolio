(function setupScreens() {
  const data = window.aboutContent
  const stage = document.getElementById('stage')
  const theme = () => (document.documentElement.dataset.theme === 'light' ? 'day' : 'night')

  /* Planet Size, so the whole globe has room around it */
  const PLANET = .8

  const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value))
  const ground = x => surfaceAt(x)


  /* =========================
     Cast
     ========================= */

  /* Pose Contacts */
  const POSES = {
    'mage-stand': { x: 177, ground: 368, from: 128, to: 232 },
    'mage-side': { x: 150, ground: 368, from: 90, to: 180 },
    'mage-read': { x: 205, ground: 316, from: 60, to: 345 },
    'mage-sleep': { x: 210, ground: 283, from: 30, to: 390 },
    'scholar-stand': { x: 102, ground: 425, from: 54, to: 150 },
    'scholar-specimen': { x: 134, ground: 411, from: 80, to: 188 },
    /* Held Edge */
    'scholar-peek': { x: 198, ground: 405, from: 107, to: 198, hand: [184, 146, 30, 100] },
  }

  /* Character Size */
  const TALL = 108
  const UNIT = TALL / 368
  const SINK = 3

  /* Activity Spots */
  const SPOTS = {
    stand: { pose: 'mage-stand', x: WORLD.stand },
    gaze: { pose: 'mage-side', x: WORLD.stone - 66, glow: [66, -64, 100, '190, 255, 236'] },
    read: { pose: 'mage-read', x: WORLD.read, glow: [-37, -88, 140, '255, 230, 190'] },
    sleep: { pose: 'mage-sleep', x: WORLD.sleep },
    browse: { pose: 'scholar-stand', x: WORLD.bench - 64, glow: [54, -40, 80, '255, 230, 190'] },
    specimen: { pose: 'scholar-specimen', x: WORLD.bench - 64, glow: [54, -40, 80, '255, 230, 190'] },
    peek: { pose: 'scholar-peek', x: WORLD.cottage + PEEK_EDGE, glow: [70, -46, 130, '255, 226, 180'] },
  }

  /* Places Each Character Wanders Between */
  const ROAM = [['stand', 'gaze', 'read', 'sleep'], ['browse', 'specimen', 'peek']]


  /* =========================
     Page
     ========================= */

  /* Element Builder */
  function el(spec, attributes, ...children) {
    const [tag, ...classes] = spec.split('.')
    const node = document.createElement(tag || 'div')

    if (classes.length) node.className = classes.join(' ')
    Object.entries(attributes || {}).forEach(([key, value]) => node.setAttribute(key, value))
    node.append(...children.flat(Infinity))
    return node
  }

  const [before, after] = data.heading.split(data.accent)

  const panels = [
    el('section.panel.intro', null,
      el('h1', null, before, el('em.about-accent', null, data.accent), after),
      el('div.bio', null, data.bio.map(text => el('p', null, text)))),
    el('section.panel.education', null,
      el('h2', null, 'Education'),
      el('ol.timeline', null, [...data.education].reverse().map(item => el('li', null,
        el('p.years', null, item.years), el('h3', null, item.title), el('p.place', null, item.place))))),
    el('section.panel.courses', null,
      el('h2', null, 'Coursework'),
      data.courses.map(group => el('div', null, el('h3', null, group.name), el('ul')))),
    el('section.panel.lab', null,
      el('h2', null, data.labTitle),
      el('ul', null, data.lab.map(line => el('li', null, line)))),
  ]

  const sky = el('div.sky', { 'aria-hidden': 'true' })
  const holder = el('div.holder', { 'aria-hidden': 'true' })
  const [intro, education, courses, lab] = panels
  /* Underwater Stop */
  const dive = el('div.dive', { 'aria-hidden': 'true' })
  const hero = el('div.hero', null, intro, education)
  const more = el('div.more', null, courses, lab)
  const under = el('div.under', { 'aria-hidden': 'true' })
  /* Lantern Back Home, filled by lantern.js */
  const spot = el('div.about-lantern-spot')

  /* Project Links */
  const projects = (window.portfolioProjects || []).map(project => ({ ...project, tech: Object.values(project.tech || {}).flat() }))
  const usedIn = skill => projects.filter(project => project.tech.some(name => name === skill || name.startsWith(`${skill} `)))

  /* Keeps The Card Inside The Window */
  function place(card) {
    card.style.setProperty('--shift', '0px')
    const { left, right } = card.getBoundingClientRect()
    const edge = document.documentElement.clientWidth - 8
    card.style.setProperty('--shift', `${Math.round(left < 8 ? 8 - left : Math.min(0, edge - right))}px`)
  }

  function shut(item) {
    item.classList.remove('is-open')
    item.querySelector('button').setAttribute('aria-expanded', 'false')
  }

  /* Rows And Skills That Open */
  const OPENERS = '.skills li, .courses li'
  const shutAll = () => stage.querySelectorAll('.skills li.is-open, .courses li.is-open').forEach(shut)

  /* Opens One, Or Shuts It On A Second Press */
  function press(item) {
    const open = !item.classList.contains('is-open')
    shutAll()
    item.classList.toggle('is-shut', !open && item.matches(':hover'))
    if (!open) return
    item.classList.add('is-open')
    item.querySelector('button').setAttribute('aria-expanded', 'true')
  }

  function opener(item) {
    item.addEventListener('pointerleave', () => item.classList.remove('is-shut'))
    item.addEventListener('focusout', event => { if (event.relatedTarget && !item.contains(event.relatedTarget)) shut(item) })
  }

  /* The Project's Colour Spreads Before Leaving */
  function visit(event) {
    if (still.matches || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()

    const link = event.currentTarget
    const id = link.hash.slice(1)
    const { left, top, width, height } = link.getBoundingClientRect()
    const options = { rect: { left, top, width, height }, colour: window.projectTones[id] }

    sessionStorage.setItem('project-arrival', JSON.stringify({ id, ...options }))
    window.Fx.flood({ ...options, sure: true, cover: 360 }).cover().then(() => { location.href = link.href })
  }

  /* Coming Back Shows The Page Again */
  addEventListener('pageshow', event => {
    if (!event.persisted) return
    window.Fx.clear()
    shutAll()
  })

  /* Skill With Its Projects */
  function skill(name) {
    const found = usedIn(name)
    if (!found.length) return el('li', null, el('span.pill', null, name))

    const id = `used-${name.toLowerCase().replace(/\W+/g, '-')}`
    const label = `${name}, ${found.length} ${found.length === 1 ? 'project' : 'projects'}`
    const button = el('button.pill', { type: 'button', 'aria-expanded': 'false', 'aria-controls': id, 'aria-label': label }, name, el('b', null, String(found.length)))
    const card = el('div.card', { id }, found.map(project => el('a', { href: `index.html#${project.id}` }, el('img', { src: `assets/badges/${project.id}.png`, alt: '' }), project.shortTitle)))
    const item = el('li', null, button, card)
    card.querySelectorAll('a').forEach(link => link.addEventListener('click', visit))

    button.addEventListener('click', () => {
      place(card)
      press(item)
    })
    item.addEventListener('pointerenter', () => place(card))
    opener(item)
    return item
  }

  const skillGroup = group => el('div.group', null, el('h3', null, group.name), el('ul', null, group.items.map(skill)))

  /* Course With Its Description */
  function course({ name, note }) {
    const id = `course-${name.toLowerCase().replace(/\W+/g, '-')}`
    const item = el('li', null,
      el('button', { type: 'button', 'aria-expanded': 'false', 'aria-describedby': id }, name),
      el('span.band', null, el('b', { 'aria-hidden': 'true' }, name), el('span', { id }, note)))

    /* Slides In From The Edge The Pointer Crosses */
    const edge = event => {
      if (event.pointerType === 'touch') return
      const box = item.getBoundingClientRect()
      item.dataset.from = event.clientY < box.top + box.height / 2 ? 'top' : 'bottom'
    }
    item.addEventListener('pointerenter', edge)
    item.addEventListener('pointerleave', edge)
    item.addEventListener('click', () => press(item))
    opener(item)
    return item
  }

  courses.querySelectorAll('ul').forEach((list, i) => list.append(...data.courses[i].items.map(course)))

  addEventListener('click', event => { if (!event.target.closest(OPENERS)) shutAll() })
  addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    const item = document.activeElement.closest(OPENERS)
    if (item) item.querySelector('button')?.focus()
    shutAll()
    stage.querySelectorAll('.skills li:hover, .courses li:hover').forEach(node => node.classList.add('is-shut'))
  })

  const skills = el('section.skills', null, el('h2', null, 'Skills I picked up'), data.skills.map(skillGroup))

  const motion = el('button.motion', { type: 'button', 'aria-label': 'Pause animations' }, el('span', { 'aria-hidden': 'true' }))

  stage.prepend(spot, hero, under, skills, more, motion, dive)


  /* =========================
     World
     ========================= */

  /* Placed Picture */
  function art(name, x, y, className = '', style = '') {
    const image = el(`img${className}`, { 'data-art': name, alt: '', style: `left: ${x}px; top: ${y}px; ${style}` })
    image.addEventListener('load', () => { image.style.width = `${image.naturalWidth / ART}px` })
    return image
  }

  /* Moving Piece */
  const mover = (className, x, y, style, ...children) => el(`div.mover.${className}`, { style: `left: ${x}px; top: ${y}px; ${style}` }, children)

  /* Swimmer Frames */
  const frames = (name, wide, high) => el('div.frames', { style: `width: ${wide / ART}px; height: ${high / ART}px` },
    el('img', { 'data-art': name, alt: '', style: `width: ${wide * 2 / ART}px` }))

  function person(name) {
    const spot = SPOTS[name]
    const pose = POSES[spot.pose]
    const y = ground(spot.x - (pose.hand ? 20 : 0)) + SINK
    const figure = part => el(`div.person.${part}`, { 'data-spot': name, style: `left: ${spot.x}px; top: ${y}px` }, el('canvas'))
    const body = figure('body')

    const wide = (pose.to - pose.from) * UNIT * 1.16
    body.prepend(el('i', { style: `width: ${wide}px; left: ${((pose.from + pose.to) / 2 - pose.x) * UNIT}px` }))
    if (name === 'sleep') body.append(el('span.doze', null, el('b', null, 'z'), el('b', null, 'z'), el('b', null, 'z')))
    return pose.hand ? [body, figure('hand')] : [body]
  }

  function skyline() {
    const { tree, stone, cottage, water, radius } = WORLD
    const top = ground(tree)
    const people = ROAM.flat().map(name => [name, person(name)])
    const cast = only => people.filter(([name]) => only(name)).flatMap(([, nodes]) => nodes)
    const bodies = nodes => nodes.filter(node => node.classList.contains('body'))
    const hands = nodes => nodes.filter(node => node.classList.contains('hand'))
    const peeking = cast(name => name === 'peek')

    /* Sea Life */
    const wide = GLASS.join * 2, deep = SEA_DEPTH
    const bowl = Array.from({ length: 33 }, (_, i) => {
      const x = (i / 32 - .5) * (wide - 10)
      return `${x + wide / 2}px ${Math.max(0, glassAt(x) - 6)}px`
    })
    const sea = el('div.life', { style: `left: ${-wide / 2}px; top: ${water}px; width: ${wide}px; height: ${deep}px; clip-path: polygon(0 0, ${bowl.join(', ')}, ${wide}px 0)` })
    /* Spread: creatures reach the sides, plants stay on the sand */
    const at = (x, y, k = 1.5) => [x * k + wide / 2, y]
    const bed = x => sandAt(x * 1.2)

    const weeds = [[-262, 2], [-214, 2], [-160, 2], [108, 2], [204, 2], [258, 2]]
    sea.append(...weeds.map(([x, size], i) => mover('weed', ...at(x, bed(x) - 12, 1.2), `--time: ${6 + (i % 4)}s; --wait: ${-i}s; scale: ${i % 3 ? .8 : 1}`, art(`weed${size}`, 0, 0))))
    const fish = [[0, 54, 36, -262, 44, 120, 24], [1, 58, 40, 150, 40, 96, 27], [2, 41, 28, -96, 150, 110, 30], [3, 27, 18, 6, 106, 120, 18], [3, 27, 18, 30, 122, 120, 18.8], [3, 27, 18, -6, 134, 120, 17.4]]
    sea.append(...fish.map(([kind, w, h, x, y, range, time], i) => mover('swim', ...at(x, y), `--range: ${range}px; --time: ${time}s; --wait: ${-i * 5.3}s`, el('div.turn', null, frames(`fish${kind}`, w, h)))))
    sea.append(mover('turtle', ...at(-190, 76), '', el('div.turn', null, frames('turtle', 120, 78))))
    sea.append(...[[212, 104, .72, 11], [-270, 54, .5, 9]].map(([x, y, size, time]) => mover('jelly', ...at(x, y), `--time: ${time}s; scale: ${size}`, art('jelly', -21, -20))))
    const trails = [-206, -74, 92, 250]
    sea.append(...trails.flatMap((x, trail) => [0, 1, 2].map(i => mover('rise', ...at(x + (i % 2) * 6, bed(x) - 30, 1.2), `--time: 8s; --wait: ${-i * 2.7 - trail * 1.3}s; --height: ${bed(x) - 42}px`, art('bubble', 0, 0, '', `scale: ${.5 + (i % 3) * .2}`)))))

    /* Sea Glimmers */
    sea.append(...Array.from({ length: 10 }, (_, i) => mover('glim', ...at(((i * 167) % 460) - 230, 36 + (i * 53) % 130), `--wait: ${-i * .9}s; --time: ${6 + (i % 4)}s`)))

    const underside = art('sea', -radius - MARGIN.side, water - 1)

    return el('div.world', null,
      el('div.part.below', null, underside, sea),
      el('div.part.above', null,
        art('land', -radius - MARGIN.side, -MARGIN.top),
        art('tree', tree - 150, top - 249),
        VINES.map(([x, y], i) => art(`vine${i}`, tree + x - 10, top + y, '.vine', `--time: ${5 + i}s; --wait: ${-i * 1.7}s`)),
        art('lantern', tree + 46.7, top - 123, '.lantern'),
        [[-70, -160, 0, 17], [40, -150, 1, 23]].map(([x, y, kind, time], i) => mover('fall', tree + x, top + y, `--time: ${time}s; --wait: ${i * 6 + 2}s; --height: ${-y - 6}px`, art(`drop${kind}`, 0, 0))),
        bodies(peeking),
        art('cottage', cottage - 132, ground(cottage) - 234),
        hands(peeking),
        [0, 1, 2].map(i => mover('smoke', cottage + 50, ground(cottage) - 214, `--wait: ${-i * 2.4}s`, art('puff', 0, 0))),
        art('stone', stone - 35, ground(stone) - 89),
        el('div.pulse', { style: `left: ${stone}px; top: ${ground(stone) - 71}px` }),
        art('gem', stone - 16, ground(stone) - 91, '.gem'),
        [-18, 14, 2].map((x, i) => mover('mote', stone + x, ground(stone) - 46, `--wait: ${-i * 2.1}s`, art('spark', 0, 0))),
        art('bench', WORLD.bench - 52, ground(WORLD.bench) - 81),
        bodies(cast(name => name !== 'peek')),
        art('front', -radius - MARGIN.side, -MARGIN.top),
        BEDS.map((u, i) => art(`bed${i}`, u - 22, ground(u) - 26, '.bed', `--time: ${4.4 + (i % 3)}s; --wait: ${-i * 1.3}s`))))
  }


  /* =========================
     Characters
     ========================= */

  const images = {}
  const load = pose => {
    if (!images[pose]) {
      const image = new Image()
      image.src = `assets/about/characters/${pose}.png`
      images[pose] = image.decode().then(() => image)
    }
    return images[pose]
  }

  /* Night Character Light */
  async function sprite(name, scale, light) {
    const spot = SPOTS[name]
    const pose = POSES[spot.pose]
    const image = await load(spot.pose)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.width * UNIT * scale)
    canvas.height = Math.round(image.height * UNIT * scale)
    const context = canvas.getContext('2d')
    context.drawImage(await createImageBitmap(image, { resizeWidth: canvas.width, resizeHeight: canvas.height, resizeQuality: 'high' }), 0, 0)
    if (light === 'day') return canvas

    const wash = document.createElement('canvas')
    wash.width = canvas.width
    wash.height = canvas.height
    const paint = wash.getContext('2d')
    paint.fillStyle = 'rgb(188, 196, 236)'
    paint.fillRect(0, 0, wash.width, wash.height)
    if (spot.glow) {
      const [x, y, reach, colour] = spot.glow
      const cx = (pose.x * UNIT + x) * scale, cy = (pose.ground * UNIT + y) * scale
      const warm = paint.createRadialGradient(cx, cy, 0, cx, cy, reach * scale)
      warm.addColorStop(0, `rgba(${colour}, 1)`)
      warm.addColorStop(.55, `rgba(${colour}, .8)`)
      warm.addColorStop(1, `rgba(${colour}, 0)`)
      paint.fillStyle = warm
      paint.fillRect(0, 0, wash.width, wash.height)
    }

    /* Edge Mask */
    const mask = document.createElement('canvas')
    mask.width = canvas.width
    mask.height = canvas.height
    mask.getContext('2d').drawImage(canvas, 0, 0)
    context.globalCompositeOperation = 'multiply'
    context.drawImage(wash, 0, 0)
    context.globalCompositeOperation = 'destination-in'
    context.drawImage(mask, 0, 0)
    return canvas
  }

  let scale = 1

  async function drawPerson(node, light) {
    const name = node.dataset.spot
    const pose = POSES[SPOTS[name].pose]
    const size = scale * devicePixelRatio
    const image = await sprite(name, size, light)
    const canvas = node.querySelector('canvas')
    const [left, top, wide, high] = node.classList.contains('hand') ? pose.hand : [0, 0, image.width / size / UNIT, image.height / size / UNIT]

    canvas.width = Math.round(wide * UNIT * size)
    canvas.height = Math.round(high * UNIT * size)
    canvas.getContext('2d').drawImage(image, -left * UNIT * size, -top * UNIT * size)
    canvas.style.cssText = `left: ${(left - pose.x) * UNIT}px; top: ${(top - pose.ground) * UNIT}px; width: ${wide * UNIT}px; height: ${high * UNIT}px; transform-origin: ${(pose.x - left) * UNIT}px ${(pose.ground - top) * UNIT}px`
  }


  /* =========================
     Sky
     ========================= */

  /* Sun, Clouds and Stars */
  function paintSky(apex) {
    const stars = Array.from({ length: 80 }, (_, i) => el(`i.star${i % 13 === 0 ? '.twinkle' : ''}`, { style: `left: ${(i * 397) % 1000 / 10}%; top: ${(i * 211) % Math.round(apex)}px; --wait: ${-i % 7}s` }))
    const clouds = [[0, 205, 160], [5.5, 96, 105], [86.5, 100, 140]].map(([x, up, wide], i) => el('img.cloud', { 'data-art': `cloud${i}`, alt: '', style: `left: ${x}%; top: ${apex - up * scale}px; width: ${wide * scale}px; --wait: ${-i * 11}s` }))
    const orb = el('img.heaven', { 'data-art': 'orb', alt: '', style: `top: ${apex - 205 * scale}px; width: ${100 * scale}px` })

    sky.replaceChildren(...stars, orb, ...clouds)
  }


  /* =========================
     Theme
     ========================= */

  /* Theme Pictures */
  function paint() {
    const light = theme()

    stage.querySelectorAll('[data-art]').forEach(image => {
      const name = image.dataset.art
      image.src = `assets/about/${name}_${light}.png`
    })
    stage.querySelectorAll('.person').forEach(node => drawPerson(node, light))
  }


  /* =========================
     Layout
     ========================= */

  /* Tree Height Above The Ground Line */
  const SCENERY = 276
  const HEADER = 76
  /* Widest Gap Under The Text, and widest share of the window */
  const GAP = 80
  const SPAN = .7

  /* Off-screen Pause */
  const watch = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.target.closest('.part, .sky').classList.toggle('is-off', !entry.isIntersecting))
    motion.hidden = !stage.querySelector('.part:not(.is-off)')
  })

  /* Groups Sit Beside and Beneath The Glass */
  function arrange(size, beside) {
    const middle = document.documentElement.clientWidth / 2
    const space = middle - GLASS.wide * size - 32
    const sides = beside && space >= 150
    const groups = [...skills.querySelectorAll('.group')]

    skills.style.setProperty('--s', size)
    skills.style.setProperty('--side', `${Math.round(Math.min(space, 250))}px`)
    skills.classList.toggle('has-sides', sides)
    groups.forEach(group => { group.style.marginTop = '' })
    if (!beside) return

    groups.forEach((group, i) => {
      if (sides && (i === 0 || i === 4)) {
        group.style.marginTop = `${Math.round(34 * size)}px`
        return
      }
      const box = group.getBoundingClientRect()
      const near = Math.max(0, box.left - middle, middle - box.right)
      /* Room For The Heading */
      const title = skills.querySelector('h2').offsetHeight + 4
      group.style.marginTop = `${Math.round(glassAt(near / size) * size + 34 + title)}px`
    })
  }

  function layout() {
    const wide = document.documentElement.clientWidth
    const high = innerHeight
    const beside = wide >= 1000

    watch.disconnect()
    holder.replaceChildren()
    sky.replaceChildren()
    under.replaceChildren()
    hero.replaceChildren(intro, education)
    hero.removeAttribute('style')
    skills.removeAttribute('style')
    intro.removeAttribute('style')
    document.documentElement.classList.remove('is-snapping')
    stop = 0
    stage.prepend(spot)
    spot.removeAttribute('style')

    if (beside) {
      /* First Screen */
      hero.prepend(sky)
      hero.append(holder)
      const text = education.offsetTop + education.offsetHeight
      scale = clamp(Math.min(wide / 1440, high / 900), .5, 1.2) * PLANET
      scale = clamp((high - text - 8) / (SCENERY + 40), .44, scale)
      /* Larger Windows */
      scale = Math.max(scale, Math.min((high - text - GAP) / (SCENERY + WORLD.water), wide * SPAN / (WORLD.radius * 2)))
      const apex = Math.round(Math.max(text + SCENERY * scale, high - WORLD.water * scale))
      /* Spare Height Goes Above The Text */
      const spare = clamp(Math.round(apex - SCENERY * scale - text - GAP), 0, 280)
      if (spare) intro.style.paddingTop = `${parseFloat(getComputedStyle(intro).paddingTop) + spare}px`
      hero.style.height = `${Math.ceil(apex + WORLD.water * scale)}px`
      /* Lantern Rests In The Sky Under The Text */
      hero.append(spot)
      spot.style.top = `${education.offsetTop + education.offsetHeight + 16}px`

      const world = skyline()
      world.style.cssText = `top: ${apex}px; scale: ${scale}`
      holder.append(world)
      paintSky(apex)
      skills.classList.remove('is-below')
      arrange(scale, true)

      /* One Scroll To The Sea */
      const water = apex + WORLD.water * scale
      const room = clamp((high - HEADER - skills.offsetHeight) / 2, 24, 200)
      stop = Math.round(hero.offsetTop + water - HEADER - room)
      dive.style.top = `${stop}px`
      /* Side Groups Sit Higher, beside the land */
      if (skills.classList.contains('has-sides')) {
        const groups = skills.querySelectorAll('.group')
        ;[groups[0], groups[4]].forEach(group => { group.style.marginTop = `${-Math.round(room * .6)}px` })
      }
      document.documentElement.classList.add('is-snapping')
    } else {
      /* Flow Layout */
      const size = wide / ((WORLD.radius + 14) * 2)
      scale = 1

      /* Whole Planet */
      const world = skyline()
      const above = 290, tall = (above + WORLD.water + SEA_DEPTH + 16) * size
      world.style.cssText = `top: ${above * size}px; scale: ${size}`
      under.style.height = `${tall}px`
      under.append(world)
      /* Sea Waits For The Second Scroll */
      under.style.marginTop = ''
      const water = under.getBoundingClientRect().top + scrollY + (above + WORLD.water) * size
      if (water < high) under.style.marginTop = `${Math.ceil(high - water)}px`

      skills.classList.add('is-below')
      arrange(size, false)
    }

    /* Watched Scenes */
    stage.querySelectorAll('[data-art="land"], .life, .sky').forEach(node => watch.observe(node))
    show()
    paint()
    arrive()
  }


  /* =========================
     Scrolling
     ========================= */

  /* Where The Sea View Starts, or 0 when scrolling is ordinary */
  let stop = 0
  let hold = 0

  /* One Step Between The Top And The Sea */
  function glide(down, distance) {
    if (!stop || still.matches || document.body.classList.contains('popup-open')) return false

    const y = scrollY
    let to
    if (down && y < stop - 2) to = stop
    else if (!down && y > 2 && y - distance <= stop + 2) to = y > stop + 2 ? stop : 0
    else return false

    scrollTo({ top: to, behavior: 'smooth' })
    return true
  }

  addEventListener('wheel', event => {
    if (event.ctrlKey || !event.deltaY) return

    /* Leftover Momentum */
    const now = performance.now()
    if (now < hold) {
      event.preventDefault()
      hold = Math.max(hold, now + 200)
      return
    }
    if (!glide(event.deltaY > 0, Math.abs(event.deltaY))) return
    event.preventDefault()
    hold = now + 700
  }, { passive: false })

  addEventListener('keydown', event => {
    const space = event.key === ' '
    const down = ['ArrowDown', 'PageDown'].includes(event.key) || (space && !event.shiftKey)
    const up = ['ArrowUp', 'PageUp'].includes(event.key) || (space && event.shiftKey)

    if (!(down || up) || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.target.closest(space ? 'a, button, input, textarea, select' : 'input, textarea, select')) return
    if (glide(down, event.key.startsWith('Arrow') ? 40 : innerHeight * .9)) event.preventDefault()
  })


  /* =========================
     Idle Moments and Motion
     ========================= */

  const still = matchMedia('(prefers-reduced-motion: reduce)')

  function setMotion(paused) {
    document.body.classList.toggle('is-paused', paused)
    motion.setAttribute('aria-pressed', String(paused))
    localStorage.setItem('about-motion', paused ? 'paused' : 'playing')
  }

  motion.addEventListener('click', () => setMotion(!document.body.classList.contains('is-paused')))
  setMotion(localStorage.getItem('about-motion') === 'paused')

  /* Characters On Show */
  const out = ['stand', 'browse']

  function show() {
    stage.querySelectorAll('.holder .person, .under .person').forEach(node => {
      const here = out.includes(node.dataset.spot)
      node.style.transitionDelay = here ? '.5s' : '0s'
      node.style.opacity = here ? 1 : 0
    })
  }

  /* Wandering, each on its own timer */
  function wander(who) {
    if (!still.matches && !document.body.classList.contains('is-paused') && !document.hidden) {
      const places = ROAM[who].filter(name => name !== out[who])
      out[who] = places[Math.floor(Math.random() * places.length)]
      show()
    }
    setTimeout(wander, 4000 + Math.random() * 2500, who)
  }

  /* Resize */
  let size = ''
  const resized = () => {
    const wide = document.documentElement.clientWidth
    const next = `${wide} ${wide >= 700 ? innerHeight : ''}`
    if (next === size) return
    size = next
    layout()
  }

  addEventListener('resize', resized)
  new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ['data-theme'] })

  /* Skill Reveal */
  function rise(group) {
    const water = stage.querySelector('.life')
    if (!water || innerWidth < 1000 || still.matches || document.body.classList.contains('is-paused')) return

    const from = water.getBoundingClientRect()
    const wait = [...skills.querySelectorAll('.group')].indexOf(group) * 160
    group.querySelectorAll('.pill').forEach((pill, i) => {
      const to = pill.getBoundingClientRect()
      const middle = to.left + to.width / 2

      /* Nearest Water */
      const x = clamp(middle, from.left + from.width * .2, from.right - from.width * .2) - middle
      const y = from.top + from.height * .6 - to.top - to.height / 2

      pill.animate([
        { translate: `${x}px ${y}px`, scale: .25, opacity: 0 },
        { opacity: .9, offset: .2 },
        { translate: '0 0', scale: 1, opacity: 1 },
      ], { duration: 900, delay: wait + i * 45, easing: 'cubic-bezier(.3, .6, .25, 1)', fill: 'backwards' })
    })
    group.querySelector('h3').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: wait + 200, fill: 'backwards' })
  }

  /* Groups Appear On The Way Down */
  let risen = false

  function arrive() {
    const dived = !stop || scrollY > stop * .35
    skills.classList.toggle('is-dived', dived)
    if (!dived || risen) return
    risen = true
    skills.querySelectorAll('.group').forEach(rise)
  }

  addEventListener('scroll', arrive, { passive: true })

  document.fonts.ready.then(() => {
    resized()
    setTimeout(wander, 2500, 0)
    setTimeout(wander, 4000, 1)
  })
})()
