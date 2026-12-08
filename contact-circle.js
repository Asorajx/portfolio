/* =========================
   Contact Circle
   ========================= */

/* Three rings open from the centre mark and carry the contact links out with them. */
;(function setupCircle() {
  const root = document.getElementById('astral')

  if (!root) return

  const core = document.getElementById('astralCore')
  const angles = [0, 120, 240]

  document.getElementById('astralOrbits').innerHTML = angles.map((a, i) => `<g class="orbit" style="--start:${i === 1 ? 115 : -115}deg"><g transform="rotate(${a} 200 200)"><ellipse class="glow" cx="200" cy="200" rx="62" ry="140" stroke-width="1.25" filter="url(#abGlow)"/><ellipse cx="200" cy="200" rx="62" ry="140" stroke-width="1.25" opacity=".78"/></g></g>`).join('')
  document.getElementById('astralArcs').innerHTML = angles.map((a, i) => `<g class="arc" style="--turn:${i === 1 ? -95 : 95}deg"><g transform="translate(200 200) rotate(${a})"><path d="M0 -20 Q-80 -65 0 -132 Q80 -65 0 -20" stroke-width=".85" opacity=".8"/></g></g>`).join('')

  const contacts = [
    { name: 'Email', href: 'mailto:xaranjin@gmail.com', icon: '<rect x="-10" y="-7" width="20" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M-9 -6 L0 1 L9 -6" fill="none" stroke="currentColor" stroke-width="1.7"/>' },
    { name: 'GitHub', href: 'https://github.com/Asorajx', icon: '<path transform="translate(-12 -12)" fill="currentColor" d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.16c-3.21.7-3.89-1.36-3.89-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.95.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.98 10.98 0 0 1 5.75 0c2.19-1.49 3.15-1.18 3.15-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.18c0 .31.21.67.79.56A11.5 11.5 0 0 0 12 .5Z"/>' },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/junx1ang/', icon: '<rect x="-10" y="-10" width="20" height="20" rx="2" fill="currentColor"/><text x="0" y="6" font-family="Arial,sans-serif" font-size="17" font-weight="bold" text-anchor="middle" fill="var(--nodefill)">in</text>' },
  ]
  const points = [[200, 60], [78.756, 270], [321.244, 270]]

  document.getElementById('astralNodes').innerHTML = points.map(([x, y], i) => {
    const { name, href, icon } = contacts[i]
    const outside = href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''

    return `<a class="node" href="${href}"${outside} tabindex="-1" aria-label="${name}" aria-hidden="true" style="--dx:${200 - x}px;--dy:${200 - y}px"><g transform="translate(${x} ${y})"><g class="nodeBody"><circle r="26" fill="var(--core)" stroke="var(--magic)" stroke-width=".7"/><circle r="22" class="surface" stroke-width="1.3"/>${icon}<text class="nodeLabel" y="40" text-anchor="middle">${name}</text></g></g></a>`
  }).join('')

  const nodes = [...root.querySelectorAll('.node')]
  let pinned = false

  function setOpen(open) {
    root.classList.toggle('open', open)
    core.setAttribute('aria-expanded', String(open))
    nodes.forEach(node => {
      node.setAttribute('tabindex', open ? '0' : '-1')
      node.setAttribute('aria-hidden', String(!open))
    })
  }

  /* It opens once fully in view. A click or tap on the centre closes or reopens it. */
  function toggle() {
    pinned = !pinned
    setOpen(pinned)
  }

  core.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') setOpen(true) })
  root.addEventListener('pointerleave', () => { if (!pinned && !root.querySelector(':focus-visible')) setOpen(false) })
  core.addEventListener('click', toggle)
  core.addEventListener('focus', () => { if (core.matches(':focus-visible')) setOpen(true) })
  core.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return

    event.preventDefault()
    toggle()
  })
  root.addEventListener('focusout', event => { if (!pinned && !root.contains(event.relatedTarget)) setOpen(false) })
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return

    event.preventDefault()
    pinned = false
    core.focus()
    setOpen(false)
  })

  /* It closes again once out of sight, so the opening plays on the next visit. */
  let ready = true
  let timer

  new IntersectionObserver(([entry]) => {
    /* A short screen cannot fit the whole circle, so filling most of it counts too. */
    const inView = entry.intersectionRatio >= .95 || entry.intersectionRect.height >= entry.rootBounds.height * .9

    if (ready && inView) {
      ready = false
      /* A short pause lets the scroll settle before the rings move. */
      timer = setTimeout(() => {
        pinned = true
        setOpen(true)
      }, 100)
    } else if (!entry.isIntersecting) {
      clearTimeout(timer)
      ready = true
      pinned = false
      setOpen(false)
    }
  }, { rootMargin: '-68px 0px 0px', threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(root)
})()
