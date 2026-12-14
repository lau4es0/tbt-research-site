import { useEffect, useRef, type RefObject } from 'react';

export interface MineralPalette {
  paper: string;
  vellum: string;
  stone: string;
  ink: string;
  inkMuted: string;
  copper: string;
  copperWash: string;
  verdigris: string;
  verdigrisWash: string;
  cobalt: string;
  cobaltWash: string;
  ochre: string;
  ochreWash: string;
  wine: string;
  wineWash: string;
  rule: string;
  ruleStrong: string;
  fontMono: string;
  fontSans: string;
  fontSerif: string;
}

const FALLBACK_PALETTE: MineralPalette = {
  paper: '#F5F3EE',
  vellum: '#FAF9F6',
  stone: '#ECE9E1',
  ink: '#111110',
  inkMuted: '#575550',
  copper: '#9A4A2E',
  copperWash: '#F3E4DC',
  verdigris: '#1D6B66',
  verdigrisWash: '#E2EEEC',
  cobalt: '#2A4B7C',
  cobaltWash: '#E4EBF3',
  ochre: '#8F5E10',
  ochreWash: '#F4EAD6',
  wine: '#6E264D',
  wineWash: '#F0E3EA',
  rule: 'rgba(17, 17, 16, 0.13)',
  ruleStrong: 'rgba(17, 17, 16, 0.32)',
  fontMono: "'IBM Plex Mono', ui-monospace, monospace",
  fontSans: "'Albert Sans Variable', 'Helvetica Neue', Arial, sans-serif",
  fontSerif: "'Newsreader Variable', Georgia, serif",
};

export function readMineralPalette(): MineralPalette {
  if (typeof window === 'undefined') return FALLBACK_PALETTE;
  const s = getComputedStyle(document.documentElement);
  const pick = (prop: string, fb: string) => s.getPropertyValue(prop).trim() || fb;
  return {
    paper: pick('--paper', FALLBACK_PALETTE.paper),
    vellum: pick('--vellum', FALLBACK_PALETTE.vellum),
    stone: pick('--stone', FALLBACK_PALETTE.stone),
    ink: pick('--ink', FALLBACK_PALETTE.ink),
    inkMuted: pick('--ink-muted', FALLBACK_PALETTE.inkMuted),
    copper: pick('--copper', FALLBACK_PALETTE.copper),
    copperWash: pick('--copper-wash', FALLBACK_PALETTE.copperWash),
    verdigris: pick('--verdigris', FALLBACK_PALETTE.verdigris),
    verdigrisWash: pick('--verdigris-wash', FALLBACK_PALETTE.verdigrisWash),
    cobalt: pick('--cobalt', FALLBACK_PALETTE.cobalt),
    cobaltWash: pick('--cobalt-wash', FALLBACK_PALETTE.cobaltWash),
    ochre: pick('--ochre', FALLBACK_PALETTE.ochre),
    ochreWash: pick('--ochre-wash', FALLBACK_PALETTE.ochreWash),
    wine: pick('--wine', FALLBACK_PALETTE.wine),
    wineWash: pick('--wine-wash', FALLBACK_PALETTE.wineWash),
    rule: pick('--rule', FALLBACK_PALETTE.rule),
    ruleStrong: pick('--rule-strong', FALLBACK_PALETTE.ruleStrong),
    fontMono: pick('--font-mono', FALLBACK_PALETTE.fontMono),
    fontSans: pick('--font-sans', FALLBACK_PALETTE.fontSans),
    fontSerif: pick('--font-serif', FALLBACK_PALETTE.fontSerif),
  };
}

export function withAlpha(hex: string, alpha: number): string {
  const clean = hex.trim();
  if (!clean.startsWith('#')) return clean;
  const raw = clean.slice(1);
  const full = raw.length === 3 ? raw.replace(/(.)/g, '$1$1') : raw;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return clean;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

export function isTurkish(): boolean {
  return typeof document !== 'undefined' && document.documentElement.getAttribute('data-lang') === 'tr';
}

export type CanvasFrame = {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  t: number;
  dt: number;
  reduced: boolean;
  pal: MineralPalette;
};

/**
 * DPR-aware 60fps Canvas loop that pauses immediately when off-screen or tab-hidden,
 * and paints a single crisp deterministic frame when prefers-reduced-motion is active.
 */
export function useCanvasLoop(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  draw: (frame: CanvasFrame) => void,
  active = true,
) {
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pal = readMineralPalette();
    const pref = matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = pref.matches;
    let visible = true;
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let width = 0;
    let height = 0;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextW !== width || nextH !== height || canvas.width !== Math.round(nextW * dpr) || canvas.height !== Math.round(nextH * dpr)) {
        width = nextW;
        height = nextH;
        canvas.width = Math.round(nextW * dpr);
        canvas.height = Math.round(nextH * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      } else {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    const paintOnce = (dt = 0) => {
      syncSize();
      if (width < 2 || height < 2) return;
      ctx.clearRect(0, 0, width, height);
      drawRef.current({ ctx, width, height, t: elapsed, dt, reduced, pal });
    };

    const tick = (now: number) => {
      raf = 0;
      if (!visible || !active || document.hidden) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;
      paintOnce(dt);
      if (!reduced) {
        raf = requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (!active) return;
      last = performance.now();
      paintOnce(0);
      if (!reduced && visible && !document.hidden && !raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && active) start();
        else stop();
      },
      { rootMargin: '80px 0px', threshold: 0.01 },
    );
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      paintOnce(0);
    });
    ro.observe(canvas);

    const onPref = () => {
      reduced = pref.matches;
      stop();
      start();
    };
    const onVis = () => {
      if (document.hidden) stop();
      else if (visible && active) start();
    };
    const onLang = () => {
      paintOnce(0);
    };

    pref.addEventListener('change', onPref);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('langchange', onLang);

    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      pref.removeEventListener('change', onPref);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('langchange', onLang);
    };
  }, [canvasRef, active]);
}
