/* =========================
   Brush Lettering
   ========================= */

const INK_FONT = '"Ma Shan Zheng", cursive'
const INK_SIZE = 26
const INK_HEIGHT = 35
const INK_BASELINE = 23
const INK_PAD = 7

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

/* Writing Order, In Tenths Of The Font Size */
const penPaths = {
  M: '.4,-3.8 1,-4.8 1.8,-6.8|3,-6.3 2.4,-4 1.7,-.8|2.6,-4.5 4.5,-6.4 4,-4 3.4,-1|4.2,-4 6,-6.8 5.8,-4 5.4,-1.2 6.2,-1.2 7,-3.5',
  H: '2.2,-6.6 .3,-5.6 .5,-4.4 1.4,-5.6 2.2,-6.4|2.4,-6.8 2,-4 1.8,-.5|.9,-3 2.5,-3.4 4.6,-4|4.2,-7.5 3.8,-4 3.8,-.8',
  W: '1.8,-6.2 .4,-5.8 .6,-4.8 1.5,-6.6|1.5,-6 1.4,-3 1.6,-1 2.6,-2.5 3.4,-4.8|3.4,-4.8 3.2,-2 3.6,-1 4.8,-3 5.3,-5.5 4.5,-7.3',
  P: '1.6,-6.8 1.4,-4 .8,-.8 .2,-1.8|.2,-5.6 1.5,-7 3.2,-7 3.8,-5.5 3.2,-3.8 2,-3.5 1.8,-5',
  L: '3,-7.5 2.4,-5 1.6,-2 .8,-1 0,-1.6 .6,-2.2 1.6,-1.2 2.8,-.8 3.6,-2',
  O: '2.8,-7.2 1.2,-5.5 .6,-3 .8,-1 2,-.8 3,-2.5 3.5,-5 3,-7.2 2.4,-6.8|3.2,-5 4,-4.8',
  S: '4,-6.8 3,-7.2 1.6,-6.2 1.4,-5 2.4,-4 3.5,-2.8 3,-1.4 1.4,-.6 .2,-.8 .2,-1.8 1.4,-2',
  E: '4.2,-7.2 3,-7.2 1.6,-6.2 2,-4.6 3.6,-4.2 4,-4.4|2.2,-4.4 .6,-3 .4,-1.2 1.6,-.5 3.2,-1 3.8,-2 3,-2.4 2,-1.6',
  D: '1.6,-6.4 1.4,-3.5 1.2,-.8 .6,-2|2,-1 2.4,-3|.4,-5.8 1.6,-7.2 3.6,-6.8 4.4,-5 4,-2.5 2.8,-.8 1.8,-.6',
  T: '-.2,-6 1,-6.8 3,-6.8 5.4,-7.4|3.2,-6.8 2.4,-4 2.4,-1 1.8,-1.2 1.4,-2.4',
  o: '2,-5 .8,-4 .5,-2 1,-.8 2,-1.2 2.5,-3 2.3,-4.8 1.6,-5',
  s: '3,-4.6 2,-4.8 .8,-4 1,-3 2.4,-2.4 2.4,-1.4 1.4,-.8 .4,-1 .6,-2',
  a: '3,-4.4 1.8,-4.4 .8,-3 .4,-1.4 1,-.8 2,-1.6 3,-4|3.4,-4.8 2.8,-2.5 2.8,-1 3.4,-.8 4,-2',
  i: '1,-4.8 1.4,-3.5 1,-1.5 1.2,-.8 2,-1 2.4,-2.2|1.8,-7.6 1.2,-6',
  c: '2.4,-3.4 2.4,-4.8 1.4,-4.4 .6,-2.8 .6,-1.2 1.4,-.8 2.6,-2.2',
  n: '.8,-5 .8,-3 .6,-.8|.8,-2.4 2,-4.4 2.8,-4.4 2.4,-2.4 2.2,-1 2.8,-.8 3.4,-2.2',
  e: '.8,-2.4 2.4,-3.2 2.8,-4.4 2,-4.8 .9,-3.8 .5,-2 1,-.8 2,-.8 3.2,-2',
  y: '.6,-4.8 .8,-3 .7,-1.4 1.4,-1 2.4,-2.4 3,-4.4|3.4,-4.8 2.8,-2 2.2,1 1.8,2.8',
  p: '.8,-5 .9,-3 .6,0 .5,1.4|.2,-3.6 1.4,-4.8 2.8,-4.4 2.8,-2.4 1.8,-.8 .8,-1',
  t: '1.6,-6.8 1.4,-4 1.2,-1.6 1.8,-.6 2.4,-2|0,-4.8 1.4,-4.8 2.8,-4.8',
  r: '.6,-5 1,-3 .8,-1|1,-2.5 2,-4.6 2.4,-3.6 2.3,-1.4 2.6,-.8 3.2,-2',
  j: '1.6,-4.8 1.4,-3 .8,0 0,2.4 -1,3.4 -2,3 -2,2 -.6,1 1.4,-.2 1.6,-1.4|1.8,-7.2 1.4,-6.2',
  x: '.4,-4.4 1.4,-3 2,-1.2 2.4,-.8|3,-5 1.8,-3 .4,-.8',
  l: '1.4,-7.8 1,-5 .8,-2 1.2,-.6 1.8,-1.2 2.2,-2.6',
  d: '2.8,-4.2 1.6,-4 .8,-2.6 .5,-1.2 1,-.8 2,-1.8 2.8,-3.6|3.2,-7.6 2.8,-4 2.7,-1.4 3,-.8 3.6,-1.4',
}

