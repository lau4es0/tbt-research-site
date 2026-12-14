// Tiny event bus between islands. Islands are separate React roots, so they
// talk through window events instead of shared state.

export const INSPECT_EVENT = 'tbt:inspect';
export const PALETTE_EVENT = 'tbt:palette';
export const ANNOUNCE_EVENT = 'tbt:announce';
export const HERO_PULSE_EVENT = 'tbt:hero-pulse';
export const SCALE_SELECT_EVENT = 'tbt:scale-select';
export const FINDING_FRAME_EVENT = 'tbt:finding-frame';
export const METHOD_STEP_EVENT = 'tbt:method-step';

export type InspectDetail = { id: string };

export function pulseHero(id?: string) {
  window.dispatchEvent(new CustomEvent<{ id?: string }>(HERO_PULSE_EVENT, { detail: { id } }));
}

export function selectScale(id: string, source: 'lens' | 'ledger' = 'ledger') {
  window.dispatchEvent(new CustomEvent<{ id: string; source: 'lens' | 'ledger' }>(SCALE_SELECT_EVENT, { detail: { id, source } }));
}

export function setFindingFrame(id: string, frame: number) {
  window.dispatchEvent(new CustomEvent<{ id: string; frame: number }>(FINDING_FRAME_EVENT, { detail: { id, frame } }));
}

export function setMethodStep(id: string, step: number) {
  window.dispatchEvent(new CustomEvent<{ id: string; step: number }>(METHOD_STEP_EVENT, { detail: { id, step } }));
}

export function openInspector(id = '3WN7') {
  window.dispatchEvent(new CustomEvent<InspectDetail>(INSPECT_EVENT, { detail: { id } }));
}

export function openPalette() {
  window.dispatchEvent(new CustomEvent(PALETTE_EVENT));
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
  if (!root) return;
  root.removeAttribute('data-wait-tr');
  queueMicrotask(() => {
    (window as unknown as { __tbtTranslate?: (el: HTMLElement) => void }).__tbtTranslate?.(root);
  });
}
