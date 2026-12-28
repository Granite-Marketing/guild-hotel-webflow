// Runs inside the page. Every handwriting heading (marked by scriptReveal.ts) that the pre-hide rule in reveal-prehide.css does not
// list, so its finished text would flash before it draws. Lifting .reveal-ready and putting it back in one go paints nothing.
export function handwritingCoverProblems() {
  const root = document.documentElement
  const wasReady = root.classList.contains('reveal-ready')
  root.classList.remove('reveal-ready')
  const missing = [...document.querySelectorAll('[data-script-reveal]')].filter((heading) => getComputedStyle(heading).animationName !== 'script-failsafe')
  if (wasReady) root.classList.add('reveal-ready')
  return missing.map((heading) => `handwriting heading "${heading.textContent.trim().slice(0, 40)}" (.${heading.className}) is missing from reveal-prehide.css, so it flashes before it draws`)
}