const inkScale = () => Math.min(4, Math.max(2, window.devicePixelRatio || 1) * 1.5)

function inkCanvas(width, height, scale) {
  const canvas = document.createElement('canvas')

  canvas.width = Math.ceil(width * scale)
  canvas.height = Math.ceil(height * scale)

  const context = canvas.getContext('2d')

  context.scale(scale, scale)
  return [canvas, context]
}

/* Repeatable Randomness */
function inkRandom(text) {
  let seed = [...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 233280, 7)

  return (low = 0, high = 1) => {
    seed = (seed * 9301 + 49297) % 233280
    return low + seed / 233280 * (high - low)
  }
}

function tracePath(context, points) {
  context.beginPath()
  context.moveTo(...points[0])
  points.slice(1).forEach(point => context.lineTo(...point))
  context.stroke()
}


/* =========================
   Wordmark
   ========================= */

/* Letter Positions And Strokes */
function layOutWord(text) {
  const random = inkRandom(text)
  const measure = document.createElement('canvas').getContext('2d')
  const unit = INK_SIZE / 10
  let x = INK_PAD

  measure.font = `${INK_SIZE}px ${INK_FONT}`

  const letters = [...text].map(character => {
    const advance = measure.measureText(character).width
    const letter = { character, x, y: INK_BASELINE + random(-.5, .5), size: random(.96, 1.07), turn: random(-.035, .035), weight: random(0, .22) }
    const path = penPaths[character] || `-1,-3 ${advance / unit + 1},-3`

    letter.strokes = path.split('|').map(stroke => stroke.split(' ').map(pair => {
      const [px, py] = pair.split(',').map(Number)

      return [x + px * unit, letter.y + py * unit]
    }))
    letter.wide = !penPaths[character]
    x += advance + 1
    return letter
  })

  return { letters, width: Math.ceil(x + INK_PAD), random }
}

/* Brush Pressure */
function pressStrokes(strokes, width, scale, random) {
  const [canvas, context] = inkCanvas(width, INK_HEIGHT, scale)
  const unit = INK_SIZE / 10

  context.lineCap = 'round'
  strokes.forEach(points => {
    const force = random(.3, 1)

    points.slice(1).forEach((to, index) => {
      const from = points[index]

      for (let step = 0; step < 6; step++) {
        const along = (index + step / 6) / (points.length - 1)
        const at = t => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]

        context.lineWidth = unit * 2.3 * force * Math.sin(Math.PI * (.2 + .75 * along)) ** 3
        tracePath(context, [at(step / 6), at((step + 1) / 6)])
      }
    })
  })

  return canvas
}

