/* =========================
   Counter Badges and Mirror
   ========================= */

/* The worktop, its reflection layers and the furniture share one perspective. */
;(function setupDesk() {
  const hero = document.getElementById('home')
  const desk = hero?.querySelector('.desk')
  const plane = desk?.querySelector('.desk-plane')
  const render = desk?.querySelector('.counter-render')
  const mirrorPanel = desk?.querySelector('.counter-mirror')
  const rendered = window.matchMedia('(min-width: 841px)')
  const items = desk?.querySelector('.desk-items')
  const surface = desk?.querySelector('.desk-surface')
  const resin = desk?.querySelector('.resin')
  const preview = desk?.querySelector('.counter-preview')
  const previewMedia = preview?.querySelector('.preview-media')
  const hintIdle = desk?.querySelector('.hint-idle')
  const hintActive = desk?.querySelector('.hint-active')
  const featuredProjects = window.ProjectManager?.getFeatured() || []
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  const turns = [-10, 8, -4, 12, 6, -7, 9]
  const videoStills = ['tenax', 'writepretty', 'loop', 'starjot', 'aekumi']
  const spots = []
  let lastPointer = window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse'
  let active = -1

  if (!hero || !desk || !plane || !items || !featuredProjects.length) return

  /* The seam is sampled from the actual alpha mask, including the gold inlay. */
  const shore = [0.6415, 0.6075, 0.5605, 0.5105, 0.4565, 0.41, 0.3855, 0.3775, 0.386, 0.409, 0.4385, 0.4815, 0.523, 0.545, 0.5505, 0.5455, 0.529, 0.502, 0.482, 0.474, 0.4735, 0.4795, 0.4865, 0.4925, 0.496]

  function onResin(x, y) {
    const v = Math.min(1, Math.max(0, y / plane.offsetHeight)) * (shore.length - 1)
    const index = Math.min(shore.length - 2, Math.floor(v))
    const edge = shore[index] + (shore[index + 1] - shore[index]) * (v - index)

    return x / plane.offsetWidth > edge
  }

  /* How far down the hero text and lantern reach, measured from the top of the hero. */
  function contentBottom() {
    const top = hero.getBoundingClientRect().top

    return Math.max(...['.hero-tagline', '.hero-brief', '.hero-lantern'].map(selector => {
      const element = hero.querySelector(selector)

      return element?.offsetParent ? element.getBoundingClientRect().bottom - top : 0
    }))
  }

  /* The original textures keep the same mapping for both materials, the mask and the inlay. */
  function place() {
    /* Fit the counter into the space left under the hero text and lantern. */
    if (render && mirrorPanel) {
      if (rendered.matches) {
        if (mirrorPanel.parentElement !== render) render.append(mirrorPanel)
        plane.style.height = ''
        hero.style.removeProperty('--hero-drop')

        const room = hero.offsetHeight - contentBottom() - 16
        const zoom = parseFloat(getComputedStyle(desk).getPropertyValue('--zoom'))
        const widthScale = window.innerWidth * .97 / 1508
        const scale = Math.max(.3, Math.min(widthScale, room / (561 * zoom)))
        const free = room - 561 * scale * zoom

        /* Spare height moves the text down a little, so the gap above the counter stays even. */
        if (free > 40) hero.style.setProperty('--hero-drop', `${Math.min(60, (free - 40) * .4).toFixed(0)}px`)

        const shown = scale * zoom
        desk.style.setProperty('--render-scale', scale.toFixed(5))
        render.classList.toggle('is-compact', shown < .7)
        render.classList.toggle('is-tiny', shown < .45)
      } else {
        if (mirrorPanel.parentElement !== plane) plane.insertBefore(mirrorPanel, items)

        /* The worktop takes the height left under the lantern, a little at a time. */
        const top = hero.getBoundingClientRect().top
        const limit = Math.min(window.innerWidth * .95, 460)
        let height = limit

        hero.style.removeProperty('--hero-drop')

        for (let pass = 0; pass < 5; pass++) {
          plane.style.height = `${height.toFixed(0)}px`

          const gap = mirrorPanel.getBoundingClientRect().top - top - contentBottom() - 14

          if (Math.abs(gap) < 3 || (gap > 0 && height >= limit)) break
          height = Math.min(limit, Math.max(150, height + gap / .65))
        }

        /* On tall screens the worktop cannot grow any more, so the text moves down a little to share the spare height. */
        const spare = mirrorPanel.getBoundingClientRect().top - top - contentBottom() - 14

        if (height >= limit && spare > 40) hero.style.setProperty('--hero-drop', `${Math.min(120, spare * .35).toFixed(0)}px`)
      }
    }

    const wide = plane.offsetWidth
    const tall = plane.offsetHeight
    const style = getComputedStyle(desk)
    const rail = parseFloat(style.getPropertyValue('--rail'))
    const rear = parseFloat(style.getPropertyValue('--rear-depth'))
      + parseFloat(style.getPropertyValue('--mirror-foot-depth')) + 4
    const preferred = parseFloat(style.getPropertyValue('--badge-target'))
    const count = spots.length
    const cols = count <= 4 ? count : Math.ceil(count / 2)
    const rows = Math.ceil(count / cols)
    const span = wide - 2 * rail - 28
    const depth = tall - rear - 22
    const size = Math.min(preferred, span / cols * .78, depth / rows * .78)
    const cell = span / cols
    const rowHeight = depth / rows

    desk.style.setProperty('--badge-size', `${size.toFixed(1)}px`)
    surface.style.setProperty('--tex-w', `${wide}px`)
    surface.style.setProperty('--tex-h', `${tall}px`)
    surface.style.setProperty('--tex-x', '0px')

    spots.forEach((spot, index) => {
      const row = Math.floor(index / cols)
      const col = index % cols
      const inRow = Math.min(cols, count - row * cols)
      const x = rail + 14 + (span - inRow * cell) / 2 + cell * (col + .5) - size / 2
      const y = rear + 10 + rowHeight * (row + .5) - size / 2 + (col % 2 ? 4 : -4)

      for (const element of [spot.element, ...spot.mirrors]) {
        element.style.setProperty('--x', `${x.toFixed(1)}px`)
        element.style.setProperty('--y', `${y.toFixed(1)}px`)
      }

      spot.element.classList.toggle('on-resin', onResin(x + size / 2, y + size / 2))
    })
  }

  /* A reflection shows the underside and the lower ceramic wall, not the printed logo. */
  function createMirror(badge, turn) {
    const mirror = document.createElement('span')
    const celadon = badge.classList.contains('badge-celadon')

    mirror.className = 'mirror'
    mirror.style.setProperty('--r', turn)
    mirror.style.setProperty('--under-base', celadon ? '#a38c70' : '#4d9b75')
    mirror.style.setProperty('--under-side', celadon ? '#9bbdad' : '#367356')
    return mirror
  }

  function setHint() {
    const touch = lastPointer === 'touch'

    hintIdle.textContent = touch ? 'Tap any badge' : 'Hover any badge'
    hintActive.textContent = touch ? 'Tap again to view →' : 'Click to view →'
  }

  /* The project image is loaded only when its badge is first explored. */
  function showPreview(project) {
    preview.querySelector('.preview-type').textContent = `${project.type} · ${project.team === 'group' ? 'Group' : 'Solo'}`
    preview.querySelector('.preview-title').textContent = project.title
    preview.querySelector('.preview-text').textContent = project.summary

    const source = project.demoImages?.[0] || (videoStills.includes(project.id) ? `assets/previews/${project.id}.jpg` : '')
    previewMedia.hidden = !source
    if (!source) return

    if (previewMedia.dataset.source !== source || !previewMedia.firstElementChild) {
      const image = document.createElement('img')

      image.alt = ''
      image.src = source
      image.addEventListener('error', () => {
        if (previewMedia.firstElementChild === image) previewMedia.hidden = true
      })
      previewMedia.dataset.source = source
      previewMedia.replaceChildren(image)
    }
  }

  function mark() {
    desk.classList.toggle('is-focused', active >= 0)
    preview.classList.toggle('is-visible', active >= 0)
    spots.forEach((spot, index) => {
      spot.element.classList.toggle('is-active', index === active)
      spot.badge.classList.toggle('is-active', index === active)
      spot.mirrors.forEach(mirror => mirror.classList.toggle('is-active', index === active))
    })
    setHint()
  }

  /* Only the resin ripples. The furniture and lacquer remain still. */
  function ripple(spot) {
    const half = spot.element.offsetWidth / 2
    const x = spot.element.offsetLeft + half
    const y = spot.element.offsetTop + half

    if (calm.matches || !onResin(x, y)) return

    const ring = document.createElement('span')

    ring.className = 'ripple'
    ring.style.left = `${x}px`
    ring.style.top = `${y}px`
    resin.append(ring)
    resin.classList.add('is-stirred')
    ring.animate(
      [{ transform: 'scale(.5)', opacity: .8 }, { opacity: .55, offset: .4 }, { transform: 'scale(2.8)', opacity: 0 }],
      { duration: 1400, easing: 'cubic-bezier(.2, .6, .3, 1)' }
    ).onfinish = () => {
      ring.remove()
      if (!resin.querySelector('.ripple')) resin.classList.remove('is-stirred')
    }
  }

  function activate(index) {
    if (active === index) return
    active = index
    showPreview(spots[index].project)
    mark()
    ripple(spots[index])
  }

  function deactivate() {
    active = -1
    mark()
  }

  featuredProjects.forEach((project, index) => {
    const element = document.createElement('div')
    const badge = createBadge(project, { size: 68, interactive: true, logoPath: 'assets/badges/', followPointer: false })
    const turn = `${turns[index % turns.length]}deg`
    const mirrors = [createMirror(badge, turn), createMirror(badge, turn)]

    element.className = 'spot'
    element.style.setProperty('--r', turn)
    badge.classList.add('desk-badge')
    badge.style.setProperty('--s', 'var(--badge-size)')
    badge.setAttribute('aria-label', `${project.title}, open project`)
    badge.setAttribute('aria-description', project.summary)

    badge.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') activate(index)
    })
    badge.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch' && !badge.matches(':focus-visible')) deactivate()
    })
    badge.addEventListener('focus', () => {
      if (badge.matches(':focus-visible')) activate(index)
    })
    badge.addEventListener('blur', deactivate)
    badge.addEventListener('click', () => {
      /* First tap previews, second tap opens the project. */
      if (lastPointer === 'touch' && active !== index) {
        activate(index)
        return
      }

      window.DrawerCabinet?.open(project.id, badge)
      deactivate()
    })

    element.append(badge)
    items.append(element)
    resin.querySelector('.mirrors').append(mirrors[0])
    surface.querySelector('.lacquer .mirrors').append(mirrors[1])
    spots.push({ element, badge, mirrors, project })
  })

  const sky = hero.querySelector('.hero-sky').cloneNode(true)
  surface.querySelector('.sky-mirror').append(sky)

  /* The reflection is static between scroll/hover events, not a second animated sky. */
  sky.classList.add('is-offscreen')

  document.addEventListener('pointerdown', event => {
    lastPointer = event.pointerType
    setHint()
    if (!event.target.closest('.desk-badge')) deactivate()
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') deactivate()
  })

  window.addEventListener('resize', place)
  window.addEventListener('load', place)
  document.fonts?.ready.then(place)

  /* The text and lantern settle after the fonts arrive, so fit again whenever they change size. */
  if (window.ResizeObserver) {
    let queued = 0

    const queue = () => {
      cancelAnimationFrame(queued)
      queued = requestAnimationFrame(place)
    }

    new ResizeObserver(queue).observe(hero.querySelector('.hero-grid') || hero)

    /* The intro animation moves the text, so fit again when it ends. */
    hero.addEventListener('animationend', queue)
  }

  place()
  setHint()
})()


