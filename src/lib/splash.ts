/**
 * The splash in index.html (#splash): the animated logo shown while the app loads. It is plain HTML and
 * CSS, so it shows before the JavaScript arrives. SplashGate (App.tsx) calls hideSplash() once the first
 * page is ready: it fades out (200 ms, see index.html) and is then removed.
 */
export function hideSplash() {
  const splash = document.getElementById('splash')
  if (!splash) return
  splash.classList.add('splash-hide')
  splash.addEventListener('transitionend', () => splash.remove(), { once: true })
  setTimeout(() => splash.remove(), 400) // in case no fade runs (reduced motion)
}