/* Dry Brush Endings */
function dryEndings(context, strokes, random) {
  const unit = INK_SIZE / 10

  context.globalCompositeOperation = 'destination-out'
  context.lineCap = 'round'
  strokes.forEach(points => {
    /* Free Endings Only */
    const [endX, endY] = points[points.length - 1]
    const joined = strokes.some(other => other !== points && other.some(([x, y]) => Math.hypot(x - endX, y - endY) < unit * 1.7))

    if (joined || points.length < 3 || random() > .75) return

    const [from, to] = points.slice(-2)
    const angle = Math.atan2(to[1] - from[1], to[0] - from[0])

    for (let hair = 0; hair < 3; hair++) {
      const shift = random(-.4, .4) * unit
      const move = ([x, y]) => [x - Math.sin(angle) * shift, y + Math.cos(angle) * shift]
      const tip = [to[0] + Math.cos(angle) * unit, to[1] + Math.sin(angle) * unit]
      const fade = context.createLinearGradient(...move(from), ...move(tip))

      fade.addColorStop(0, 'rgba(0, 0, 0, 0)')
      fade.addColorStop(1, `rgba(0, 0, 0, ${random(.75, 1)})`)
      context.strokeStyle = fade
      context.lineWidth = random(.11, .2) * unit
      tracePath(context, [move(from), move(to), move(tip)])
    }
  })
  context.globalCompositeOperation = 'source-over'
}

/* Ink Body And Density */
function bakeLetter(letter, width, scale, random) {
  const [canvas, context] = inkCanvas(width, INK_HEIGHT, scale)
  const unit = INK_SIZE / 10
  const draw = (target, alpha, swell = 0) => {
    target.save()
    target.translate(letter.x, letter.y)
    target.rotate(letter.turn)
    target.font = `${INK_SIZE * letter.size}px ${INK_FONT}`
    target.globalAlpha = alpha
    target.lineJoin = 'round'
    target.lineWidth = letter.weight + swell
    target.fillText(letter.character, 0, 0)
    target.strokeText(letter.character, 0, 0)
    target.restore()
  }
  const layer = (swell, shape) => {
    const [copy, paint] = inkCanvas(width, INK_HEIGHT, scale)

    draw(paint, 1, swell)
    paint.globalCompositeOperation = 'destination-in'
    paint.drawImage(shape, 0, 0, width, INK_HEIGHT)
    context.drawImage(copy, 0, 0, width, INK_HEIGHT)
  }

  draw(context, .95)
  layer(1.05, pressStrokes(letter.strokes, width, scale, random))

  /* Soft Density Change */
  const x = letter.x + random(.5, 3.5) * unit
  const y = letter.y - random(1, 6) * unit
  const fade = context.createRadialGradient(x, y, 0, x, y, unit * 3)

  fade.addColorStop(0, `rgba(0, 0, 0, ${random(.06, .13)})`)
  fade.addColorStop(1, 'rgba(0, 0, 0, 0)')
  context.globalCompositeOperation = 'destination-out'
  context.fillStyle = fade
  context.fillRect(0, 0, width, INK_HEIGHT)
  context.globalCompositeOperation = 'source-over'
  dryEndings(context, letter.strokes, random)

  /* Pooled Ink At Stroke Starts */
  const [blots, blot] = inkCanvas(width, INK_HEIGHT, scale)

  letter.strokes.forEach(([[x, y]]) => {
    const pool = blot.createRadialGradient(x, y, 0, x, y, unit * 2)

    pool.addColorStop(0, 'rgba(0, 0, 0, .95)')
    pool.addColorStop(1, 'rgba(0, 0, 0, 0)')
    blot.fillStyle = pool
    blot.fillRect(0, 0, width, INK_HEIGHT)
  })
  layer(.4, blots)
  return canvas
}

