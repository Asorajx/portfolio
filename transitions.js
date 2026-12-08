/* =========================
   Transitions
   ========================= */

/* Each transition has two halves. cover() hides the page, then the caller swaps the view, then reveal() uncovers it. */
/* The canvas is only drawn while a transition runs. */
window.Fx = (function setupFx() {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  let width = 0
  let height = 0
  let ratio = 1

  canvas.className = 'fx-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.append(canvas)

  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

  function fit() {
    ratio = Math.min(devicePixelRatio || 1, 1.5)
    width = innerWidth
    height = innerHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  }

  /* Runs one half. The time decides progress, so a slow device still finishes on time. */
  function run(duration, draw) {
    return new Promise(resolve => {
      const start = performance.now()

      canvas.classList.add('is-active')

      function step(now) {
        const t = Math.min(1, (now - start) / duration)

        draw(ease(t), now / 1000)
        if (t < 1) requestAnimationFrame(step)
        else resolve()
      }

      requestAnimationFrame(step)
    })
  }

  function done() {
    ctx.clearRect(0, 0, width, height)
    canvas.classList.remove('is-active')
  }

  function farthest(x, y) {
    return Math.max(Math.hypot(x, y), Math.hypot(width - x, y), Math.hypot(x, height - y), Math.hypot(width - x, height - y))
  }


  /* =========================
     Ink
     ========================= */

  /* An uneven edge, like ink soaking into paper. */
  function blob(x, y, radius, time) {
    ctx.beginPath()

    for (let i = 0; i <= 90; i++) {
      const angle = i / 90 * Math.PI * 2
      const wobble = 1 + .14 * Math.sin(angle * 3 + time * 2) + .08 * Math.sin(angle * 7 - time * 3) + .045 * Math.sin(angle * 13 + time * 5)
      const r = radius * wobble

      if (i === 0) ctx.moveTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r)
      else ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r)
    }

    ctx.closePath()
  }

  function ink({ x = width / 2, y = height / 2, colour = '#1d2430' }) {
    const reach = farthest(x, y) * 1.28

    return {
      cover: () => run(900, (t, time) => {
        ctx.clearRect(0, 0, width, height)
        ctx.globalAlpha = .3
        ctx.fillStyle = colour
        blob(x, y, reach * t * 1.06, time + 1)
        ctx.fill()
        ctx.globalAlpha = 1
        blob(x, y, reach * t, time)
        ctx.fill()
      }),
      reveal: () => run(820, (t, time) => {
        ctx.globalCompositeOperation = 'source-over'
        ctx.fillStyle = colour
        ctx.fillRect(0, 0, width, height)
        ctx.globalCompositeOperation = 'destination-out'
        blob(x, y, reach * t, time)
        ctx.fill()
        ctx.globalCompositeOperation = 'source-over'
      }).then(done),
    }
  }


  /* =========================
     Flood
     ========================= */

  /* Colour spreads out from a chosen object, then clears from the same place to show the next view. */
  function swell(cx, cy, hw, hh, distance, time) {
    ctx.beginPath()

    for (let i = 0; i <= 120; i++) {
      const angle = i / 120 * Math.PI * 2
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      const radius = distance * (1 + .07 * Math.sin(angle * 3 + time * 2) + .04 * Math.sin(angle * 7 - time * 3))
      const x = cx + (cos >= 0 ? hw : -hw) + cos * radius
      const y = cy + (sin >= 0 ? hh : -hh) + sin * radius

      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }

    ctx.closePath()
  }

  /* sure: spreads past every corner and ends on a solid fill, so nothing is left uncovered. cover and reveal set the times. */
  function flood({ rect, colour = '#3b4a6b', closing = false, sure = false, cover = null, reveal = null }) {
    const hw = rect.width / 2
    const hh = rect.height / 2
    const cx = rect.left + hw
    const cy = rect.top + hh
    const reach = Math.hypot(Math.max(0, Math.max(cx, width - cx) - hw), Math.max(0, Math.max(cy, height - cy) - hh)) * (sure ? 1.4 : 1.15) + 60

    return {
      cover: () => run(cover ?? (closing ? 620 : 1000), (t, time) => {
        ctx.clearRect(0, 0, width, height)
        ctx.fillStyle = colour
        swell(cx, cy, hw, hh, reach * t, time)
        ctx.fill()

        if (sure && t >= 1) ctx.fillRect(0, 0, width, height)

        /* The object stays visible until the colour has spread well past it. */
        const hole = closing ? 0 : 1 - Math.min(1, Math.max(0, (t - .5) / .4))

        if (hole > 0) {
          ctx.globalCompositeOperation = 'destination-out'
          ctx.fillStyle = `rgba(0, 0, 0, ${hole})`
          ctx.beginPath()
          /* Matches the plaque's cut corners. */
          const { left: l, top: t0, width: w, height: h } = rect
          const c = 16

          ctx.moveTo(l + c, t0)
          ctx.lineTo(l + w - c, t0)
          ctx.lineTo(l + w, t0 + c)
          ctx.lineTo(l + w, t0 + h - c)
          ctx.lineTo(l + w - c, t0 + h)
          ctx.lineTo(l + c, t0 + h)
          ctx.lineTo(l, t0 + h - c)
          ctx.lineTo(l, t0 + c)
          ctx.closePath()
          ctx.fill()
          ctx.globalCompositeOperation = 'source-over'
        }
      }),
      reveal: () => run(reveal ?? (closing ? 900 : 880), (t, time) => {
        ctx.globalCompositeOperation = 'source-over'
        ctx.fillStyle = colour
        ctx.fillRect(0, 0, width, height)
        ctx.globalCompositeOperation = 'destination-out'

        /* Opening clears from a point, so no plaque-shaped window shows the new view. */
        if (closing) swell(cx, cy, hw, hh, reach * t, time)
        else swell(cx, cy, 0, 0, (reach + Math.max(hw, hh)) * t, time)
        ctx.fill()
        ctx.globalCompositeOperation = 'source-over'
      }).then(done),
    }
  }


  fit()
  addEventListener('resize', () => { if (!canvas.classList.contains('is-active')) fit() })

  return {
    clear: done,
    ink(options) { fit(); return ink(options) },
    flood(options) { fit(); return flood(options) },
  }
})()
