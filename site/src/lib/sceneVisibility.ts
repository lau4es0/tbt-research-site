import { useEffect, useState, type RefObject } from 'react';

let supported: boolean | undefined;
function webglAvailable() {
  if (supported !== undefined) return supported;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    supported = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    supported = false;
  }
  return supported;
}

// A single visible 3D viewport gets exclusive GPU ownership. When off-screen
// or occluded by a modal drawer, frameloop drops to 'never' so canvases never compete.
const views = new Map<Element, { ratio: number; set: (value: boolean) => void }>();
function sync() {
  let owner: Element | undefined;
  let highest = 0;
  if (supported && !document.hidden && !document.querySelector('[aria-modal="true"]')) {
    for (const [el, view] of views) {
      if (view.ratio > highest) {
        owner = el;
        highest = view.ratio;
      }
    }
  }
  for (const [el, view] of views) view.set(el === owner);
}

export function useSceneVisibility(ref: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const pref = matchMedia('(prefers-reduced-motion: reduce)');
    const onPref = () => setReduced(pref.matches);
    onPref();
    pref.addEventListener('change', onPref);

    const view = { ratio: 0, set: setActive };
    views.set(el, view);

    const inset = Math.ceil(document.getElementById('nav')?.getBoundingClientRect().height ?? 0) + 1;
    const observer = new IntersectionObserver(
      ([entry]) => {
        view.ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
        if (view.ratio > 0 && webglAvailable()) setMounted(true);
        sync();
      },
      { rootMargin: `-${inset}px 0px 0px 0px`, threshold: [0, 0.001, 0.25, 0.5, 0.75, 1] },
    );
    observer.observe(el);

    let hasDialog = !!document.querySelector('[aria-modal="true"]');
    const modal = new MutationObserver(() => {
      const open = !!document.querySelector('[aria-modal="true"]');
      if (open !== hasDialog) {
        hasDialog = open;
        sync();
      }
    });
    modal.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('visibilitychange', sync);

    return () => {
      observer.disconnect();
      modal.disconnect();
      document.removeEventListener('visibilitychange', sync);
      pref.removeEventListener('change', onPref);
      views.delete(el);
      sync();
    };
  }, [ref]);

  return {
    active,
    mounted,
    reduced,
    frameloop: !active ? ('never' as const) : ('demand' as const),
  };
}

export function isSoftwareWebGL(gl: { getContext(): WebGLRenderingContext | WebGL2RenderingContext }): boolean {
  try {
    const ctx = gl.getContext();
    const dbg = ctx.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg ? String(ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    return /swiftshader|llvmpipe|software|mesa offscreen/i.test(renderer);
  } catch {
    return false;
  }
}