/* Wordmark */
function createWordmark(text) {
  const scale = inkScale()
  const { letters, width, random } = layOutWord(text)
  const [art, ink] = inkCanvas(width, INK_HEIGHT, scale)
  const [canvas, context] = inkCanvas(width, INK_HEIGHT, scale)
  const [mask, pen] = inkCanvas(width, INK_HEIGHT, scale)
  const [wet, brush] = inkCanvas(width, INK_HEIGHT, scale)
  const segments = []
  let total = 0
  let written = 0
  let colour = '#000'

  letters.forEach(letter => {
    ink.drawImage(bakeLetter(letter, width, scale, random), 0, 0, width, INK_HEIGHT)
    letter.strokes.forEach(points => points.slice(1).forEach((to, index) => {
      const from = points[index]
      const length = Math.hypot(to[0] - from[0], to[1] - from[1])

      segments.push({ from, to, start: total, length, size: letter.wide ? INK_HEIGHT : INK_SIZE * .38 })
      total += length
    }))
  })

  canvas.className = 'wordmark'
  canvas.style.width = `${width}px`
  canvas.style.height = `${INK_HEIGHT}px`
  canvas.setAttribute('aria-hidden', 'true')
  pen.lineCap = 'round'

  /* Pen Mask Up To A Length */
  function advance(to) {
    segments.forEach(({ from, to: end, start, length, size }) => {
      if (start >= to || start + length <= written) return

      const a = Math.max(0, (written - start) / length)
      const b = Math.min(1, (to - start) / length)
      const at = t => [from[0] + (end[0] - from[0]) * t, from[1] + (end[1] - from[1]) * t]

      pen.lineWidth = size
      tracePath(pen, [at(a), at(b)])
    })
    written = to
  }

  function layerInk(target, source, alpha) {
    target.globalAlpha = alpha
    target.drawImage(source, 0, 0, width, INK_HEIGHT)
    target.globalAlpha = 1
  }

  function paint(progress) {
    context.clearRect(0, 0, width, INK_HEIGHT)

    if (progress >= 1) {
      layerInk(context, art, 1)
      layerInk(context, art, .45)
    } else {
      if (progress * total < written) {
        pen.clearRect(0, 0, width, INK_HEIGHT)
        written = 0
      }
      advance(progress * total)
      brush.clearRect(0, 0, width, INK_HEIGHT)
      layerInk(brush, art, 1)
      brush.globalCompositeOperation = 'destination-in'
      layerInk(brush, mask, 1)
      brush.globalCompositeOperation = 'source-over'
      layerInk(context, art, .62)
      layerInk(context, wet, 1)
      layerInk(context, wet, .45)
      /* Final Blend */
      if (progress > .86) layerInk(context, art, (progress - .86) / .14 * .38)
    }

    context.globalCompositeOperation = 'source-in'
    context.fillStyle = colour
    context.fillRect(0, 0, width, INK_HEIGHT)
    context.globalCompositeOperation = 'source-over'
  }

  return {
    canvas,
    width,
    duration: Math.min(780, 300 + total * 1.1),
    paint,
    tint(value, progress) {
      colour = value
      paint(progress)
    },
  }
}


/* =========================
   Pressed Mark
   ========================= */

const MARK_SIZE = 72

/* Logo Shape, Measured Against The Badge Enamel */
function logoShape(logo, enamel, size) {
  const [canvas, context] = inkCanvas(size, size, 1)

  context.fillStyle = enamel
  context.fillRect(0, 0, size, size)

  const base = context.getImageData(0, 0, 1, 1).data

  context.drawImage(logo, 0, 0, size, size)

  const image = context.getImageData(0, 0, size, size)
  const { data } = image
  const edge = size * .03

  for (let at = 0; at < data.length; at += 4) {
    const x = at / 4 % size
    const y = Math.floor(at / 4 / size)
    const far = Math.hypot(data[at] - base[0], data[at + 1] - base[1], data[at + 2] - base[2])
    const inside = x > edge && y > edge && x < size - edge && y < size - edge

    data[at + 3] = inside ? 255 * clamp((far - 45) / 45, 0, 1) * (.55 + .45 * clamp((far - 170) / 150, 0, 1)) : 0
  }

  context.putImageData(image, 0, 0)
  return canvas
}

