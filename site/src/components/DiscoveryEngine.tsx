import { lazy, Suspense, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { circuitNodes, loops, plots, scaleStops, tracks, type NodeId, type PlotId } from '../data/platform';
import { grants } from '../data/grants';
import { publications } from '../data/publications';
import { readyForTranslation, TRACK_EVENT, announce, type TrackDetail } from '../lib/events';
import type { Track } from '../data/publications';

/* ==================================================================
   1. The scale ruler: ten decades on a log axis, four snap points
   ================================================================== */
// Match the static HTML on the first render, then honour the device setting.
function useMotionPreference() {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return !mounted || reduced;
}

const ScaleScene = lazy(() => import('./ScaleScene'));

/* What each specimen is, said plainly under the picture. */
const SPECIMEN: { caption: string; legend?: { label: string; color: string }[] }[] = [
  { caption: 'A small molecule shown atom by atom. Curcumin, a natural product, stands in as an illustration of scale.' },
  { caption: 'KEAP1 Kelch domain bound to an NRF2 peptide, built from PDB 3WN7. The molecule now sits at the binding pocket.' },
  { caption: 'One cell with its membrane drawn see-through. The protein is the small speck in the cytoplasm. Illustrative.' },
  {
    caption: 'A tumour spheroid with a wedge cut away to show its layers. The cell sits on the cut face, in the outer rim. Illustrative.',
    legend: [
      { label: 'Proliferating rim', color: '#3A8C84' },
      { label: 'Quiescent layer', color: '#D3B064' },
      { label: 'Necrotic core', color: '#6E4A5E' },
      { label: 'Immune cells', color: '#B4552F' },
    ],
  },
];

const DECADE_MIN = -11;
const DECADE_MAX = -2;
const toPct = (exp: number) => ((exp - DECADE_MIN) / (DECADE_MAX - DECADE_MIN)) * 100;

/** Pin the scale walk-through to the scroll on wide screens with motion allowed. */
function usePinned() {
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const wd = matchMedia('(min-width: 960px)');
    const rm = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPinned(wd.matches && !rm.matches);
    sync();
    wd.addEventListener('change', sync);
    rm.addEventListener('change', sync);
    return () => {
      wd.removeEventListener('change', sync);
      rm.removeEventListener('change', sync);
    };
  }, []);
  return pinned;
}

type LenisLike = { scrollTo: (target: number, opts?: { duration?: number }) => void };

