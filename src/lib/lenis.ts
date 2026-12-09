export function initLenis() {
  return null
}

export function scrollToTop(immediate = false) {
  window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' })
}
