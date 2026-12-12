/* =========================
   Collection
   ========================= */

/* Seven plaques in one row, each with a recessed socket for its badge. Hovering lifts one and lets its colour rise. Choosing it lets the colour spread from the plaque into the project. */
;(function setupPlaques() {
  const list = document.getElementById('pieces')
  const nav = document.getElementById('piecesNav')
  const [previous, next] = nav.querySelectorAll('button')
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const fill = window.plaqueFill ?? 420

  /* A thin tilted orbit, two short dotted arcs and one small star, drawn like engraved metal. */
  const orbit = id =>
    '<svg class="piece-orbit" viewBox="-80 -80 160 160" aria-hidden="true">' +
    `<defs><linearGradient id="orbit-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="orbit-a"/><stop offset="1" class="orbit-b"/></linearGradient></defs>` +
    `<g transform="rotate(-35)" stroke="url(#orbit-${id})"><ellipse rx="60" ry="55" class="orbit-line"/>` +
    '<path class="orbit-dots" d="M-54.28 31.27A64 59 0 0 1 -62.60 -12.27M53.06 -32.99A64 59 0 0 1 63.03 -10.25"/>' +
    `<path class="orbit-star" fill="url(#orbit-${id})" transform="translate(28.17 -48.56) rotate(35)" d="M0-5.5 1.3-1.3 5.5 0 1.3 1.3 0 5.5-1.3 1.3-5.5 0-1.3-1.3Z"/></g></svg>`

  const surface = 'M0 5Q25 0 50 5T100 5T150 5T200 5'
  const waves =
    `<svg class="piece-wave piece-wave-back" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true"><path d="${surface}V10H0Z"/></svg>` +
    `<svg class="piece-wave" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true"><path d="${surface}V10H0Z"/><path class="wave-crest" d="${surface}"/></svg>`

  const glyph = {
    group: '<svg viewBox="0 0 24 12" aria-hidden="true"><circle cx="8" cy="6" r="4.5"/><circle cx="16" cy="6" r="4.5"/></svg>',
    solo: '<svg viewBox="0 0 24 12" aria-hidden="true"><circle cx="12" cy="6" r="4.5"/></svg>',
  }

  /* The colour spreads from where the plaque actually is, in both directions. */
  const spread = (options, element) => window.Fx.flood({ rect: element.getBoundingClientRect(), colour: options.colour, closing: window.Room.isOpen(), ...window.floodOptions })

  window.portfolioProjects.forEach(project => {
    const item = document.createElement('li')
    const button = document.createElement('button')
    const team = project.team === 'group' ? 'group' : 'solo'

    button.type = 'button'
    button.className = 'piece'
    button.dataset.id = project.id
    button.style.setProperty('--tone', window.Room.tones[project.id])
    if (project.featured) button.classList.add('is-star')

    button.innerHTML =
      '<span class="piece-shape">' +
      '<span class="piece-pigment"></span>' +
      `<span class="piece-liquid">${waves}</span>` +
      `<span class="piece-art">${project.featured ? orbit(project.id) : ''}<span class="piece-socket"><span class="piece-mount"></span></span></span>` +
      (project.featured ? '<span class="piece-flag">✦ Featured</span>' : '') +
      '<span class="piece-label">' +
      `<strong class="piece-title">${project.shortTitle || project.title}</strong>` +
      `<span class="piece-type">${project.type.replace(' Application', '')}</span>` +
      `<span class="piece-summary">${project.summary}</span>` +
      `<span class="piece-foot">${glyph[team]}${team === 'group' ? 'Group' : 'Solo'}</span>` +
      '</span></span>'

    button.querySelector('.piece-mount').append(window.createBadge(project, { size: 72, logoPath: 'assets/badges/' }), Object.assign(document.createElement('span'), { className: 'piece-shine' }))

    button.addEventListener('click', () => {
      const go = () => window.ProjectPage.open(project.id, button, spread)

      if (calm.matches) return go()

      button.classList.add('is-chosen')
      setTimeout(go, fill)
      setTimeout(() => button.classList.remove('is-chosen'), fill + 1600)
    })

    item.append(button)
    list.append(item)
  })


  /* =========================
     Filters
     ========================= */

  const track = document.getElementById('piecesFilter')
  const slider = track.querySelector('.filter-slider')
  const filters = track.querySelectorAll('button')

  /* The star slides to sit under the chosen filter. */
  function slide() {
    const chosen = track.querySelector('[aria-pressed="true"]')

    slider.style.width = `${chosen.offsetWidth}px`
    slider.style.translate = `${chosen.offsetLeft}px`
  }

  /* The plaques rise into place one after another. */
  function deal(wait = 0) {
    list.querySelectorAll('li:not([hidden])').forEach((item, index) => {
      item.animate(
        [{ opacity: 0, translate: '0 26px', scale: .94 }, { opacity: 1, translate: '0 0', scale: 1 }],
        { duration: 420, delay: wait + index * 60, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' }
      )
    })
  }

  /* Reached from the navbar, the plaques rise in as the section arrives. */
  document.getElementById('work').addEventListener('glide', event => deal(event.detail.duration * .6))

  function filter(group) {
    window.portfolioProjects.forEach((project, index) => {
      list.children[index].hidden = group !== 'all' && !project.groups.includes(group)
    })

    filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.group === group))
    list.scrollLeft = 0
    update()
    slide()

    if (calm.matches) return

    deal()
    slider.animate(
      [{ rotate: '0deg', scale: 1 }, { rotate: '90deg', scale: 1.5 }, { rotate: '180deg', scale: 1 }],
      { duration: 620, easing: 'ease-in-out', pseudoElement: '::after' }
    )
  }

  filters.forEach(button => button.addEventListener('click', () => filter(button.dataset.group)))

  /* Also places the star once the fonts have loaded. */
  new ResizeObserver(slide).observe(track)
  filters.forEach(button => new ResizeObserver(slide).observe(button))


  /* =========================
     Scrolling
     ========================= */

  /* Arrows appear only when the row is wider than the space it has. */
  function update() {
    const room = list.scrollWidth - list.clientWidth

    nav.hidden = room < 2
    previous.disabled = list.scrollLeft < 2
    next.disabled = list.scrollLeft > room - 2
  }

  function step(direction) {
    const width = list.querySelector('li:not([hidden])').offsetWidth

    list.scrollBy({ left: direction * width * 2, behavior: calm.matches ? 'auto' : 'smooth' })
  }

  previous.addEventListener('click', () => step(-1))
  next.addEventListener('click', () => step(1))
  list.addEventListener('scroll', update, { passive: true })
  new ResizeObserver(update).observe(list)
  update()

  window.ProjectPage.start({ fx: spread, dock: 'room' })
})()
