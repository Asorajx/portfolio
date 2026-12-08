/* =========================
   Page Setup
   ========================= */

/* The featured counter opens a project, and the dock follows the theme. */
window.ProjectPage = (function setupPage() {
  const root = document.documentElement
  const themeSelect = document.getElementById('themeSelect')

  /* Where a transition starts: the middle of whatever was clicked. */
  function originOf(element) {
    const box = element.getBoundingClientRect()

    return { x: box.left + box.width / 2, y: box.top + box.height / 2, element }
  }

  function start({ fx, dock }) {
    window.dockPinned = true
    window.Room.init({ dock, className: `room-${root.dataset.variant}` })

    /* The featured badges on the counter use this to open a project. */
    window.DrawerCabinet = { open: (id, element) => open(id, element, fx) }

    /* The colour from the last page clears to show the project. */
    if (window.projectArrival) {
      window.Fx.flood({ ...window.projectArrival, ...window.floodOptions }).reveal()
      root.classList.remove('is-arriving')
      root.style.background = ''
    }

    new MutationObserver(() => {
      themeSelect.dispatchEvent(new Event('change'))
    }).observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  }

  function open(id, element, fx) {
    window.Room.open(id, { ...originOf(element), fx: options => fx(options, element) })
  }

  return { start, open, originOf }
})()
