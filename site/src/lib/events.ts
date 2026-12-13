// Tiny event bus between islands. Islands are separate React roots, so they
// talk through window events instead of shared state.

export const INSPECT_EVENT = 'tbt:inspect';
export const PALETTE_EVENT = 'tbt:palette';
export const TRACK_EVENT = 'tbt:track';
export const ANNOUNCE_EVENT = 'tbt:announce';

export type InspectDetail = { id: string };
export type TrackDetail = { id: string };

export function openInspector(id = '3WN7') {
  window.dispatchEvent(new CustomEvent<InspectDetail>(INSPECT_EVENT, { detail: { id } }));
}

export function openPalette() {
  window.dispatchEvent(new CustomEvent(PALETTE_EVENT));
}

export function selectTrack(id: string) {
  window.dispatchEvent(new CustomEvent<TrackDetail>(TRACK_EVENT, { detail: { id } }));
}

export function announce(message: string) {
  window.dispatchEvent(new CustomEvent<string>(ANNOUNCE_EVENT, { detail: message }));
}

/** Scroll to an in-page anchor, through Lenis when it runs. */
export function scrollToHash(hash: string) {
  if (hash.startsWith('/')) { window.location.assign(hash); return; }
  if (!/^#[a-z0-9_-]+$/i.test(hash)) return;
  const target = document.querySelector<HTMLElement>(hash);
  if (!target && location.pathname !== '/') { window.location.assign('/' + hash); return; }
  if (!target) return;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).__lenis;
  if (lenis) lenis.scrollTo(target, { offset: -8 });
  else target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  history.replaceState(null, '', hash);
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** React needs the original English text through hydration. The translator
 * observes removal of this marker as soon as React commits the island. */
export function readyForTranslation(root: HTMLElement | null) {
  root?.removeAttribute('data-wait-tr');
}