function ScaleRuler({ modelUrl }: { modelUrl: string }) {
  const [active, setActive] = useState(1);
  const [webgl, setWebgl] = useState(false);
  // A jump directly to a finding should never initialise a second 3D scene.
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const gl = document.createElement('canvas').getContext('webgl2');
      if (gl) {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        setWebgl(true);
      }
    }, { rootMargin: '180px' });
    io.observe(viewport.current!);
    return () => io.disconnect();
  }, []);
  const poster = <img className="scale-static" alt="" loading="lazy" src={`/models/scale-${active}.webp`} />;
  const track = useRef<HTMLDivElement>(null);
  const story = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  const pinned = usePinned();
  const stop = scaleStops[active];
  const baseId = useId();
  const n = scaleStops.length;

  // Scroll progress through the tall story container drives the stop and a continuous cursor.
  const { scrollYProgress } = useScroll({ target: story, offset: ['start start', 'end end'] });
  const pcts = scaleStops.map((s) => toPct(s.exponent));
  const inputs = [0, ...scaleStops.map((_, i) => (i + 0.5) / n), 1];
  const cursorPct = useTransform(scrollYProgress, inputs, [pcts[0], ...pcts, pcts[n - 1]]);
  const cursorLeft = useTransform(cursorPct, (v) => `${v}%`);
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);
  // Continuous zoom level for the 3D scene: holds on each stop, eases between them.
  const levelRef = useRef<number | null>(null);
  const toLevel = (v: number) => {
    const x = Math.min(n - 1, Math.max(0, v * n - 0.5));
    const m = Math.min(n - 2, Math.floor(x));
    const f = x - m;
    const g = f <= 0.15 ? 0 : f >= 0.85 ? 1 : ((f - 0.15) / 0.7) ** 2 * (3 - 2 * ((f - 0.15) / 0.7));
    return m + g;
  };
  useEffect(() => {
    levelRef.current = pinned && !reduced ? toLevel(scrollYProgress.get()) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinned, reduced]);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!pinned) return;
    if (!reduced) levelRef.current = toLevel(v);
    const i = Math.min(n - 1, Math.max(0, Math.floor(v * n)));
    if (i !== active) {
      setActive(i);
      announce(`${scaleStops[i].label}: ${scaleStops[i].title}`);
    }
  });

  const ticks = useMemo(() => {
    const out: { pct: number; major: boolean; exp?: number }[] = [];
    for (let e = DECADE_MIN; e <= DECADE_MAX; e++) {
      out.push({ pct: toPct(e), major: true, exp: e });
      if (e < DECADE_MAX) for (let k = 2; k <= 9; k++) out.push({ pct: toPct(e + Math.log10(k)), major: false });
    }
    return out;
  }, []);

  const nearestStop = (clientX: number) => {
    const el = track.current;
    if (!el) return active;
    const r = el.getBoundingClientRect();
    const pct = ((clientX - r.left) / r.width) * 100;
    let best = 0;
    scaleStops.forEach((s, i) => {
      if (Math.abs(toPct(s.exponent) - pct) < Math.abs(toPct(scaleStops[best].exponent) - pct)) best = i;
    });
    return best;
  };

  const dragging = useRef(false);
  const select = (i: number) => {
    if (pinned && story.current) {
      // Scroll to the middle of that stop's stretch; the scroll then sets the stop.
      const el = story.current;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const span = el.offsetHeight - window.innerHeight;
      const y = top + span * ((i + 0.5) / n);
      const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
      if (lenis) lenis.scrollTo(y, { duration: 1.1 });
      else window.scrollTo({ top: y, behavior: 'smooth' });
      return;
    }
    if (i === active) return;
    setActive(i);
    announce(`${scaleStops[i].label}: ${scaleStops[i].title}`);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') select(Math.min(active + 1, n - 1));
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') select(Math.max(active - 1, 0));
    else if (e.key === 'Home') select(0);
    else if (e.key === 'End') select(n - 1);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={story} className={pinned ? 'scale-story is-pinned' : 'scale-story'} style={pinned ? { height: `${n * 75 + 40}vh` } : undefined}>
      <div className="scale-sticky">
        <div className="scale-stage">
          <figure className="scale-art">
            <div className="scale-art-box" ref={viewport} aria-hidden="true">
              {webgl ? <Suspense fallback={poster}>
                <ScaleScene index={active} levelRef={levelRef} modelUrl={modelUrl} reduced={!!reduced} />
              </Suspense> : poster}
              <span className="scale-art-label mono">{stop.label}</span>
              <span className="scale-art-hint">Drag to turn. Point at a part to name it.</span>
            </div>
            <figcaption className="scale-caption">
              <span className="scale-caption-text">{SPECIMEN[active].caption}</span>
              {SPECIMEN[active].legend && (
                <span className="scale-legend-chips">
                  {SPECIMEN[active].legend!.map((l) => (
                    <span key={l.label} className="scale-chip">
                      <span className="scale-chip-dot" style={{ background: l.color }} />
                      {l.label}
                    </span>
                  ))}
                </span>
              )}
            </figcaption>
          </figure>

          <div id={`${baseId}-panel`} className="ruler-readout" role="tabpanel" aria-labelledby={`${baseId}-tab-${active}`}>
            <p className="scale-count mono">
              {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
            </p>
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={stop.label}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: reduced ? 0 : 0.32, ease: [0.25, 1, 0.5, 1] }}
              >
                <p className="ruler-title">{stop.title}</p>
                <ul>
                  {stop.items.map((it, k) => (
                    <motion.li
                      key={it}
                      initial={reduced ? false : { opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : 0.12 + k * 0.08, ease: [0.25, 1, 0.5, 1] }}
                    >
                      {it}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
            {pinned && <p className="scale-hint">Keep scrolling to zoom out.</p>}
          </div>
        </div>

        <div className="ruler">
          <div
            ref={track}
            className="ruler-track"
            onPointerDown={(e) => {
              dragging.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              select(nearestStop(e.clientX));
            }}
            onPointerMove={(e) => dragging.current && !pinned && select(nearestStop(e.clientX))}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
          >
            {pinned && <motion.span className="ruler-fill" aria-hidden="true" style={{ scaleX: fill }} />}
            <div className="ruler-ticks" aria-hidden="true">
              {ticks.map((t, i) => (
                <span key={i} className={t.major ? 'tick tick-major' : 'tick'} style={{ left: `${t.pct}%` }}>
                  {t.major && t.exp !== undefined && t.exp % 3 === 1 ? <em className="mono">10{toSup(t.exp)}</em> : null}
                </span>
              ))}
            </div>
            {pinned ? (
              <motion.span className="ruler-cursor" aria-hidden="true" style={{ left: cursorLeft }} />
            ) : (
              <motion.span
                className="ruler-cursor"
                aria-hidden="true"
                initial={false}
                animate={{ left: `${toPct(stop.exponent)}%` }}
                transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 30 }}
              />
            )}
            <div className="ruler-stops" role="tablist" aria-label="Scale" onKeyDown={onKey}>
              {scaleStops.map((s, i) => (
                <button
                  key={s.label}
                  id={`${baseId}-tab-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={i === active ? 0 : -1}
                  className="ruler-stop mono"
                  style={{ left: `${toPct(s.exponent)}%` }}
                  onClick={() => select(i)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
   Schematic drawings for each scale. Generic shapes, not specific compounds.
   ------------------------------------------------------------------ */
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const toSup = (n: number) => String(n).split('').map((c) => SUP[c] ?? c).join('');

/* ==================================================================
   2. The closed-loop circuit
   ================================================================== */
const COL_X = [118, 340, 562, 784];
const RAIL_Y = { silico: 96, wet: 276 } as const;
const NODE_W = 176;
const NODE_H = 58;

const nodePos = (id: NodeId) => {
  const n = circuitNodes.find((c) => c.id === id)!;
  const col = circuitNodes.filter((c) => c.rail === n.rail).indexOf(n);
  return { x: COL_X[col], y: RAIL_Y[n.rail], rail: n.rail };
};

function loopPath(from: NodeId, to: NodeId): string {
  const a = nodePos(from);
  const b = nodePos(to);
  if (a.rail === 'silico' && b.rail === 'wet') {
    const y1 = a.y + NODE_H / 2;
    const y2 = b.y - NODE_H / 2;
    const mid = (y1 + y2) / 2;
    return `M ${a.x} ${y1} C ${a.x} ${mid}, ${b.x} ${mid}, ${b.x} ${y2}`;
  }
  // The return loop: out of the last wet-lab step, around the right edge, over the top, into the first in silico step.
  const xr = a.x + NODE_W / 2;
  const right = 886;
  const top = 26;
  const r = 14;
  return [
    `M ${xr} ${a.y}`,
    `H ${right - r}`,
    `Q ${right} ${a.y} ${right} ${a.y - r}`,
    `V ${top + r}`,
    `Q ${right} ${top} ${right - r} ${top}`,
    `H ${b.x + r}`,
    `Q ${b.x} ${top} ${b.x} ${top + r}`,
    `V ${b.y - NODE_H / 2}`,
  ].join(' ');
}

function Circuit({ track }: { track: Track }) {
  const def = tracks.find((t) => t.id === track)!;
  const id = 'c' + useId().replace(/[^a-z0-9]/gi, '');
  const sheet = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const el = sheet.current!;
    const resize = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width < 710));
    const observer = new IntersectionObserver(([entry]) => el.classList.toggle('running', entry.isIntersecting));
    resize.observe(el);
    observer.observe(el);
    return () => { resize.disconnect(); observer.disconnect(); };
  }, []);
  const W = compact ? 360 : 900, H = compact ? 442 : 340;
  const w = compact ? 137 : NODE_W, h = compact ? 68 : NODE_H;
  const pos = (key: NodeId) => {
    const p = nodePos(key);
    if (!compact) return p;
    return {x: p.rail === 'silico' ? 78 : 269, y: 78 + 99 * COL_X.indexOf(p.x)};
  };
  return (
    <div className={'circuit-sheet' + (compact ? ' compact' : '')} ref={sheet}>
      <svg className="circuit" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={def.label}>
        <defs>
          <marker id={id} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" fill="var(--ink)" />
          </marker>
        </defs>
        {circuitNodes.map((n,i) => {
          if (i % 4 === 3) return null;
          const a=pos(n.id), b=pos(circuitNodes[i+1].id);
          return <path key={n.id} className="c-rail-line" fill="none" markerEnd={`url(#${id})`}
            d={compact ? `M${a.x} ${a.y+h/2} V${b.y-h/2-2}` : `M${a.x+w/2} ${a.y} H${b.x-w/2-3}`} />;
        })}
        {loops.map(l => {
          const a=pos(l.from), b=pos(l.to);
          const on=def.loops.includes(l.id);
          const d = !compact ? loopPath(l.from,l.to) : l.id === 'l4'
            ? 'M337.5 375 H341 Q353 375 353 363 V22 Q353 10 341 10 H172 Q160 10 160 22 V68 Q160 78 150 78 H147'
            : `M146.5 ${a.y} C190 ${a.y} 158 ${b.y} 200.5 ${b.y}`;
          return <g key={l.id} className={on ? 'c-loop is-on' : 'c-loop'}>
            <path d={d} className="c-loop-base" markerEnd={`url(#${id})`} />
            {on && <g className={'signal' + (l.id === 'l4' ? ' return' : '')}>
              {[12,7,3].map(width => <path d={d} key={width} pathLength="1" className="c-loop-pulse" style={{strokeWidth:width}} />)}
            </g>}
          </g>;
        })}
        {circuitNodes.map(n => {
          const p = pos(n.id);
          return <g key={n.id} className={def.nodes.includes(n.id) ? 'c-node is-on' : 'c-node'}>
            <rect x={p.x-w/2} y={p.y-h/2} width={w} height={h} rx="2" />
          </g>;
        })}
      </svg>
      <span className="c-rail silico">In silico</span><span className="c-rail wet">Wet lab</span>
      {circuitNodes.map(n => {
        const p = pos(n.id);
        return <span key={n.id} className={def.nodes.includes(n.id) ? 'circuit-name is-on' : 'circuit-name'}
          style={{left: p.x/W*100+'%', top:p.y/H*100+'%',width:w/W*100+'%'}}>{n.label}</span>;
      })}
    </div>
  );
}

/* ==================================================================
   3. Schematic plots: shapes only, no values
   ================================================================== */
const PW = 280;
const PH = 150;
const PAD = { l: 26, r: 10, t: 12, b: 28 };

function curve(fn: (t: number) => number, n = 120): string {
  const w = PW - PAD.l - PAD.r;
  const h = PH - PAD.t - PAD.b;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = PAD.l + t * w;
    const y = PAD.t + (1 - fn(t)) * h;
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d;
}

function steps(fn: (t: number) => number, bins = 28): string {
  const w = PW - PAD.l - PAD.r;
  const h = PH - PAD.t - PAD.b;
  const bw = w / bins;
  let d = `M${PAD.l} ${PAD.t + h}`;
  for (let i = 0; i < bins; i++) {
    const y = PAD.t + (1 - fn((i + 0.5) / bins)) * h;
    d += ` V${y.toFixed(1)} H${(PAD.l + (i + 1) * bw).toFixed(1)}`;
  }
  return d + ` V${PAD.t + h}`;
}

const wobble = (t: number, seed: number) => 0.035 * Math.sin(t * 61 + seed) + 0.025 * Math.sin(t * 137 + seed * 2) + 0.015 * Math.sin(t * 233 + seed * 3);
const gauss = (t: number, mu: number, s: number) => Math.exp(-((t - mu) ** 2) / (2 * s * s));

const PLOT_PATHS: Record<PlotId, { main: string; ref?: string; fill?: boolean }> = {
  rmsd: {
    main: curve((t) => 0.12 + 0.62 * (1 - Math.exp(-t * 7)) + wobble(t, 1)),
    ref: curve((t) => 0.1 + 0.42 * (1 - Math.exp(-t * 9)) + wobble(t, 4) * 0.7),
  },
  dose: {
    main: curve((t) => 0.08 + 0.84 / (1 + Math.exp((t - 0.52) * 11))),
    ref: curve((t) => 0.08 + 0.84 / (1 + Math.exp((t - 0.74) * 11))),
  },
  ros: {
    main: steps((t) => 0.86 * gauss(t, 0.62, 0.12)),
    ref: steps((t) => 0.9 * gauss(t, 0.3, 0.09)),
    fill: true,
  },
  penetration: {
    main: curve((t) => 0.08 + 0.82 * Math.exp(-t * 3.4) + 0.06 * gauss(t, 0.18, 0.05)),
    ref: curve((t) => 0.08 + 0.82 * Math.exp(-t * 7)),
  },
};

function Plot({ id }: { id: PlotId }) {
  const meta = plots.find((p) => p.id === id)!;
  const paths = PLOT_PATHS[id];
  const h = PH - PAD.t - PAD.b;

  return (
    <figure className="plot">
      <figcaption>{meta.title}</figcaption>
      <div className="plot-graph">
      <svg viewBox={`0 0 ${PW} ${PH}`} role="img" aria-label={`${meta.title}, schematic: ${meta.y} against ${meta.x}, shape only, no measured values.`}>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={PAD.l} x2={PW - PAD.r} y1={PAD.t + g * h} y2={PAD.t + g * h} className="p-grid" />
        ))}
        <line x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={PAD.t + h} className="p-axis" />
        <line x1={PAD.l} x2={PW - PAD.r} y1={PAD.t + h} y2={PAD.t + h} className="p-axis" />
        {paths.ref && <path d={paths.ref} className="p-ref" pathLength="1" />}
        <path d={paths.main} className={paths.fill ? 'p-main p-fill' : 'p-main'} pathLength="1" />
      </svg>
      <span className="axis-x">{meta.x}</span><span className="axis-y">{meta.y}</span>
      </div>
    </figure>
  );
}

