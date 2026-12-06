/* =========================
   Lantern Artwork
   ========================= */

/* The one drawing of the sky lantern, used on both pages. The flying lantern is a copy of the filled link. */
;(function setupLanternArt() {
  const box = 'viewBox="204 38 232 223" focusable="false"'

  /* Short curved strokes that read as paper fibres by day. */
  const darkFibres = 'M274 148q-6 -3 -9 1M231 112q9 2 11 -2M229 138q2 6 7 6M241 143q1 1 -3 4M418 144q-3 1 -5 -2M401 157q-4 0 -12 -1M343 141q-4 -3 -6 1M354 148q-2 1 -7 3M409 175q-3 -1 -9 0M324 167q-4 2 -6 -2M418 115q0 -1 -3 1M346 178q6 -4 8 -4M231 162q-6 1 -13 4M261 155q8 1 12 -1M264 151q-4 1 -3 5M409 184q-4 -1 -4 -1M331 113q-7 1 -8 5M402 196q1 -1 3 -1M253 209q9 -1 12 4M289 189q-7 -2 -10 -2M311 186q-7 1 -8 3M225 168q-1 2 -8 6M288 183q-5 -4 -10 -3M243 117q-4 3 -3 5M387 129q-5 -2 -11 1M296 114q-3 -1 -11 -2M380 135q3 -2 6 -3M339 114q-6 2 -9 1M323 137q0 -4 6 -6M278 141q0 -1 -6 0M250 151q-7 3 -8 3M317 193q-8 0 -10 0M267 183q-2 -1 -8 -2M418 192q2 3 9 2M419 197q4 -3 8 0M285 190q-1 -2 -3 0M410 144q0 2 -5 5M359 170q7 -5 9 -3M268 130q-9 -1 -12 -2M411 210q0 -1 6 2M255 195q9 3 11 6M348 166q0 -2 -4 -6M242 172q4 0 12 6M306 120q-1 -3 -7 -1M235 179q7 -3 9 -3M313 139q1 -5 9 -5M372 156q7 2 9 5M231 190q-3 -1 -13 -2M322 125q-6 0 -8 -4M252 151q5 -4 8 -2M395 131q-9 0 -13 -2M242 172q7 -4 11 -5M319 147q1 6 6 6M374 110q-5 0 -12 -1M414 182q6 4 11 6M372 166q5 0 5 -2M306 194q-1 1 5 0M250 196q-6 1 -7 -1M417 154q0 -2 -4 0M298 193q3 -5 8 -4M368 112q-1 0 -8 6M254 133q3 5 13 3M243 132q4 3 13 5M415 194q2 2 9 3M394 138q6 -3 8 -3M351 190q4 4 9 2M294 146q1 1 9 3M261 179q9 1 11 3M317 159q-5 1 -5 2M375 154q1 3 4 6'
  const paleFibres = 'M332 188q2 1 7 -4M387 110q7 -3 11 1M299 180q-2 -2 -9 -4M399 164q-5 -5 -5 -3M247 174q-2 0 -9 6M288 136q-1 -3 -9 -5M267 160q1 1 8 6M395 110q5 0 3 0M249 113q-1 -1 -9 5M366 110q-3 -4 -12 -3M298 111q-5 2 -5 2M235 183q6 -5 11 -3M315 134q-8 -1 -12 -4M398 115q-2 2 -7 2M252 205q3 0 12 -6M394 161q-1 -1 -5 3M402 156q-1 -1 -8 -5M307 167q-3 0 -9 -3M218 158q-1 -2 3 0M270 166q3 0 8 -5M286 123q1 1 -3 0M420 164q7 0 8 5M358 204q-6 -1 -9 4M408 161q4 2 11 -1M288 131q5 -5 3 -6M281 131q-9 -5 -12 -4M229 167q-3 -4 -9 -2M418 155q3 -1 5 1M249 121q2 -2 4 -5M250 200q4 5 12 6M397 145q1 -3 8 -5M349 126q-8 1 -13 -5M416 138q-3 -2 -6 -4M365 181q3 -2 4 -4M365 143q-5 -2 -13 -6M325 179q7 3 11 2M417 118q0 4 4 5M249 123q-8 0 -10 1M377 203q-9 1 -13 3M276 168q-3 3 -8 5M340 141q-9 3 -12 3M226 196q1 -1 9 3M262 114q-5 -3 -4 -5M373 170q5 -1 3 5M299 120q2 1 3 1M252 159q1 0 5 -5M273 167q-6 -5 -6 -3M227 125q-7 -5 -13 -5M403 113q4 0 13 2M376 120q1 0 -3 -2M388 135q-4 -4 -10 -2M240 176q2 2 3 -2M294 187q-4 -4 -13 -6M247 148q1 0 -5 -1M215 148q-2 -2 -3 -1M320 187q4 5 10 3M316 165q-3 -1 -4 -2M333 188q3 -1 10 0M316 117q1 -1 4 -4M220 134q-6 4 -8 4'

  /* Where the curved words sit, for one line or two. */
  const layouts = {
    1: { size: 38, curves: ['M262 170Q320 184 378 170'] },
    2: { size: 30, curves: ['M268 155Q320 167 372 155', 'M286 185Q320 192 354 185'] },
  }

  function words(lines) {
    const { size, curves } = layouts[lines.length]

    return lines.map((line, i) => `<path id="lanternLine${i}" d="${curves[i]}" fill="none"/><text class="lantern-text" font-size="${size}" text-anchor="middle"><textPath href="#lanternLine${i}" startOffset="50%">${line}</textPath></text>`).join('')
  }

  /* Line breaks and indents are only for reading, so they are removed before drawing. */
  function draw(lines) {
    return `
      <span class="lantern-glow" aria-hidden="true"></span>
      <span class="lantern-art" aria-hidden="true">
      <svg class="lantern-paper" ${box}>
        <defs>
          <path id="lanternShape" d="M266 108H374C398 124 420 147 426 166C410 191 391 207 373 213H267C249 207 230 191 214 166C220 147 242 124 266 108Z"/>
          <clipPath id="lanternClip">
            <use href="#lanternShape"/>
          </clipPath>
          <radialGradient id="lanternPaper" cx=".5" cy=".81" r=".85">
            <stop offset="0" style="stop-color: var(--lantern-paper-core)"/>
            <stop offset=".22" style="stop-color: var(--lantern-paper-glow)"/>
            <stop offset=".49" style="stop-color: var(--lantern-paper-body)"/>
            <stop offset=".77" style="stop-color: var(--lantern-paper-shade)"/>
            <stop offset="1" style="stop-color: var(--lantern-paper-rim)"/>
          </radialGradient>
          <radialGradient id="lanternHot">
            <stop offset="0" stop-color="#ffffef" stop-opacity=".85"/>
            <stop offset=".32" stop-color="#ffefc3" stop-opacity=".55"/>
            <stop offset="1" stop-color="#ffb34c" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="lanternBronze" x2=".85" y2="1">
            <stop offset="0" style="stop-color: var(--lantern-metal-highlight)"/>
            <stop offset=".13" style="stop-color: var(--lantern-metal-lit)"/>
            <stop offset=".33" style="stop-color: var(--lantern-metal-shadow)"/>
            <stop offset=".6" style="stop-color: var(--lantern-metal-deep)"/>
            <stop offset=".83" style="stop-color: var(--lantern-metal-reflect)"/>
            <stop offset="1" style="stop-color: var(--lantern-metal-rim)"/>
          </linearGradient>
          <linearGradient id="lanternEdge">
            <stop offset="0" style="stop-color: var(--lantern-edge-left)"/>
            <stop offset=".4" style="stop-color: var(--lantern-edge-highlight)"/>
            <stop offset=".7" style="stop-color: var(--lantern-edge-mid)"/>
            <stop offset="1" style="stop-color: var(--lantern-edge-right)"/>
          </linearGradient>
          <linearGradient id="lanternSide">
            <stop offset="0" style="stop-color: var(--lantern-side-outer)" stop-opacity=".82"/>
            <stop offset=".5" style="stop-color: var(--lantern-side-middle)" stop-opacity=".28"/>
            <stop offset="1" style="stop-color: var(--lantern-side-inner)" stop-opacity=".72"/>
          </linearGradient>
          <linearGradient id="lanternShade" x2="0" y2="1">
            <stop offset="0" style="stop-color: var(--lantern-shade-top); stop-opacity: var(--lantern-shade-top-opacity)"/>
            <stop offset=".33" style="stop-color: var(--lantern-shade-upper)" stop-opacity="0"/>
            <stop offset=".86" style="stop-color: var(--lantern-shade-lower)" stop-opacity="0"/>
            <stop offset="1" style="stop-color: var(--lantern-shade-bottom)" stop-opacity=".42"/>
          </linearGradient>
          <pattern id="lanternGrain" width="5.7" height="7.4" patternUnits="userSpaceOnUse">
            <path d="M0 1.1L5.7 1.5M2.5 0L2.1 7.4M0 5.2L5.7 4.9" stroke="#714524" stroke-width=".25" opacity=".3"/>
            <path d="M0 3.5L5.7 3.2M4.5 0L4.2 7.4" stroke="#fff6d6" stroke-width=".35" opacity=".36"/>
          </pattern>
          <linearGradient id="lanternSun" x2=".75" y2="1">
            <stop offset="0" stop-color="#fffdf0" stop-opacity=".85"/>
            <stop offset=".3" stop-color="#fff3cf" stop-opacity=".35"/>
            <stop offset=".6" stop-color="#fff3cf" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <use href="#lanternShape" fill="url(#lanternPaper)"/>
        <path d="M266 108C239 129 224 148 214 166Q238 203 267 213H283Q258 160 284 108Z" fill="url(#lanternSide)" class="lantern-sides"/>
        <path d="M374 108C401 129 416 148 426 166Q402 203 373 213H357Q382 160 356 108Z" fill="url(#lanternSide)" class="lantern-sides"/>
        <use href="#lanternShape" fill="url(#lanternShade)" class="lantern-depth"/>
        <use href="#lanternShape" fill="url(#lanternGrain)" class="lantern-weave"/>
        <g class="lantern-fibres" clip-path="url(#lanternClip)" fill="none" stroke-linecap="round">
          <path d="${darkFibres}" stroke="#a27038" stroke-width=".85" opacity=".55"/>
          <path d="${paleFibres}" stroke="#fffef7" stroke-width="1.1" opacity=".85"/>
        </g>
      </svg>
      <svg class="lantern-fire" ${box}>
        <g clip-path="url(#lanternClip)">
          <ellipse class="lantern-heart" cx="320" cy="208" rx="68" ry="85" fill="url(#lanternHot)"/>
          <g class="lantern-tongues">
            <path d="M320 212C303 205 308 191 315 182Q325 169 320 160Q343 189 330 206Z" fill="#fff5c3" opacity=".24"/>
            <path d="M320 212Q310 201 324 185Q335 201 320 212Z" fill="#ffffe6" opacity=".3"/>
          </g>
        </g>
      </svg>
      <svg class="lantern-case" ${box}>
        <path d="M320 44L327 57L322 67H318L313 57Z" fill="url(#lanternBronze)" style="stroke: var(--lantern-bevel-finial)" stroke-width=".8"/>
        <path d="M258 99Q271 82 293 72Q310 65 320 64Q330 65 347 72Q369 82 382 99L390 109H250Z" fill="url(#lanternBronze)" style="stroke: var(--lantern-bevel-dome)"/>
        <path d="M320 69Q290 80 278 99M320 69Q350 80 362 99" fill="none" style="stroke: var(--lantern-shine-ribs)" stroke-width="1.15" opacity=".5"/>
        <path d="M260 100H380" style="stroke: var(--lantern-shine-collar)" opacity=".6"/>
        <path d="M250 108H390" style="stroke: var(--lantern-outline-brim)" stroke-width="6"/>
        <path d="M254 111H386" style="stroke: var(--lantern-shine-brim)" stroke-width="1.2" opacity=".8"/>
        <use href="#lanternShape" fill="none" style="stroke: var(--lantern-outline-body)" stroke-width="7"/>
        <use href="#lanternShape" fill="none" stroke="url(#lanternEdge)" stroke-width="2.4"/>
        <path d="M282 109Q254 166 277 213M358 109Q386 166 363 213" fill="none" style="stroke: var(--lantern-crease)" stroke-width="13" opacity=".23"/>
        <path d="M281 109Q253 166 276 213M359 109Q387 166 364 213" fill="none" stroke="url(#lanternBronze)" stroke-width="5"/>
        <path d="M283 111Q258 166 278 210M357 111Q382 166 362 210" fill="none" style="stroke: var(--lantern-glint)" stroke-width="1.25" opacity=".8"/>
        <path d="M227 166l9-14 9 14-9 14zM395 166l9-14 9 14-9 14z" style="fill: var(--lantern-lozenge)" opacity=".4"/>
        <g class="lantern-sun">
          <path d="M258 99Q271 82 293 72Q310 65 320 64Q330 65 347 72Q369 82 382 99L390 109H250Z" fill="url(#lanternSun)"/>
          <use href="#lanternShape" fill="url(#lanternSun)" opacity=".4"/>
          <path d="M214 166C220 147 242 124 266 108H300M258 99Q271 82 293 72Q306 66 318 64M313 57L320 44" fill="none" stroke="#fffbea" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        ${words(lines)}
        <path d="M250 211H390L385 219H255Z" fill="url(#lanternEdge)" style="stroke: var(--lantern-bevel-ledge)" stroke-width=".7"/>
        <path d="M260 219H380L366 239H274Z" fill="url(#lanternBronze)" style="stroke: var(--lantern-bevel-base)"/>
        <path d="M262 222H378" style="stroke: var(--lantern-shine-base-top)" opacity=".8"/>
        <path d="M275 237H365" style="stroke: var(--lantern-shine-base-bottom)" opacity=".6"/>
        <g class="lantern-sun">
          <path d="M260 219H380L366 239H274Z" fill="url(#lanternSun)"/>
          <path d="M252 211H312" fill="none" stroke="#fffbea" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        <ellipse class="lantern-opening" cx="320" cy="239" rx="24" ry="3" style="fill: var(--lantern-hole)"/>
        <ellipse cx="320" cy="240" rx="20" ry="9" fill="url(#lanternHot)" class="lantern-spill"/>
        <path d="M309 239Q320 243 331 239" fill="none" stroke="#e2a45a" stroke-width=".8" opacity=".65"/>
      </svg>
      </span>
      <span class="lantern-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    `.replace(/\n\s*/g, '')
  }

  /* Each link lists its words in data-words, with | between lines. */
  window.drawLantern = function (link) {
    link.innerHTML = draw(link.dataset.words.split('|'))
  }

  document.querySelectorAll('.hero-lantern[data-words]').forEach(window.drawLantern)
})()