function letterShape(letter, size) {
  const [canvas, context] = inkCanvas(size, size, 1)

  context.font = `${size * .8}px ${INK_FONT}`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(letter, size / 2, size * .55)
  return canvas
}

/* Fit The Symbol Inside The Mark */
function fitShape(shape, size) {
  const { data } = shape.getContext('2d').getImageData(0, 0, size, size)
  let [left, top, right, bottom] = [size, size, 0, 0]

  for (let at = 3; at < data.length; at += 4) {
    if (data[at] < 100) continue

    const x = (at - 3) / 4 % size
    const y = Math.floor(at / 4 / size)

    ;[left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x + 1), Math.max(bottom, y + 1)]
  }

  const [canvas, context] = inkCanvas(size, size, 1)
  const grow = size * .72 / Math.max(right - left, bottom - top, 1)
  const wide = (right - left) * grow
  const high = (bottom - top) * grow

  context.drawImage(shape, left, top, right - left, bottom - top, (size - wide) / 2, (size - high) / 2, wide, high)
  return canvas
}

function softHeights(heights, size, radius) {
  let from = heights

  ;[1, size, 1, size].forEach(step => {
    const to = new Float32Array(from.length)

    for (let at = 0; at < from.length; at++) {
      let sum = 0

      for (let near = -radius; near <= radius; near++) sum += from[at + near * step] || 0
      to[at] = sum / (radius * 2 + 1)
    }
    from = to
  })

  return from
}

/* Pressed Relief */
function pressRelief(logo, enamel, letter) {
  const scale = inkScale()
  const size = Math.round(MARK_SIZE * scale)
  let shape

  try {
    shape = logoShape(logo, enamel, size)
  } catch {
    /* Initial Fallback */
    shape = letterShape(letter, size)
  }

  const { data } = fitShape(shape, size).getContext('2d').getImageData(0, 0, size, size)
  const flat = Float32Array.from({ length: size * size }, (unused, at) => data[at * 4 + 3] / 255)

  /* Equal Depth For Every Logo */
  const peak = flat.reduce((most, value) => Math.max(most, value), 0) || 1

  flat.forEach((value, at) => { flat[at] = value / peak })

  const heights = softHeights(flat, size, Math.max(1, Math.round(scale * .45)))
  const reach = Math.max(1, Math.round(scale * .8))
  const slope = at => (heights[at + reach * (size + 1)] || 0) - (heights[at - reach * (size + 1)] || 0)
  const layers = [at => heights[at], at => slope(at) * 1.25, at => -slope(at) * 1.25].map(alpha => {
    const [canvas, context] = inkCanvas(size, size, 1)
    const image = context.createImageData(size, size)

    for (let at = 0; at < size * size; at++) image.data[at * 4 + 3] = 255 * clamp(alpha(at), 0, 1)
    context.putImageData(image, 0, 0)
    return canvas
  })

  return { size, layers, coverage: flat.filter(value => value > .5).length / flat.length }
}

function drawRelief(canvas, relief, colours) {
  const context = canvas.getContext('2d')

  canvas.width = canvas.height = relief.size
  relief.layers.forEach((shape, index) => {
    const [copy, paint] = inkCanvas(relief.size, relief.size, 1)

    paint.drawImage(shape, 0, 0)
    paint.globalCompositeOperation = 'source-in'
    paint.fillStyle = colours[index]
    paint.fillRect(0, 0, relief.size, relief.size)
    context.drawImage(copy, 0, 0)
  })
}
