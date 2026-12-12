/* =========================
   Project View
   ========================= */

/* A full-screen project view on top of the collection. The collection, the dock and the address bar use it through window.Room. */
window.Room = (function setupView() {
  const projects = window.portfolioProjects
  const byId = Object.fromEntries(projects.map(project => [project.id, project]))
  const tones = window.projectTones
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const root = document.documentElement

  let view
  let scroller
  let stage
  let close
  let player = null
  let current = null
  let opening = false
  let origin = null
  let makeFx = null
  let returnFocus = null
  let pushed = false
  let cleanups = []
  let wanted = null
  let swaps = 0

  const icons = {
    play: '<svg viewBox="0 0 16 16" class="is-solid"><path d="M4.5 2.5v11l9-5.5z"/></svg>',
    pause: '<svg viewBox="0 0 16 16" class="is-solid"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z"/></svg>',
    full: '<svg viewBox="0 0 16 16"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/></svg>',
    back: '<svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5"/></svg>',
    next: '<svg viewBox="0 0 16 16"><path d="m6 3 5 5-5 5"/></svg>',
    sound: '<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z"/><path d="M11.5 5.5a3.5 3.5 0 0 1 0 5"/></svg>',
    mute: '<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z"/><path d="m11.5 6 3 4M14.5 6l-3 4"/></svg>',
  }


  /* =========================
     Helpers
     ========================= */

  function el(tag, className, text) {
    const node = document.createElement(tag)

    if (className) node.className = className
    if (text) node.textContent = text
    return node
  }

  function iconButton(name, label) {
    const button = el('button', 'view-ctl')

    button.type = 'button'
    button.innerHTML = icons[name]
    button.setAttribute('aria-label', label)
    return button
  }

  function stopVideo() {
    if (!player) return

    const video = player.querySelector('video')

    if (video) {
      video.pause()
      video.removeAttribute('src')
      video.load()
    }

    player = null
  }

  /* Versions run from oldest to latest. The latest uses the project's own media. Each note says what changed from the version before. */
  function versionsOf(project) {
    const list = project.versions?.length > 1
      ? project.versions
      : project.oldImage || project.oldDemo
        ? [{ image: project.oldImage, video: project.oldDemo }, { note: project.thenNowNote, date: project.updated }]
        : [{}]

    return list.map((version, index) => ({ ...version, label: version.label || `V${index + 1}` }))
  }

  /* A recording is shown as one still frame, so every version can be compared as an image. */
  function stillFrame(source, image) {
    const video = el('video')

    video.muted = true
    video.preload = 'auto'
    video.src = source
    video.addEventListener('loadeddata', () => { video.currentTime = Math.min(1.2, video.duration / 4) }, { once: true })
    video.addEventListener('seeked', () => {
      const canvas = el('canvas')

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      canvas.getContext('2d').drawImage(video, 0, 0)
      image.src = canvas.toDataURL('image/jpeg', .9)
      video.removeAttribute('src')
      video.load()
    }, { once: true })
  }


  /* =========================
     Dock Hints
     ========================= */

  /* Shows an arrow on each side that still has projects out of view. The dock fades those badges away. */
  function markMore(header) {
    const stage = header.querySelector('.stage')

    if (!stage) return

    const [before, after] = [['left', '‹'], ['right', '›']].map(([side, mark]) => {
      const arrow = el('span', `view-more view-more-${side}`, mark)

      arrow.setAttribute('aria-hidden', 'true')
      header.append(arrow)
      return arrow
    })

    function update() {
      const badges = stage.querySelectorAll('.badge')
      const hidden = badge => badge && badge.style.opacity !== '' && Number(badge.style.opacity) < .5

      before.classList.toggle('is-shown', hidden(badges[0]))
      after.classList.toggle('is-shown', hidden(badges[badges.length - 1]))
    }

    new MutationObserver(update).observe(stage, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] })
    update()
  }


  /* =========================
     Information
     ========================= */

  const keyTech = {
    mosaic: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL', 'liboqs', 'scikit-learn'],
    honeypot: ['Cowrie', 'Hydra', 'Kali Linux', 'Ubuntu 22.04', 'Oracle VirtualBox'],
    writepretty: ['JavaScript', 'HTML', 'CSS'],
    loop: ['Python', 'FastAPI', 'JavaScript', 'HTML', 'CSS'],
    starjot: ['React', 'TypeScript', 'Vite', 'Vitest'],
    exceldex: ['React', 'TypeScript', 'Vite', 'axe-core', 'Vitest'],
    tenax: ['Tauri', 'Rust', 'React', 'TypeScript'],
    aekumi: ['Electron', 'React', 'TypeScript', 'React Flow', 'SQLite'],
  }

  /* Overview, Story and Contribution show only when the project has them. What changed joins while comparing. */
  function makeInfo(project, versions, ctx) {
    const info = el('div', 'view-info')
    const sections = [
      ['overview', 'Overview', project.description],
      ['story', 'Story', project.story],
      ['contribution', 'Contribution', project.contribution],
    ].filter(item => item[2])
    const notes = versions.map((version, i) => i > 0 && version.note ? { text: version.note } : null)
    const hasNotes = notes.some(Boolean)
    const panels = el('div', 'view-panels')
    const tabs = el('div', 'view-tabs')
    const buttons = new Map()
    let active = 'overview'
    let chosen = 'overview'

    const eyebrow = el('p', 'view-eyebrow')
    const longest = project.title.length
    const title = el('h2', 'view-title', project.title)

    if (project.focus) eyebrow.append(el('span', 'view-focus', project.focus))
    info.append(eyebrow)

    title.style.setProperty('--chars', longest)
    info.append(title)

    function panel(key, text) {
      const node = el('div', 'view-panel')

      node.dataset.key = key
      node.append(el('p', 'view-text', text))
      panels.append(node)
      return node
    }

    sections.forEach(([key, , text]) => panel(key, text))

    /* One panel for each pair of versions, so the space is always the tallest one. */
    const pairKey = pair => `changed-${pair}`

    for (let pair = 0; pair < versions.length - 1; pair++) {
      const note = notes[versions.length - 1 - pair]

      if (note) panel(pairKey(pair), note.text)
    }

    /* The old section slides out as the new one slides in. A repeated switch just restarts from the current state. */
    const leaving = new Map()

    function show(key) {
      const pressed = name => name === key || (name === 'changed' && key.startsWith('changed'))

      active = key
      panels.querySelectorAll('.view-panel').forEach(node => {
        const on = node.dataset.key === key

        if (on) {
          clearTimeout(leaving.get(node))
          node.classList.remove('is-leaving')
        } else if (node.classList.contains('is-active')) {
          node.classList.add('is-leaving')
          leaving.set(node, setTimeout(() => node.classList.remove('is-leaving'), 140))
        }

        node.classList.toggle('is-active', on)
      })

      buttons.forEach((button, name) => button.setAttribute('aria-pressed', String(pressed(name))))
      moveLine()
    }

    /* The underline sits under whichever tab is pressed. */
    const line = el('span', 'view-tab-line')

    function moveLine() {
      const button = [...buttons.values()].find(item => item.getAttribute('aria-pressed') === 'true')

      if (!button || !button.offsetWidth) return
      line.style.width = `${button.offsetWidth}px`
      line.style.translate = `${button.offsetLeft}px 0`
      requestAnimationFrame(() => line.classList.add('is-ready'))
    }

    function choose(key) {
      chosen = key
      show(key)
    }

    sections.forEach(([key, label]) => {
      const button = el('button', 'view-tab', label)

      button.type = 'button'
      button.addEventListener('click', () => choose(key))
      buttons.set(key, button)
      tabs.append(button)
    })

    const changed = el('button', 'view-tab view-tab-changed', 'What changed')

    changed.type = 'button'
    changed.disabled = true
    changed.tabIndex = -1
    buttons.set('changed', changed)

    if (hasNotes) tabs.append(changed)

    tabs.append(line)
    new ResizeObserver(moveLine).observe(tabs)
    info.append(tabs)

    /* The comparison tells this panel which pair is on screen, or null for none. */
    ctx.pair = pair => {
      const key = pairKey(pair ?? 0)
      const ready = pair !== null && panels.querySelector(`[data-key="${key}"]`)

      changed.classList.toggle('is-shown', !!ready)
      changed.disabled = !ready
      changed.tabIndex = ready ? 0 : -1
      show(ready ? key : chosen)
    }

    info.append(panels)

    /* The technologies that matter most to each project show first, on one row on desktop. The rest open in a small list. */
    const all = [...new Set(Object.values(project.tech || {}).flat())]
    const chosenTech = (keyTech[project.id] || []).filter(name => all.includes(name))
    const stack = chosenTech.length ? chosenTech : all.slice(0, 6)

    if (all.length) {
      const wrap = el('div', 'view-stack-wrap')
      const chips = el('ul', 'view-stack')
      const items = stack.map(name => el('li', '', name))
      const more = el('button', 'view-stack-more')
      const list = el('ul', 'view-stack view-popover')
      const item = el('li', 'view-stack-item')
      const setOpen = open => {
        list.classList.toggle('is-open', open)
        more.setAttribute('aria-expanded', String(open))
      }

      more.type = 'button'
      more.setAttribute('aria-expanded', 'false')
      list.id = `stack-${project.id}`
      more.setAttribute('aria-controls', list.id)
      all.forEach(name => list.append(el('li', '', name)))
      item.append(more)
      chips.append(...items, item)
      wrap.append(el('p', 'view-stack-label', 'Tech stack'), chips, list)

      function fit() {
        if (!items[0].offsetHeight) return

        let count = items.length
        const rows = () => Math.round((chips.offsetHeight + 5) / (items[0].offsetHeight + 5))

        const update = () => {
          items.forEach((node, i) => { node.hidden = i >= count })
          more.textContent = `+${all.length - count} more`
          item.hidden = count >= all.length
        }

        update()
        const limit = innerWidth > 900 ? 1 : 2

        while (count > 1 && rows() > limit) {
          count--
          update()
        }
      }

      more.addEventListener('click', () => setOpen(!list.classList.contains('is-open')))
      wrap.addEventListener('keydown', event => { if (event.key === 'Escape' && list.classList.contains('is-open')) { event.stopPropagation(); setOpen(false); more.focus() } })

      const outside = event => { if (!wrap.contains(event.target)) setOpen(false) }
      const watch = new ResizeObserver(fit)

      document.addEventListener('pointerdown', outside)
      watch.observe(wrap)
      cleanups.push(() => { document.removeEventListener('pointerdown', outside); watch.disconnect() })
      info.append(wrap)
    }

    show('overview')
    ctx.active = () => active
    return info
  }


  /* =========================
     Monitor
     ========================= */

  function makeStill(project, version, label) {
    const image = el('img', 'view-old')

    image.alt = `${project.title}, ${label}`
    if (version.image) image.src = version.image
    else if (version.video) stillFrame(version.video, image)
    return image
  }

  /* The recording or the screens of the latest version. */
  function makeLatest(project, screen, strip) {
    const layer = el('div', 'view-latest')

    if (project.videoDemo && window.DemoVideo) {
      player = window.DemoVideo.create(project.videoDemo, `${project.title} demo`)
      layer.append(player)
      strip.video(player)
    } else if (project.demoImages?.length) {
      const image = el('img', 'view-image')

      image.src = project.demoImages[0]
      image.alt = `${project.title} screen 1 of ${project.demoImages.length}`
      layer.append(image)
      strip.gallery(image, project)
      strip.fullscreen(screen)
    } else {
      const mark = el('img', 'view-mark')
      const cover = el('div', 'view-cover')

      mark.src = `assets/badges/${project.id}.png`
      mark.alt = ''
      cover.append(mark, el('p', 'view-cover-title', project.title), el('p', 'view-cover-text', project.summary))
      layer.append(cover)
      screen.classList.add('is-plain')
    }

    return layer
  }

  /* The control strip lives in the lower frame of the monitor and only holds what the media needs. */
  function makeStrip() {
    const strip = el('div', 'view-strip')
    const left = el('div', 'view-strip-left')
    const media = el('div', 'view-strip-media')
    const compare = el('div', 'view-strip-compare')
    const mid = el('div', 'view-strip-mid')
    const right = el('div', 'view-strip-right')

    left.append(media, compare)
    strip.append(left, mid, right)

    return {
      node: strip,
      compare,
      right,

      video(box) {
        const video = box.querySelector('video')
        const play = iconButton('play', 'Play')
        const time = el('span', 'view-time', '0:00')
        const seek = el('input', 'view-seek')
        const sound = iconButton('mute', 'Unmute')
        const full = iconButton('full', 'Full screen')
        const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

        seek.type = 'range'
        seek.min = '0'
        seek.max = '1000'
        seek.value = '0'
        seek.setAttribute('aria-label', 'Seek video')
        media.append(play, time)
        mid.append(seek)
        right.append(sound, full)

        const sync = () => {
          const length = Number.isFinite(video.duration) ? video.duration : 0

          play.innerHTML = video.paused ? icons.play : icons.pause
          play.setAttribute('aria-label', video.paused ? 'Play' : 'Pause')
          sound.innerHTML = video.muted || !video.volume ? icons.mute : icons.sound
          sound.setAttribute('aria-label', video.muted || !video.volume ? 'Unmute' : 'Mute')
          time.textContent = `${clock(video.currentTime)} / ${clock(length)}`
          seek.style.setProperty('--played', `${length ? video.currentTime / length * 100 : 0}%`)
          if (document.activeElement !== seek) seek.value = String(length ? Math.round(video.currentTime / length * 1000) : 0)
        }

        ;['play', 'pause', 'timeupdate', 'loadedmetadata', 'volumechange', 'seeked'].forEach(name => video.addEventListener(name, sync))
        play.addEventListener('click', () => { if (video.paused) video.play().catch(() => {}); else video.pause() })
        sound.addEventListener('click', () => { video.muted = !video.muted })
        seek.addEventListener('input', () => {
          if (Number.isFinite(video.duration)) video.currentTime = Number(seek.value) / 1000 * video.duration
          sync()
        })
        full.addEventListener('click', () => box.querySelector('.demo-video__fullscreen')?.click())
        sync()
      },

      gallery(image, project) {
        const count = project.demoImages.length
        let at = 0
        const back = iconButton('back', 'Previous screen')
        const next = iconButton('next', 'Next screen')
        const label = el('span', 'view-time', `1 / ${count}`)

        const go = step => {
          at = (at + step + count) % count
          image.src = project.demoImages[at]
          image.alt = `${project.title} screen ${at + 1} of ${count}`
          label.textContent = `${at + 1} / ${count}`
          if (!calm.matches) image.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' })
        }

        back.addEventListener('click', () => go(-1))
        next.addEventListener('click', () => go(1))
        if (count > 1) media.append(back, label, next)
      },

      fullscreen(target) {
        const full = iconButton('full', 'Full screen')

        full.addEventListener('click', () => {
          if (document.fullscreenElement) document.exitFullscreen()
          else target.requestFullscreen?.().catch(() => {})
        })
        right.append(full)
      },
    }
  }

  /* Sequential comparison: the latest against the one before it, then that against the one before, and so on. Dragging from the right edge reveals the earlier version. */
  function wireCompare(monitor, screen, handle, versions, project, strip, ctx) {
    const count = versions.length
    const latest = screen.querySelector('.view-latest')
    const baseLayer = screen.querySelector('.view-base')
    const thenLayer = screen.querySelector('.view-then')
    const tagThen = screen.querySelector('.view-tag-then')
    const tagNow = screen.querySelector('.view-tag-now')
    const stills = versions.map((version, index) => index < count - 1 ? makeStill(project, version, version.label) : null)
    const many = count > 2
    let pair = 0
    let position = 0
    let dragging = false
    let running = 0
    let comparing = false

    const newer = () => versions[count - 1 - pair]
    const older = () => versions[count - 2 - pair]

    /* The visible layers for the pair on screen. Moving an image between layers changes nothing visually. */
    function place() {
      baseLayer.replaceChildren(...(pair > 0 ? [stills[count - 1 - pair]] : []))
      baseLayer.hidden = pair === 0
      thenLayer.replaceChildren(stills[count - 2 - pair])
      tagNow.textContent = many ? newer().label : 'Now'
      tagThen.textContent = many ? older().label : 'Then'
    }

    function labels() {
      const shown = position >= 50 ? older() : newer()

      versionLabel.textContent = shown.label
      earlier.disabled = pair >= count - 2 && position >= 98
      later.disabled = pair === 0 && position <= 2
    }

    function set(value) {
      position = Math.max(0, Math.min(100, value))

      const now = position > 2 || pair > 0

      if (now) player?.querySelector('video')?.pause()

      screen.style.setProperty('--p', `${position}%`)
      screen.style.setProperty('--then', position > 14 ? 1 : 0)
      screen.style.setProperty('--now', position < 86 ? 1 : 0)
      handle.setAttribute('aria-valuenow', String(Math.round(position)))
      handle.setAttribute('aria-valuetext', `${Math.round(position)} percent of ${older().label === 'V1' && !many ? 'the earlier version' : older().label}`)
      monitor.classList.toggle('is-comparing', now)

      /* The explanation changes when comparing starts, not while dragging. */
      if (now !== comparing) {
        comparing = now
        ctx.pair(now ? pair : null)
      }

      if (many) labels()
    }

    function glide(to, time) {
      const from = position
      const id = ++running

      if (calm.matches || from === to) { set(to); return Promise.resolve() }

      return new Promise(resolve => {
        const start = performance.now()

        function step(now) {
          if (id !== running) return resolve()

          const t = Math.min(1, (now - start) / time)

          set(from + (to - from) * (1 - Math.pow(1 - t, 3)))
          if (t < 1) requestAnimationFrame(step)
          else resolve()
        }

        requestAnimationFrame(step)
      })
    }

    function advance() {
      pair += 1
      place()
      set(0)
      ctx.pair(pair)
    }

    async function goEarlier(time = 280) {
      await glide(100, time)

      if (pair < count - 2) advance()
    }

    async function goLater(time = 220) {
      if (pair === 0) return glide(0, time)

      await glide(0, time)
      pair -= 1
      place()
      set(100)
      ctx.pair(pair)
      await glide(0, time + 40)
    }

    async function goLatest() {
      while (pair > 0) await goLater(140)

      await glide(0, 180)
    }

    /* The monitor is tilted, so the pointer is read in the screen's own flat coordinates. */
    function drag(event) {
      const local = handle.offsetLeft + event.offsetX - handle.offsetWidth / 2

      running += 1
      set((screen.clientWidth - local) / screen.clientWidth * 100)
    }

    handle.addEventListener('pointerdown', event => {
      dragging = true
      screen.classList.add('is-dragging')
      handle.setPointerCapture(event.pointerId)
      event.preventDefault()
      handle.focus({ preventScroll: true })
      drag(event)
    })

    handle.addEventListener('pointermove', event => { if (dragging) drag(event) })

    function release() {
      if (!dragging) return

      dragging = false
      screen.classList.remove('is-dragging')

      /* Fully revealed: keep that version on screen and get ready for the one before it. */
      if (position >= 97 && pair < count - 2) advance()
    }

    ;['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => handle.addEventListener(name, release))

    handle.addEventListener('keydown', event => {
      const steps = { ArrowLeft: 5, ArrowDown: 5, ArrowRight: -5, ArrowUp: -5 }

      if (event.key in steps) { running += 1; set(position + steps[event.key]) }
      else if (event.key === 'Home') { running += 1; set(0) }
      else if (event.key === 'End') { running += 1; set(100) }
      else return

      event.preventDefault()
    })

    handle.addEventListener('keyup', event => {
      if (['ArrowLeft', 'ArrowDown', 'End'].includes(event.key) && position >= 97 && pair < count - 2) advance()
    })

    /* Strip controls. */
    const returnButton = el('button', 'view-text-ctl', 'Latest')
    const earlier = iconButton('back', 'Earlier version')
    const later = iconButton('next', 'Later version')
    const versionLabel = el('span', 'view-version')

    returnButton.type = 'button'
    returnButton.addEventListener('click', goLatest)
    strip.compare.append(returnButton)

    if (many) {
      earlier.addEventListener('click', () => goEarlier())
      later.addEventListener('click', () => goLater())
      strip.right.prepend(earlier, versionLabel, later)
    }

    place()
    set(0)
    if (many) labels()

    return { earlier: goEarlier, later: goLater, latest: goLatest, state: () => ({ pair, position }) }
  }

  function makeMonitor(project, versions, ctx) {
    const stand = el('div', 'view-stage-3d')
    const monitor = el('div', 'view-monitor')
    const body = el('div', 'view-body')
    const glass = el('div', 'view-glass')
    const screen = el('div', 'view-screen')
    const strip = makeStrip()

    screen.append(makeLatest(project, screen, strip))
    glass.append(screen, strip.node)
    body.append(glass)
    monitor.append(body, el('div', 'view-neck'), el('div', 'view-foot'))

    if (versions.length > 1) {
      const handle = el('button', 'view-handle')

      handle.type = 'button'
      handle.setAttribute('role', 'slider')
      handle.setAttribute('aria-label', 'Compare with the earlier version')
      handle.setAttribute('aria-valuemin', '0')
      handle.setAttribute('aria-valuemax', '100')
      handle.append(el('span', 'view-grip'))

      const baseLayer = el('div', 'view-base')
      const thenLayer = el('div', 'view-then')

      baseLayer.hidden = true
      screen.append(baseLayer, thenLayer, el('span', 'view-line'), handle, el('span', 'view-tag view-tag-then', 'Then'), el('span', 'view-tag view-tag-now', 'Now'))
      screen.classList.add('has-history')
      ctx.compare = wireCompare(monitor, screen, handle, versions, project, strip, ctx)
    }

    stand.append(monitor)
    return stand
  }

  /* Type, team and dates, with an updated date only where the project has one. */
  function makeRecord(project) {
    const record = el('dl', 'view-record')

    ;[
      ['Type', project.type.replace(' Application', '')],
      ['Team', project.team === 'group' ? 'Group' : 'Solo'],
      ['Developed', project.date?.replace(' - ', ' – ')],
      ['Updated', project.updated],
    ].forEach(([label, value]) => {
      if (!value) return

      const item = el('div', label === 'Updated' ? 'view-record-updated' : '')

      item.append(el('dt', '', label), el('dd', '', value))
      record.append(item)
    })

    return record
  }

  /* One version only needs a quiet strip. */
  function build(project) {
    const inner = el('div', 'view-inner')
    const canvas = el('div', 'view-canvas')
    const versions = versionsOf(project)
    const ctx = { pair() {} }
    const info = makeInfo(project, versions, ctx)

    if (project.featured) canvas.append(el('span', 'view-featured', '✦ Featured'))
    canvas.append(info, makeMonitor(project, versions, ctx), makeRecord(project))
    inner.append(canvas)
    return inner
  }

  function icon(name) {
    const mark = el('span', `view-icon view-icon-${name}`)

    mark.setAttribute('aria-hidden', 'true')
    return mark
  }

  /* The site's flying arrow: two copies, one leaving as the other arrives. */
  function flyArrow(mark) {
    const arrow = el('span', 'fly-arrow')

    arrow.setAttribute('aria-hidden', 'true')
    arrow.append(el('span', '', mark), el('span', '', mark))
    return arrow
  }

  function links(project) {
    const items = [
      ['GitHub', project.github, 'github'],
      ['Live demo', project.liveDemo, 'demo'],
      ['Documentation', project.documentation, 'docs'],
    ].filter(item => item[1])

    if (!items.length) return null

    const wrap = el('div', 'view-links')
    const surface = el('div', 'view-surface')
    const toggle = el('button', 'view-toggle', 'Links')
    const menu = el('div', 'view-menu')
    const list = el('div', 'view-menu-list')

    toggle.type = 'button'
    toggle.setAttribute('aria-expanded', 'false')
    toggle.prepend(icon('links'))
    toggle.append(el('span', 'view-chevron'))
    menu.inert = true

    items.forEach(([label, href, mark], index) => {
      const anchor = el('a', 'view-link', label)

      anchor.href = href
      anchor.target = '_blank'
      anchor.rel = 'noopener'
      anchor.style.setProperty('--i', index)
      anchor.prepend(icon(mark))
      anchor.append(flyArrow('↗'))
      list.append(anchor)
    })

    menu.append(list)
    surface.append(toggle, menu)
    wrap.append(surface)

    /* The row is used only when it fits the information column. */
    function fit() {
      if (!wrap.parentElement?.clientWidth) return

      surface.classList.remove('is-stacked')
      surface.classList.toggle('is-stacked', toggle.offsetWidth + list.scrollWidth > wrap.parentElement.clientWidth)
    }

    const watch = new ResizeObserver(() => { if (!surface.classList.contains('is-expanded')) fit() })

    watch.observe(wrap)
    window.addEventListener('resize', fit)
    cleanups.push(() => { watch.disconnect(); window.removeEventListener('resize', fit) })

    function setOpen(open) {
      if (open) fit()

      toggle.setAttribute('aria-expanded', String(open))
      surface.classList.toggle('is-expanded', open)
      menu.inert = !open
    }

    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'))
    wrap.addEventListener('keydown', event => {
      if (event.key === 'Escape' && surface.classList.contains('is-expanded')) {
        event.stopPropagation()
        setOpen(false)
        toggle.focus()
      }
    })

    const outside = event => { if (!wrap.contains(event.target)) setOpen(false) }

    document.addEventListener('pointerdown', outside)
    cleanups.push(() => document.removeEventListener('pointerdown', outside))
    return wrap
  }

  function show(project) {
    stopVideo()
    cleanups.forEach(run => run())
    cleanups = []
    current = project
    wanted = project
    view.style.setProperty('--tone', tones[project.id] || '#444')

    const inner = build(project)
    const added = links(project)

    if (added) inner.querySelector('.view-info').append(added)

    stage.replaceChildren(inner)
    scroller.scrollTop = 0
  }


  /* =========================
     Open and Close
     ========================= */

  function setInert(on) {
    ;[...document.body.children].forEach(node => {
      if (node === view || node.classList.contains('fx-canvas')) return
      node.inert = on
    })
  }

  function fxFor(project) {
    return makeFx({ x: origin?.x, y: origin?.y, colour: tones[project.id] || '#333', element: origin?.element, project })
  }

  async function open(id, { x, y, element, fx, instant, record = true } = {}) {
    const project = byId[id]

    if (!project || opening || current) return

    opening = true
    returnFocus = element || document.activeElement
    origin = { x, y, element }
    makeFx = fx || (() => window.Fx.ink({ x, y, colour: tones[id] }))

    if (record) {
      history.pushState({ room: id }, '', `#${id}`)
      pushed = true
    }

    const transition = instant || calm.matches ? null : fxFor(project)

    if (transition) await transition.cover()

    show(project)
    view.classList.add('is-open')
    root.classList.add('view-open')
    setInert(true)
    window.dispatchEvent(new CustomEvent('dock:goto', { detail: { id, instant: true } }))
    window.dispatchEvent(new Event('resize'))
    setTimeout(() => view.focus({ preventScroll: true }), 150)

    if (transition) await transition.reveal()
    opening = false
  }

  async function shut(fromHistory) {
    if (!current || opening) return

    opening = true

    const project = current
    const transition = calm.matches ? null : fxFor(project)

    if (!fromHistory) history.replaceState(null, '', location.pathname + location.search)
    pushed = false

    if (transition) await transition.cover()

    view.classList.remove('is-open')
    root.classList.remove('view-open')
    stopVideo()
    cleanups.forEach(run => run())
    cleanups = []
    stage.replaceChildren()
    current = null
    setInert(false)

    if (transition) await transition.reveal()

    returnFocus?.focus?.({ preventScroll: true })
    opening = false
  }

  /* One history entry for the view, replaced when switching projects. */
  function requestClose() {
    if (pushed) history.back()
    else shut(false)
  }

  /* Quick repeated choices: only the last one is shown. */
  async function switchTo(id) {
    const project = byId[id]

    if (!project || !current || opening || project === wanted) return

    const turn = ++swaps

    wanted = project
    history.replaceState({ room: id }, '', `#${id}`)

    if (!calm.matches) {
      try { await stage.animate([{ opacity: 1 }, { opacity: 0, translate: '0 8px' }], { duration: 100, fill: 'forwards' }).finished } catch (error) {}
    }

    if (turn !== swaps) return

    show(project)
    stage.getAnimations().forEach(animation => animation.cancel())

    if (!calm.matches) stage.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 200, easing: 'cubic-bezier(.2, .7, .2, 1)' })
  }


  /* =========================
     Start
     ========================= */

  function init(options = {}) {
    const tilt = new URLSearchParams(location.search).get('tilt')

    window.dockLabels = 'above'
    window.dockLabelScale = .82
    view = el('div', 'view')
    view.setAttribute('role', 'dialog')

    /* The view itself takes focus on opening, so no button looks outlined. Tab reaches them as usual. */
    view.tabIndex = -1
    view.setAttribute('aria-modal', 'true')
    view.setAttribute('aria-label', 'Project')
    close = el('button', 'view-close', 'Collection')

    close.prepend(flyArrow('←'))
    close.type = 'button'
    close.addEventListener('click', requestClose)
    scroller = el('div', 'view-scroll')
    stage = el('div', 'view-stage')
    scroller.append(stage)
    view.append(scroller, close)
    if (tilt !== null) view.style.setProperty('--tilt', `${parseFloat(tilt) || 0}deg`)
    document.body.append(view)

    if (options.dock === 'room') {
      const header = document.getElementById('header')

      if (header) {
        view.append(header)
        markMore(header)
      }
    }

    window.addEventListener('keydown', event => {
      if (event.key === 'Escape' && current) requestClose()
    })

    window.addEventListener('popstate', event => {
      const id = event.state?.room

      if (id && !current) open(id, { instant: true, record: false })
      else if (!id && current) shut(true)
    })

    window.addEventListener('dock:select', event => {
      if (event.detail.pressed) switchTo(event.detail.id)
    })

    /* A direct link opens the project straight away. */
    const linked = location.hash.slice(1).replace(/^cabinet\//, '')

    if (byId[linked]) {
      history.replaceState({ room: linked }, '', `#${linked}`)
      open(linked, { instant: true, record: false })
    }
  }

  return { init, open, close: requestClose, tones, byId, isOpen: () => !!current }
})()