/* ==================================================================
   The section body
   ================================================================== */
const TRACK_COLOUR: Record<Track, string> = {
  ferroptosis: 'var(--clay)',
  immuno: 'var(--ochre)',
  neuro: 'var(--plum)',
  vascular: 'var(--teal)',
};

export default function DiscoveryEngine({ modelUrl = '/models/hero.glb' }: { modelUrl?: string }) {
  const [active, setActive] = useState<Track>('ferroptosis');
  const def = tracks.find((t) => t.id === active)!;
  const tabsId = useId();
  const reducedMotion = useMotionPreference();

  useEffect(() => {
    const onTrack = (e: Event) => {
      const id = (e as CustomEvent<TrackDetail>).detail?.id as Track | undefined;
      if (id && tracks.some((t) => t.id === id)) setActive(id);
    };
    window.addEventListener(TRACK_EVENT, onTrack);
    return () => window.removeEventListener(TRACK_EVENT, onTrack);
  }, []);

  const linkedGrants = grants.filter((g) => g.tracks.includes(active));
  const linkedPapers = publications.filter((p) => p.tracks.includes(active));

  const choose = (id: Track) => {
    setActive(id);
    announce(`${tracks.find((t) => t.id === id)?.label} selected`);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const i = tracks.findIndex((t) => t.id === active);
    let next = i;
    if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tracks.length - 1;
    else if (e.key === 'ArrowRight') next = (i + 1) % tracks.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + tracks.length) % tracks.length;
    else return;
    e.preventDefault();
    choose(tracks[next].id);
    document.getElementById(`${tabsId}-${tracks[next].id}`)?.focus();
  };

  return (
    <div ref={readyForTranslation} data-wait-tr="" className="engine" data-track={active} style={{ ['--track' as string]: TRACK_COLOUR[active] }}>
      <div className="engine-block">
        <p className="kicker engine-label">Scale</p>
        <ScaleRuler modelUrl={modelUrl} />
      </div>

      <motion.div
        className="engine-block"
        initial={reducedMotion ? false : { opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ duration: 0.9, ease: [0.25, 1, 0.5, 1] }}
      >
        <div className="engine-tabs" role="tablist" aria-label="Research track" onKeyDown={onKey}>
          {tracks.map((t) => (
            <button
              key={t.id}
              id={`${tabsId}-${t.id}`}
              type="button"
              role="tab"
              aria-selected={t.id === active}
              aria-controls={`${tabsId}-panel`}
              tabIndex={t.id === active ? 0 : -1}
              onClick={() => choose(t.id)}
              style={{ ['--tab' as string]: TRACK_COLOUR[t.id] }}
            >
              <span className="tab-dot" aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </div>

        <div id={`${tabsId}-panel`} role="tabpanel" aria-labelledby={`${tabsId}-${active}`} className="engine-grid">
          <div className="engine-circuit">
            <p className="engine-summary">{def.summary}</p>
            <Circuit track={active} />
          </div>
          <aside className="engine-plate" aria-label="Schematic telemetry">
            <p className="kicker plate-label">Schematic telemetry</p>
            {def.plots.map((p) => (
              <Plot key={`${active}-${p}`} id={p} />
            ))}
            <p className="plate-note">Curve shapes only. No measured values are shown.</p>
          </aside>
        </div>

        <div className="engine-links">
          <div>
            <p className="kicker">Funded work on this track</p>
            {linkedGrants.length ? (
              <ul>
                {linkedGrants.map((g) => (
                  <li key={g.id}>
                    <a className="text-link" href="#funding">
                      {g.programme}
                      {g.code ? ` ${g.code}` : ''}
                    </a>
                    <span className="engine-link-title">{g.title}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">None listed yet.</p>
            )}
          </div>
          <div>
            <p className="kicker">Papers on this track</p>
            {linkedPapers.length ? (
              <ul>
                {linkedPapers.map((p) => (
                  <li key={p.doi}>
                    <a className="doi" href={`https://doi.org/${p.doi}`} target="_blank" rel="noopener">
                      {p.doi}
                    </a>
                    <span className="engine-link-title">
                      {p.year}, {p.journal}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">None listed yet.</p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