/* =========================
   Sky Lantern Flight
   ========================= */

/* The lantern is the thing that travels between pages. Clicking it, or About in the navbar, sends the lantern round in one wide loop and out to the right, while the page streams away to the left behind it. It reappears from the right on the About page, as the words fly in, and settles at the top left. Coming back, it arrives from the left. */
;(function setupLanternFlight() {
  const lantern = document.querySelector('.hero-lantern')
  const hero = document.getElementById('home')
  const aboutNavLink = document.querySelector('.nav-links a[href$="about.html"]')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const flightTime = 1150
  const arriveTime = 1100
  let flying = false

  if (!lantern || !hero || !window.LanternFlight) return

  function startFlight(href) {
    const { flyer, start } = window.LanternFlight.makeFlyer(lantern)
    const streamAway = [...hero.querySelectorAll('.hero-desk > .container, .desk')]
    const clouds = [...hero.querySelectorAll('.sky-cloud')]

    flying = true

    const tagline = hero.querySelector('.hero-tagline').getBoundingClientRect()

    /* The lantern swings down and round in one wide loop, then heads straight out to the right. */
    window.LanternFlight.flyLoop(flyer, start, 1, flightTime, tagline.top + tagline.height / 2)

    /* The screen follows it: the words, desk and clouds stream away to the left. */
    window.LanternFlight.streamContent(streamAway, 1, flightTime, .5)

    clouds.forEach((cloud, index) => {
      cloud.animate([
        { translate: '0 0' },
        { translate: `${-140 - index * 15}vw 0` },
      ], { duration: flightTime * .5, delay: flightTime * .5, easing: 'cubic-bezier(.6, 0, .9, .55)', fill: 'forwards' })
    })

    window.LanternFlight.trackBlur(flyer, flightTime)
    window.LanternFlight.trail(flyer, flightTime)

    setTimeout(() => {
      try { sessionStorage.setItem('lantern-arrive', 'about') } catch {}
      window.location.href = href
    }, flightTime)
  }

  /* Plain clicks fly. Anything that opens a new tab or window just follows the link. */
  function takeFlight(event, href) {
    const box = lantern.getBoundingClientRect()
    const onScreen = box.bottom > 0 && box.top < window.innerHeight

    if (
      flying ||
      reducedMotion.matches ||
      !onScreen ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) return

    event.preventDefault()
    startFlight(href)
  }

  lantern.addEventListener('click', event => takeFlight(event, lantern.href))
  /* Further down the page, About returns to the lantern first so the flight can be seen. */
  aboutNavLink?.addEventListener('click', event => {
    if (lantern.getBoundingClientRect().bottom > 0 || !window.NavGlide) return takeFlight(event, aboutNavLink.href)
    if (flying || reducedMotion.matches || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    window.NavGlide.to(0).then(() => {
      if (!flying) startFlight(aboutNavLink.href)
    })
  })

  /* Coming back from About: the lantern flies in from the left and settles into its place as the page slides in behind it. */
  let arrival = null

  try {
    arrival = sessionStorage.getItem('lantern-arrive')
    if (arrival === 'home') sessionStorage.removeItem('lantern-arrive')
  } catch {}

  const landing = ['#work', '#contact'].includes(location.hash) && document.querySelector(location.hash)

  /* Arriving straight at a section, only that section slides in. */
  if (arrival === 'home' && landing && !reducedMotion.matches) {
    landing.animate(
      [{ transform: 'translateX(40vw)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }],
      { duration: arriveTime * .85, easing: 'cubic-bezier(.1, .7, .3, 1)', fill: 'backwards' }
    )
  } else if (arrival === 'home' && !reducedMotion.matches) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const { flyer, start } = window.LanternFlight.makeFlyer(lantern)
      /* The lantern comes home from the right, the way it left About. */
      const fromX = window.innerWidth - start.left + 160

      flyer.animate([
        { transform: `translate(${fromX}px, 36px) rotate(-8deg) scale(1.6)`, offset: 0 },
        { transform: `translate(${fromX * .35}px, -14px) rotate(-5deg) scale(1.35)`, offset: .45 },
        { transform: `translate(${fromX * .08}px, 6px) rotate(2deg) scale(1.08)`, offset: .8 },
        { transform: 'translate(0, 0) rotate(0deg) scale(1)', offset: 1 },
      ], { duration: arriveTime, easing: 'cubic-bezier(.2, .7, .25, 1)', fill: 'forwards' })

      hero.querySelectorAll('.hero-desk > .container, .desk').forEach(element => {
        element.style.filter = 'url(#motionBlur)'
        element.animate([
          { transform: 'translateX(40vw)', opacity: 0 },
          { transform: 'translateX(0)', opacity: 1 },
        ], { duration: arriveTime * .85, delay: 150, easing: 'cubic-bezier(.1, .7, .3, 1)', fill: 'backwards' })
      })

      window.LanternFlight.trackBlur(flyer, arriveTime)
      window.LanternFlight.trail(flyer, arriveTime * .7)

      setTimeout(() => {
        flyer.remove()
        lantern.style.visibility = ''
        hero.querySelectorAll('.hero-desk > .container, .desk').forEach(element => { element.style.filter = '' })
      }, arriveTime)
    }))
  }
})()

