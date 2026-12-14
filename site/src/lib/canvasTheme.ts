import { useEffect, useRef, type RefObject } from 'react';

export interface MineralPalette {
  dark: boolean;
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

const LIGHT_FALLBACK: MineralPalette = {
  dark: false,
  paper: '#F8F9FA',
  vellum: '#FFFFFF',
  stone: '#EEF1F5',
  ink: '#111418',
  inkMuted: '#525B6B',
  copper: '#C2410C',
  copperWash: 'rgba(194, 65, 12, 0.12)',
  verdigris: '#0F766E',
  verdigrisWash: 'rgba(15, 118, 110, 0.12)',
  cobalt: '#1D4ED8',
  cobaltWash: 'rgba(29, 78, 216, 0.12)',
  ochre: '#B45309',
  ochreWash: 'rgba(180, 83, 9, 0.12)',
  wine: '#9D174D',
  wineWash: 'rgba(157, 23, 77, 0.12)',
  rule: 'rgba(17, 20, 24, 0.09)',
  ruleStrong: 'rgba(17, 20, 24, 0.24)',
  fontMono: "'IBM Plex Mono', ui-monospace, monospace",
  fontSans: "'Albert Sans Variable', -apple-system, BlinkMacSystemFont, sans-serif",
  fontSerif: "'Albert Sans Variable', -apple-system, BlinkMacSystemFont, sans-serif",
};

const DARK_FALLBACK: MineralPalette = {
  dark: true,
  paper: '#0E131D',
  vellum: '#141B29',
  stone: '#1B2436',
  ink: '#F1F5F9',
  inkMuted: '#94A3B8',
  copper: '#FB923C',
  copperWash: 'rgba(251, 146, 60, 0.16)',
  verdigris: '#2DD4BF',
  verdigrisWash: 'rgba(45, 212, 191, 0.16)',
  cobalt: '#60A5FA',
  cobaltWash: 'rgba(96, 165, 250, 0.16)',
  ochre: '#FBBF24',
  ochreWash: 'rgba(251, 191, 36, 0.16)',
  wine: '#F472B6',
  wineWash: 'rgba(244, 114, 182, 0.16)',
  rule: 'rgba(241, 245, 249, 0.12)',
  ruleStrong: 'rgba(241, 245, 249, 0.28)',
  fontMono: "'IBM Plex Mono', ui-monospace, monospace",
  fontSans: "'Albert Sans Variable', -apple-system, BlinkMacSystemFont, sans-serif",
  fontSerif: "'Albert Sans Variable', -apple-system, BlinkMacSystemFont, sans-serif",
};

export function readMineralPalette(dark = false, el?: Element | null): MineralPalette {
  const fb = dark ? DARK_FALLBACK : LIGHT_FALLBACK;
  if (typeof window === 'undefined') return fb;
  const s = getComputedStyle(el || document.documentElement);
  const pick = (prop: string, fallback: string) => s.getPropertyValue(prop).trim() || fallback;
  return {
    dark,
    paper: pick('--paper', fb.paper),
    vellum: pick('--vellum', fb.vellum),
    stone: pick('--stone', fb.stone),
    ink: pick('--ink', fb.ink),
    inkMuted: pick('--ink-muted', fb.inkMuted),
    copper: pick('--copper', fb.copper),
    copperWash: pick('--copper-wash', fb.copperWash),
    verdigris: pick('--verdigris', fb.verdigris),
    verdigrisWash: pick('--verdigris-wash', fb.verdigrisWash),
    cobalt: pick('--cobalt', fb.cobalt),
    cobaltWash: pick('--cobalt-wash', fb.cobaltWash),
    ochre: pick('--ochre', fb.ochre),
    ochreWash: pick('--ochre-wash', fb.ochreWash),
    wine: pick('--wine', fb.wine),
    wineWash: pick('--wine-wash', fb.wineWash),
    rule: pick('--rule', fb.rule),
    ruleStrong: pick('--rule-strong', fb.ruleStrong),
    fontMono: pick('--font-mono', fb.fontMono),
    fontSans: pick('--font-sans', fb.fontSans),
    fontSerif: pick('--font-sans', fb.fontSerif),
  };
}

export function withAlpha(hexOrRgba: string, alpha: number): string {
  const clean = hexOrRgba.trim();
  const a = Math.max(0, Math.min(1, alpha));
  if (clean.startsWith('rgba(') || clean.startsWith('rgb(')) {
    const nums = clean.match(/[\d.]+/g);
    if (nums && nums.length >= 3) {
      return `rgba(${nums[0]}, ${nums[1]}, ${nums[2]}, ${a})`;
    }
    return clean;
  }
  if (!clean.startsWith('#')) return clean;
  const raw = clean.slice(1);
  const full = raw.length === 3 ? raw.replace(/(.)/g, '$1$1') : raw;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return clean;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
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
 * DPR-aware 60fps Canvas loop that auto-adapts light/dark biotech theme palettes,
 * pauses immediately when off-screen or tab-hidden, and repaints on langchange.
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

    const surfaceHost = canvas.closest('.band-dark, .ms-stage-dark');
    const isDark = surfaceHost !== null;
    let pal = readMineralPalette(isDark, surfaceHost);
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
      pal = readMineralPalette(isDark, surfaceHost);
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
