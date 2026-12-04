// Runs `cb` once the site loading screen has lifted (immediately if it already has).
// Reveal animations use this so they don't play out behind the loading screen,
// e.g. when a reload restores the scroll position into a section.
export function onSiteReady(cb: () => void) {
  const w = window as unknown as { __siteReady?: boolean };
  if (w.__siteReady) cb();
  else window.addEventListener('site:ready', cb, { once: true });
}
