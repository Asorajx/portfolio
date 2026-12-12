/* =========================
   Lantern Travel Helpers
   ========================= */

/* Shared by the home page and the About page, which pass the lantern back and forth between them. */
window.LanternFlight = (function () {
  const blurId = 'motionBlurFx'

  /* The sideways blur used while things fly past. Pages that do not have it get it added. */
  function ensureBlurFilter() {
    if (document.getElementById(blurId)) return

    document.body.insertAdjacentHTML(
      'afterbegin',
      '<svg width="0" height="0" style="position: absolute" aria-hidden="true" focusable="false"><filter id="motionBlur" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur id="motionBlurFx" stdDeviation="0 0"/></filter><filter id="lanternBlur" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur id="lanternBlurFx" stdDeviation="0 0"/></filter></svg>',
    )
  }

  /* A copy of the lantern on the page itself, so no transform on the page can move it. */
  function makeFlyer(lantern) {
    const start = lantern.getBoundingClientRect()
    const flyer = lantern.cloneNode(true)

    ensureBlurFilter()
    flyer.removeAttribute('href')
    flyer.removeAttribute('id')
    flyer.classList.add('is-flying')
    flyer.style.cssText = `position: fixed; z-index: 200; margin: 0; left: ${start.left}px; top: ${start.top}px; width: ${start.width}px; height: ${start.height}px; filter: url(#lanternBlur);`
    document.body.append(flyer)
    lantern.style.visibility = 'hidden'

    return { flyer, start }
  }

  /* The faster the element moves sideways, the stronger the blur. */
  function trackBlur(element, duration) {
    const effect = document.getElementById(blurId)
    const lanternEffect = document.getElementById('lanternBlurFx')
    const end = performance.now() + duration
    let lastX = element.getBoundingClientRect().left

    function step() {
      if (performance.now() > end) {
        effect?.setAttribute('stdDeviation', '0 0')
        lanternEffect?.setAttribute('stdDeviation', '0 0')
        return
      }

      const x = element.getBoundingClientRect().left

      effect?.setAttribute('stdDeviation', `${Math.min(Math.abs(lastX - x) * .5, 44)} 0`)
      /* The lantern itself only softens a little, so it stays solid in front of the page. */
      lanternEffect?.setAttribute('stdDeviation', `${Math.min(Math.abs(lastX - x) * .08, 6)} 0`)
      lastX = x
      requestAnimationFrame(step)
    }

    requestAnimationFrame(step)
  }

  const embers = []
  let nextEmber = 0

  /* A fixed set of embers is made once, then reused. They sit on the page, so the lantern leaves them behind. */
  function fillEmbers() {
    while (embers.length < 80) {
      const ember = document.createElement('span')
      const size = 5 + Math.random() * 8

      ember.className = 'lantern-ember'
      ember.style.width = ember.style.height = `${size}px`
      document.body.append(ember)
      embers.push(ember)
    }
  }

  function releaseEmber(x, y) {
    const ember = embers[nextEmber]
    const endX = x + (Math.random() - .5) * 56
    const endY = y - (16 + Math.random() * 56)

    nextEmber = (nextEmber + 1) % embers.length
    ember.animate([
      { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(1)`, opacity: 1 },
      { transform: `translate(${endX}px, ${endY}px) translate(-50%, -50%) scale(.25)`, opacity: 0 },
    ], { duration: 700 + Math.random() * 900, easing: 'cubic-bezier(.2, .6, .3, 1)' })
  }

  /* Embers escape from the opening under the flyer at uneven moments, float up and drift a little, then fade. */
  function trail(flyer, duration) {
    const opening = flyer.querySelector('.lantern-opening')
    const begin = performance.now()
    let last = null
    let wait = 0

    fillEmbers()

    function step(now) {
      if (now - begin > duration || !flyer.isConnected) return

      const box = opening.getBoundingClientRect()
      const x = box.left + box.width / 2
      const y = box.top + box.height / 2

      /* Timed rather than counted per frame, so fast screens do not shed more. */
      if (last) {
        wait -= now - last.time

        for (let i = 0; wait <= 0 && i < 3; i++) {
          const along = Math.random()

          releaseEmber(last.x + (x - last.x) * along + (Math.random() - .5) * box.width * .8, last.y + (y - last.y) * along)
          wait += 6 + Math.random() * 16
        }
      }

      last = { x, y, time: now }
      requestAnimationFrame(step)
    }

    requestAnimationFrame(step)
  }

  /* The leaving flight, drawn as one smooth path with no stops, like half of an infinity sign. From where it hangs, the lantern swings down and back across the screen, round the far side in a single wide loop, then straight out over where it started. direction is 1 for the home page (loop to the left, leave to the right) and -1 for the mirror. */
  function flyLoop(flyer, start, direction, duration, lineY) {
    const W = window.innerWidth
    const H = window.innerHeight
    const d = direction
    const toX = u => (d > 0 ? u : W - u)
    const startU = d > 0 ? start.left + start.width / 2 : W - (start.left + start.width / 2)
    const startY = start.top + start.height / 2
    const radius = Math.min(150, H * .18)
    const centreU = W * .05 + radius
    const bottom = [centreU, lineY + radius]
    const top = [centreU, lineY - radius]
    const exit = [W + 240, lineY + 10]
    const points = []

    /* A dense list of points in "u" space, where u runs from the starting side towards the far side. */
    const addCurve = (p0, p1, p2, p3) => {
      for (let i = 1; i <= 80; i++) {
        const t = i / 80
        const m = 1 - t

        points.push([
          m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0],
          m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1],
        ])
      }
    }

    points.push([startU, startY])
    /* Down and back across the screen, arriving level at the bottom of the loop. */
    addCurve([startU, startY], [startU - (startU - centreU) * .2, startY + (bottom[1] - startY) * .85], [centreU + (startU - centreU) * .4, bottom[1]], bottom)
    /* The loop itself: round the far side, from the bottom up to the top. */
    for (let angle = 90; angle <= 270; angle += 3) {
      const rad = angle * Math.PI / 180

      points.push([centreU + radius * Math.cos(rad), lineY + radius * Math.sin(rad)])
    }
    /* Straight out, passing over where it started. */
    addCurve(top, [centreU + (W - centreU) * .4, top[1]], [W * .66, top[1] + (exit[1] - top[1]) * .5], exit)

    /* Distance along the path at every point. */
    const lengths = [0]

    for (let i = 1; i < points.length; i++) {
      lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]))
    }

    const total = lengths[lengths.length - 1]
    const begin = performance.now()
    let lean = 0

    function step(now) {
      const t = Math.min((now - begin) / duration, 1)
      /* One gentle acceleration from start to finish, so the lantern never stops. */
      const distance = Math.pow(t, 1.45) * total
      let low = 0
      let high = lengths.length - 1

      while (high - low > 1) {
        const mid = (low + high) >> 1

        if (lengths[mid] > distance) high = mid
        else low = mid
      }

      const here = points[low]
      const ahead = points[Math.min(low + 3, points.length - 1)]
      const heading = ahead[0] - here[0]
      const speed = Math.hypot(heading, ahead[1] - here[1]) || 1

      /* It leans into the direction it is travelling, smoothly. */
      lean += ((heading / speed) * d * 14 - lean) * .12

      flyer.style.transform = `translate(${toX(here[0]) - (start.left + start.width / 2)}px, ${here[1] - startY}px) rotate(${lean}deg) scale(${1 + Math.pow(t, 1.2) * 1.4})`

      if (t < 1) requestAnimationFrame(step)
    }

    requestAnimationFrame(step)
  }

  /* The screen follows the lantern: once it rushes off, the page streams the opposite way and fades. */
  function streamContent(elements, direction, duration, startAt = .5) {
    const delay = duration * startAt

    elements.forEach(element => {
      setTimeout(() => { element.style.filter = 'url(#motionBlur)' }, delay)
      element.animate([
        { transform: 'translateX(0)', opacity: 1 },
        { transform: `translateX(${-direction * 130}vw)`, opacity: 0 },
      ], { duration: duration * (1 - startAt), delay, easing: 'cubic-bezier(.6, 0, .9, .55)', fill: 'forwards' })
    })
  }

  /* Back can bring a page up exactly as the flight left it, faded out, so it is loaded afresh. */
  window.addEventListener('pageshow', event => {
    if (event.persisted && document.querySelector('body > .is-flying')) window.location.reload()
  })

  return { ensureBlurFilter, makeFlyer, trackBlur, trail, flyLoop, streamContent }
})()


/* =========================
   About Page Lantern
   ========================= */

/* The lantern arrives from the left as the words fly in, then rests in the sky above the page as "Back". Clicking it sends it round in one loop and off to the left, and it comes home from the left too. */
;(function setupAboutLantern() {
  const row = document.querySelector('.about-lantern-spot')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const arriveTime = 1100
  const flightTime = 1150
  let arrival = null
  let flying = false

  if (!row || !window.LanternFlight) return

  try {
    arrival = sessionStorage.getItem('lantern-arrive')
    if (arrival === 'about') sessionStorage.removeItem('lantern-arrive')
  } catch {}

  const lantern = document.createElement('a')

  lantern.className = 'hero-lantern about-lantern'
  lantern.href = './index.html'
  lantern.setAttribute('aria-label', 'Back to home')
  lantern.dataset.words = 'Home'
  window.drawLantern(lantern)
  row.append(lantern)

  /* Arriving from Home: the lantern comes in from the left while the words fly in, and settles quickly into its place. */
  if (arrival === 'about' && !reducedMotion.matches) {
    lantern.style.visibility = 'hidden'

    requestAnimationFrame(() => requestAnimationFrame(() => {
      const { flyer, start } = window.LanternFlight.makeFlyer(lantern)
      const fromX = -(start.left + start.width + 160)
      const fromY = window.innerHeight * .3 - start.top

      flyer.animate([
        { transform: `translate(${fromX}px, ${fromY}px) rotate(8deg) scale(2.2)`, offset: 0 },
        { transform: `translate(${fromX * .35}px, ${fromY * .5}px) rotate(5deg) scale(1.7)`, offset: .45 },
        { transform: `translate(${fromX * .08}px, ${fromY * .1}px) rotate(-2deg) scale(1.15)`, offset: .8 },
        { transform: 'translate(0, 0) rotate(0deg) scale(1)', offset: 1 },
      ], { duration: arriveTime, easing: 'cubic-bezier(.2, .7, .25, 1)', fill: 'forwards' })

      window.LanternFlight.trackBlur(flyer, arriveTime)
      window.LanternFlight.trail(flyer, arriveTime * .7)

      setTimeout(() => {
        flyer.remove()
        lantern.style.visibility = ''
      }, arriveTime)
    }))
  }

  /* Back: the lantern flies off to the left and the page streams away behind it. */
  function leave(event, href) {
    const box = lantern.getBoundingClientRect()

    if (
      box.bottom < 0 || box.top > window.innerHeight ||
      flying ||
      reducedMotion.matches ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) return

    event.preventDefault()
    flying = true
    document.documentElement.style.overflowX = 'hidden'
    /* Clipping the body too stops the departing sheet from widening the page. */
    document.body.style.overflowX = 'clip'

    const { flyer, start } = window.LanternFlight.makeFlyer(lantern)
    /* Only the page content streams away. */
    const sheet = document.getElementById('stage')

    /* Whatever sits below the screen is cut off first, so there is far less to blur and move. */
    if (sheet) {
      const box = sheet.getBoundingClientRect()

      sheet.style.height = `${Math.max(0, Math.min(box.height, window.innerHeight - box.top))}px`
      sheet.style.overflow = 'hidden'
    }

    /* The mirror of leaving home: one wide loop, then straight out to the left while the page streams away to the right. */
    const line = document.querySelector('.intro h1')?.getBoundingClientRect()

    window.LanternFlight.flyLoop(flyer, start, -1, flightTime, line ? line.top + line.height / 2 : window.innerHeight * .3)
    if (sheet) window.LanternFlight.streamContent([sheet], -1, flightTime, .5)

    window.LanternFlight.trackBlur(flyer, flightTime)
    window.LanternFlight.trail(flyer, flightTime)

    setTimeout(() => {
      try { sessionStorage.setItem('lantern-arrive', 'home') } catch {}
      window.location.href = href
    }, flightTime)
  }

  lantern.addEventListener('click', event => leave(event, lantern.href))

  document.querySelectorAll('.nav-links a[href*="index.html#"]').forEach(link => {
    link.addEventListener('click', event => leave(event, link.href))
  })
})()


/* =========================
   Resting Animations
   ========================= */

/* The sky and lantern hold still while they are scrolled out of view. Hidden tabs are already paused by the browser. */
;(function setupLanternRest() {
  if (!('IntersectionObserver' in window)) return

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.target.classList.toggle('is-offscreen', !entry.isIntersecting))
  })

  document.querySelectorAll('.hero-sky, .hero-lantern').forEach(element => observer.observe(element))
})()
