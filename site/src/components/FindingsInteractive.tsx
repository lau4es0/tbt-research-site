import { useEffect, useRef, useState } from 'react';
import type { Finding } from '../data/findings';
import { FINDING_FRAME_EVENT, readyForTranslation, setFindingFrame } from '../lib/events';
import { findings } from '../data/findings';
import { findingSteps } from '../data/findingSteps';
import { isTurkish, useCanvasLoop, withAlpha } from '../lib/canvasTheme';

type Props = {
  id: Finding['id'];
};

// 50 deterministic colony coordinates for MCF-7 Petri plate (H2S study)
const COLONIES = Array.from({ length: 50 }, (_, i) => {
  const row = Math.floor(i / 10);
  const col = i % 10;
  // Slightly organic stagger inside grid
  const jx = Math.sin(i * 2.7) * 3.2;
  const jy = Math.cos(i * 1.9) * 2.6;
  return {
    u: (col + 0.5) / 10 + jx * 0.008,
    v: (row + 0.5) / 5 + jy * 0.015,
    suppressed: i < 41, // 41/50 cleared at 2x IC50 -> 9/50 active (-81.8%)
    seed: i * 0.83,
  };
});

// The published COX-2 selectivity index is 2611. Keep the exact log so the
// diagram and the printed value can never disagree by rounding.
const COX_LOG = Math.log10(2611);

// 24 deterministic cells orbiting G1 -> S -> G2 -> M ring for Glioma study
const CELLS = Array.from({ length: 24 }, (_, i) => ({
  angle: (Math.PI * 2 * i) / 24,
  speed: 0.42 + (i % 4) * 0.09,
  radiusBias: ((i % 3) - 1) * 4,
}));

export default function FindingsInteractive({ id }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const defaultParam =
    id === 'pin1'
      ? 1.2
      : id === 'topo'
        ? 85
        : id === 'nlrp3'
          ? 1.8
          : id === 'h2s'
            ? 2.0
            : id === 'cox'
              ? COX_LOG
              : id === 'glioma'
                ? 85
                : 3;

  const [param, setParam] = useState<number>(defaultParam);
  const steps = findingSteps[id];
  const lastStep = steps.length - 1;
  const [frame, setFrame] = useState<number>(lastStep);
  const published = findings.find((f) => f.id === id)?.values?.[0]?.v;
  const [moxSwitch, setMoxSwitch] = useState<boolean>(false);
  const [hoverIdx, setHoverIdx] = useState<number>(-1);
  const [hydrated, setHydrated] = useState<boolean>(false);

  const simRef = useRef({ cur: defaultParam, goal: defaultParam, mox: false, hoverIdx: -1 });
  simRef.current.goal = param;
  simRef.current.mox = moxSwitch;
  simRef.current.hoverIdx = hoverIdx;

  useEffect(() => {
    setHydrated(true);
    const onFrame = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string; frame: number }>).detail;
      if (!detail || detail.id !== id) return;
      const f = detail.frame;
      setFrame(f);
      if (id === 'pin1') setParam(f === 0 ? 0.05 : f === 1 ? 0.65 : 1.25);
      else if (id === 'topo') setParam(f === 0 ? 15 : f === 1 ? 52 : 88);
      else if (id === 'nlrp3') {
        setMoxSwitch(f === 2);
        setParam(f === 0 ? 0.15 : f === 1 ? 1.05 : 2.1);
      } else if (id === 'h2s') setParam(f === 0 ? 0.0 : f === 1 ? 1.0 : 2.0);
      else if (id === 'cox') setParam(f === 0 ? 0.4 : f === 1 ? 1.8 : COX_LOG);
      else if (id === 'glioma') setParam(f === 0 ? 10 : f === 1 ? 45 : 88);
      else if (id === 'nsaid') setParam(f === 0 ? 1 : f === 1 ? 2 : 3);
    };
    window.addEventListener(FINDING_FRAME_EVENT, onFrame);
    return () => window.removeEventListener(FINDING_FRAME_EVENT, onFrame);
  }, [id]);

  useEffect(() => {
    if (wrapRef.current) {
      queueMicrotask(() => {
        (window as unknown as { __tbtTranslate?: (n: HTMLElement) => void }).__tbtTranslate?.(wrapRef.current!);
      });
    }
  }, [id, moxSwitch, param]);

  useCanvasLoop(canvasRef, ({ ctx, width, height, t, dt, reduced, pal }) => {
    const st = simRef.current;
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 8);
    st.cur += (st.goal - st.cur) * ease;
    const v = st.cur;

    if (id === 'pin1') {
      const splitX = width * 0.65;
      const midY = height * 0.52;
      const frac = 1 / (1 + Math.pow(0.7 / Math.max(0.01, v), 2.1));

      ctx.strokeStyle = pal.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(8, midY);
      ctx.lineTo(splitX - 10, midY);
      ctx.stroke();

      // Sculpted PIN1 WW domain cradle with subtle fold isoline
      const bx = 10;
      const bw = Math.min(82, splitX * 0.33);
      ctx.beginPath();
      ctx.moveTo(bx + 14, midY - 27);
      ctx.lineTo(bx + bw - 6, midY - 27);
      ctx.quadraticCurveTo(bx + bw, midY - 27, bx + bw, midY - 14);
      ctx.lineTo(bx + bw - 15, midY);
      ctx.lineTo(bx + bw, midY + 14);
      ctx.quadraticCurveTo(bx + bw, midY + 27, bx + bw - 6, midY + 27);
      ctx.lineTo(bx + 14, midY + 27);
      ctx.bezierCurveTo(bx - 2, midY + 27, bx - 2, midY - 27, bx + 14, midY - 27);
      ctx.closePath();
      ctx.fillStyle = pal.stone;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([2, 2]);
      ctx.strokeStyle = withAlpha(pal.inkMuted, 0.45);
      ctx.beginPath();
      ctx.arc(bx + bw * 0.44, midY, 16, Math.PI * 0.35, Math.PI * 1.65);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = pal.ink;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'center';
      ctx.fillText('PIN1', bx + bw * 0.42, midY + 3.5);

      // Faceted copper KPT-6566 ligand gliding into cleft
      ctx.save();
      ctx.translate(bx + bw + 3, midY + (1 - frac) * -32);
      ctx.beginPath();
      ctx.moveTo(2, -11);
      ctx.lineTo(-14, 0);
      ctx.lineTo(2, 11);
      ctx.lineTo(10, 5);
      ctx.lineTo(10, -5);
      ctx.closePath();
      ctx.fillStyle = withAlpha(pal.copperWash, 0.35 + frac * 0.65);
      ctx.fill();
      ctx.strokeStyle = withAlpha(pal.copper, 0.38 + frac * 0.62);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // Sinusoidal helical p-NRF2 peptide gliding rightward (NO box)
      const nx = bx + bw + 17 + frac * Math.min(34, splitX * 0.15);
      const nw = Math.min(76, splitX * 0.32);
      const ph = reduced ? 0 : t * (2.0 + frac * 1.6);
      for (let stIdx = 0; stIdx < 2; stIdx++) {
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const u = i / 24;
          const x = nx + u * nw;
          const y = midY + Math.sin(u * Math.PI * 2.8 + ph + stIdx * Math.PI) * ((6 + frac * 4) * Math.sin(u * Math.PI));
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = stIdx === 0 ? pal.copper : withAlpha(pal.copper, 0.42);
        ctx.lineWidth = stIdx === 0 ? 2 : 1.2;
        ctx.stroke();
      }
      for (const u of [0.3, 0.7]) {
        const rx = nx + u * nw;
        const ry = midY + Math.sin(u * Math.PI * 2.8 + ph) * ((6 + frac * 4) * Math.sin(u * Math.PI));
        ctx.beginPath();
        ctx.arc(rx, ry, 3.1, 0, Math.PI * 2);
        ctx.fillStyle = pal.copperWash;
        ctx.fill();
        ctx.strokeStyle = pal.copper;
        ctx.stroke();
      }
      ctx.fillStyle = pal.copper;
      ctx.fillText('p-NRF2', nx + nw * 0.5, midY - 18);

      // Right mini-curve showing 0.3-1.4 uM band
      const gx0 = splitX + 10;
      const gx1 = width - 8;
      const gy0 = 16;
      const gy1 = height - 20;
      const gw = gx1 - gx0;
      const gh = gy1 - gy0;
      if (gw > 50) {
        ctx.fillStyle = withAlpha(pal.copperWash, 0.75);
        ctx.fillRect(gx0 + (0.3 / 2.0) * gw, gy0, ((1.4 - 0.3) / 2.0) * gw, gh);
        ctx.strokeStyle = pal.ruleStrong;
        ctx.beginPath();
        ctx.moveTo(gx0, gy0);
        ctx.lineTo(gx0, gy1);
        ctx.lineTo(gx1, gy1);
        ctx.stroke();

        ctx.beginPath();
        for (let i = 0; i <= 32; i++) {
          const c = (i / 32) * 2.0;
          const yf = 1 / (1 + Math.pow(0.7 / Math.max(0.01, c), 2.1));
          const x = gx0 + (i / 32) * gw;
          const y = gy1 - yf * gh;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = pal.copper;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(gx0 + Math.min(1, v / 2.0) * gw, gy1 - frac * gh, 4, 0, Math.PI * 2);
        ctx.fillStyle = pal.copper;
        ctx.fill();

        ctx.fillStyle = pal.inkMuted;
        ctx.font = `9px ${pal.fontMono}`;
        ctx.textAlign = 'left';
        ctx.fillText('0.3–1.4 µM', gx0 + 2, gy0 - 4);
      }
    } else if (id === 'topo') {
      const f = Math.max(0, Math.min(1, v / 100));
      const pad = 10;
      const w = width - pad * 2;
      const heads = 20;
      const memY = 38;
      const step = w / (heads - 1);

      for (let i = 0; i < heads; i++) {
        const hx = pad + i * step;
        const wv = reduced ? f : 0.5 + 0.5 * Math.sin(t * 4 - i * 0.55);
        const oxidized = i / (heads - 1) < f && wv > 0.35;
        ctx.strokeStyle = withAlpha(oxidized ? pal.copper : pal.inkMuted, 0.55);
        ctx.beginPath();
        ctx.moveTo(hx - 2, memY - 9);
        ctx.lineTo(hx - 2, memY + 9);
        ctx.moveTo(hx + 2, memY - 9);
        ctx.lineTo(hx + 2, memY + 9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(hx, memY - 12, 3.2, 0, Math.PI * 2);
        ctx.arc(hx, memY + 12, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = oxidized ? pal.copper : pal.stone;
        ctx.fill();
        ctx.strokeStyle = oxidized ? pal.copper : pal.inkMuted;
        ctx.stroke();
      }

      const gy0 = 72;
      const gy1 = height - 22;
      const gh = gy1 - gy0;
      ctx.strokeStyle = pal.ruleStrong;
      ctx.beginPath();
      ctx.moveTo(pad, gy1);
      ctx.lineTo(pad + w, gy1);
      ctx.stroke();

      // Flat Apoptosis line
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = pal.inkMuted;
      ctx.beginPath();
      ctx.moveTo(pad, gy1 - gh * 0.14);
      ctx.lineTo(pad + w, gy1 - gh * 0.14);
      ctx.stroke();
      ctx.restore();

      // LPO up curve
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const rip = reduced ? 0 : Math.sin(u * 12 - t * 3.8) * 2.5 * f;
        const x = pad + u * w;
        const y = gy1 - gh * 0.14 - Math.pow(u, 1.3) * f * gh * 0.72 + rip;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pal.copper;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // GSH drop curve
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = pad + u * w;
        const y = gy1 - (1 - u * f * 0.76) * gh * 0.82;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pal.ochre;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `9px ${pal.fontMono}`;
      ctx.textAlign = 'left';
      ctx.fillText(isTurkish() ? 'Apoptoz (—)' : 'Apoptosis (—)', pad, height - 6);
      ctx.fillStyle = pal.ochre;
      ctx.textAlign = 'center';
      ctx.fillText(`GSH ↓`, pad + w * 0.52, height - 6);
      ctx.fillStyle = pal.copper;
      ctx.textAlign = 'right';
      ctx.fillText('LPO ↑', pad + w, height - 6);
    } else if (id === 'nlrp3') {
      const splitX = width * 0.44;
      const cx = splitX * 0.5;
      const cy = height * 0.5;
      const ilFrac = 1 / (1 + Math.pow(v / 1.02, 1.8));
      const activeCol = st.mox ? pal.verdigris : pal.wine;
      const amp = st.mox ? Math.min(1, 0.25 + v * 0.24) : Math.max(0.12, ilFrac);

      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const ph = reduced ? rIdx / 3 : ((t * 0.45 + rIdx / 3) % 1);
        ctx.beginPath();
        ctx.arc(cx, cy, 18 + ph * 34 * (0.4 + amp * 0.6), 0, Math.PI * 2);
        ctx.strokeStyle = withAlpha(activeCol, (1 - ph) * (0.2 + amp * 0.55));
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }
      for (let s = 0; s < 6; s++) {
        const a = (Math.PI * 2 * s) / 6 + (reduced ? 0 : t * 0.22);
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = st.mox ? pal.verdigrisWash : pal.wineWash;
        ctx.fill();
        ctx.strokeStyle = activeCol;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Dose-response curve on right
      const gx0 = splitX + 10;
      const gx1 = width - 10;
      const gy0 = 18;
      const gy1 = height - 20;
      const gw = gx1 - gx0;
      const gh = gy1 - gy0;
      ctx.strokeStyle = pal.ruleStrong;
      ctx.beginPath();
      ctx.moveTo(gx0, gy0);
      ctx.lineTo(gx0, gy1);
      ctx.lineTo(gx1, gy1);
      ctx.stroke();

      const icX = gx0 + (1.02 / 4.0) * gw;
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = pal.wine;
      ctx.beginPath();
      ctx.moveTo(icX, gy0);
      ctx.lineTo(icX, gy1);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const c = (i / 36) * 4.0;
        const yv = st.mox ? 1 - 1 / (1 + Math.pow(c / 1.1, 1.6)) : 1 / (1 + Math.pow(c / 1.02, 1.8));
        const x = gx0 + (i / 36) * gw;
        const y = gy1 - yv * gh;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = activeCol;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      const dotY = gy1 - (st.mox ? 1 - ilFrac : ilFrac) * gh;
      ctx.beginPath();
      ctx.arc(gx0 + (Math.min(4, v) / 4.0) * gw, dotY, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = activeCol;
      ctx.fill();

      ctx.fillStyle = pal.wine;
      ctx.font = `9px ${pal.fontMono}`;
      ctx.textAlign = 'left';
      ctx.fillText('IC₅₀ 1.02 µM', icX + 4, gy0 + 8);
    } else if (id === 'h2s') {
      // Split: Left H2S cumulative race, Right 50 MCF-7 colonies Petri grid
      const splitX = width * 0.46;
      const doseNorm = Math.max(0, Math.min(1, v / 2.0)); // 0=ctrl, 0.5=1x IC50, 1.0=2x IC50

      // Left Kinetics Race
      const kx0 = 12;
      const kx1 = splitX - 16;
      const ky0 = 16;
      const ky1 = height - 22;
      const kw = kx1 - kx0;
      const kh = ky1 - ky0;

      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(kx0, ky0);
      ctx.lineTo(kx0, ky1);
      ctx.lineTo(kx1, ky1);
      ctx.stroke();

      // ADT-OH fast burst & fade (dashed muted)
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const u = i / 32;
        const val = Math.min(0.68, u * 4.2) * Math.exp(-Math.max(0, u - 0.16) * 1.4);
        const x = kx0 + u * kw;
        const y = ky1 - val * kh;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pal.inkMuted;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // Dithiolethione sustained slow accumulation
      const leadU = reduced ? 1 : ((t * 0.28) % 1);
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const u = i / 36;
        const val = (1 - Math.exp(-u * 2.5)) * 0.94 * (0.35 + doseNorm * 0.65);
        const x = kx0 + u * kw;
        const y = ky1 - val * kh;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pal.ochre;
      ctx.lineWidth = 2;
      ctx.stroke();

      const dotVal = (1 - Math.exp(-leadU * 2.5)) * 0.94 * (0.35 + doseNorm * 0.65);
      ctx.beginPath();
      ctx.arc(kx0 + leadU * kw, ky1 - dotVal * kh, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = pal.ochre;
      ctx.fill();

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `9px ${pal.fontMono}`;
      ctx.textAlign = 'left';
      ctx.fillText('ADT-OH', kx0 + 4, ky0 + 10);
      ctx.fillStyle = pal.ochre;
      ctx.fillText(isTurkish() ? 'Yavaş H₂S' : 'Slow H₂S', kx0 + 4, height - 6);

      // Right: 50 MCF-7 Colonies Petri Grid (suppressed = 41/50 = 81.8% reduction at 2x IC50)
      const px0 = splitX + 6;
      const px1 = width - 8;
      const py0 = 14;
      const py1 = height - 24;
      const pw = px1 - px0;
      const ph = py1 - py0;

      const supThreshold = doseNorm < 0.2 ? 0 : doseNorm < 0.7 ? Math.round((doseNorm / 0.7) * 22) : Math.round(22 + ((doseNorm - 0.7) / 0.3) * 19);
      let activeCount = 0;
      COLONIES.forEach((col, i) => {
        const cx = px0 + col.u * pw;
        const cy = py0 + col.v * ph;
        const cleared = i < supThreshold;
        if (!cleared) activeCount++;
        const hov = st.hoverIdx === i;
        ctx.beginPath();
        ctx.arc(cx, cy, cleared ? 3 : hov ? 6.2 : 4.6, 0, Math.PI * 2);
        if (cleared) {
          ctx.fillStyle = pal.stone;
          ctx.fill();
          ctx.strokeStyle = pal.ruleStrong;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        } else {
          ctx.fillStyle = hov ? pal.copper : pal.ochre;
          ctx.fill();
        }
      });

      ctx.fillStyle = pal.ochre;
      ctx.font = `9px ${pal.fontMono}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${activeCount} / 50 ${isTurkish() ? 'etkin' : 'active'}`, px1, height - 6);
    } else if (id === 'cox') {
      // Logarithmic selectivity rail (1 -> 10,000) + COX-1 vs COX-2 steric pocket comparison
      const logV = Math.max(0, Math.min(4, v)); // log10(ratio)
      const coxDone = Math.abs(logV - COX_LOG) < 0.01;
      const pad = 12;
      const w = width - pad * 2;
      const railY = height - 30;

      // Upper twin active-site pocket clefts (organic sculpted enzyme channels)
      const half = w * 0.45;
      const tr = isTurkish();

      // COX-1 narrow steric-excluded cleft
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pad, 24);
      ctx.lineTo(pad + half * 0.34, 24);
      ctx.bezierCurveTo(pad + half * 0.44, 24, pad + half * 0.42, 41, pad + half * 0.56, 41);
      ctx.bezierCurveTo(pad + half * 0.68, 41, pad + half * 0.66, 28, pad + half * 0.88, 28);
      ctx.bezierCurveTo(pad + half, 28, pad + half, 60, pad + half * 0.84, 60);
      ctx.bezierCurveTo(pad + half * 0.66, 60, pad + half * 0.66, 51, pad + half * 0.54, 51);
      ctx.bezierCurveTo(pad + half * 0.42, 51, pad + half * 0.42, 62, pad + half * 0.32, 62);
      ctx.lineTo(pad, 62);
      ctx.closePath();
      ctx.fillStyle = pal.stone;
      ctx.fill();
      ctx.strokeStyle = withAlpha(pal.inkMuted, 0.72);
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Excluded ligand deflecting outside narrow bottleneck
      ctx.beginPath();
      ctx.arc(pad + half * 0.22, 46, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = withAlpha(pal.paper, 0.9);
      ctx.fill();
      ctx.strokeStyle = pal.inkMuted;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pad + half * 0.34, 41);
      ctx.lineTo(pad + half * 0.41, 49);
      ctx.moveTo(pad + half * 0.41, 41);
      ctx.lineTo(pad + half * 0.34, 49);
      ctx.strokeStyle = withAlpha(pal.inkMuted, 0.8);
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `9px ${pal.fontMono}`;
      ctx.textAlign = 'left';
      ctx.fillText(`COX-1 (1× · ${tr ? 'dar' : 'narrow'})`, pad + 2, 18);
      ctx.restore();

      // COX-2 spacious catalytic pocket + Val523 side alcove
      const x2 = pad + w - half;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x2, 24);
      ctx.lineTo(x2 + half * 0.28, 24);
      ctx.bezierCurveTo(x2 + half * 0.36, 24, x2 + half * 0.38, 33, x2 + half * 0.56, 30);
      ctx.bezierCurveTo(x2 + half * 0.88, 25, x2 + half, 32, x2 + half, 45);
      ctx.bezierCurveTo(x2 + half, 59, x2 + half * 0.82, 65, x2 + half * 0.55, 59);
      ctx.bezierCurveTo(x2 + half * 0.38, 55, x2 + half * 0.36, 62, x2 + half * 0.26, 62);
      ctx.lineTo(x2, 62);
      ctx.closePath();
      ctx.fillStyle = pal.verdigrisWash;
      ctx.fill();
      ctx.strokeStyle = pal.verdigris;
      ctx.lineWidth = 1.45;
      ctx.stroke();

      // Docked verdigris lead + dashed H-bond contacts inside COX-2 alcove
      const ligX = x2 + half * 0.72;
      const ligY = 45;
      ctx.setLineDash([2.5, 2.5]);
      ctx.strokeStyle = withAlpha(pal.verdigris, 0.75);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ligX, ligY);
      ctx.lineTo(x2 + half * 0.88, 34);
      ctx.moveTo(ligX, ligY);
      ctx.lineTo(x2 + half * 0.84, 57);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(ligX, ligY, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = pal.verdigris;
      ctx.fill();

      ctx.fillStyle = pal.verdigris;
      ctx.font = `9px ${pal.fontMono}`;
      ctx.textAlign = 'left';
      ctx.fillText(coxDone ? 'COX-2 (2611×)' : 'COX-2', x2 + 2, 18);
      ctx.restore();

      // Log rail 1 .. 10000
      ctx.fillStyle = pal.stone;
      ctx.fillRect(pad, railY - 3, w, 6);
      ctx.fillStyle = pal.verdigris;
      ctx.fillRect(pad, railY - 3, (logV / 4) * w, 6);

      // Marker at 2611x
      const targetX = pad + (Math.log10(2611) / 4) * w;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(targetX, railY - 9);
      ctx.lineTo(targetX, railY + 9);
      ctx.stroke();

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `9px ${pal.fontMono}`;
      [1, 10, 100, 1000, 10000].forEach((tk, idx) => {
        const tx = pad + (idx / 4) * w;
        ctx.textAlign = idx === 0 ? 'left' : idx === 4 ? 'right' : 'center';
        ctx.fillText(String(tk), tx, height - 8);
      });
    } else if (id === 'glioma') {
      // 60fps Cell-cycle orbit ring (G1 -> S -> G2 -> M) with cells arresting at G1 gate
      const block = Math.max(0, Math.min(1, v / 100));
      const splitX = width * 0.45;
      const cx = splitX * 0.5;
      const cy = height * 0.52;
      const ringR = Math.min(splitX * 0.34, height * 0.36);

      // Base ring
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = pal.stone;
      ctx.lineWidth = 8;
      ctx.stroke();

      // G1 arc highlighted in wine
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, -Math.PI * 0.5, 0);
      ctx.strokeStyle = withAlpha(pal.wine, 0.35 + block * 0.65);
      ctx.lineWidth = 8;
      ctx.stroke();

      // G1/S Checkpoint barrier bar at angle 0 (right 3 o'clock)
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx + ringR - 9, cy);
      ctx.lineTo(cx + ringR + 9, cy);
      ctx.stroke();

      // Orbiting particles queueing in G1 quadrant as block increases
      const g1TargetCount = Math.round(6 + block * 15);
      CELLS.forEach((cell, i) => {
        let ang: number;
        if (i < g1TargetCount && block > 0.25) {
          // Piled up behind the G1/S checkpoint (-PI/2 to -0.08)
          const slot = i / Math.max(1, g1TargetCount);
          const wobble = reduced ? 0 : Math.sin(t * 2.5 + i) * 0.03 * (1 - block * 0.6);
          ang = -0.14 - slot * 1.25 + wobble;
        } else {
          ang = reduced ? cell.angle : cell.angle + t * cell.speed * (1 - block * 0.72);
        }
        const px = cx + Math.cos(ang) * (ringR + cell.radiusBias * 0.45);
        const py = cy + Math.sin(ang) * (ringR + cell.radiusBias * 0.45);
        ctx.beginPath();
        ctx.arc(px, py, 2.7, 0, Math.PI * 2);
        ctx.fillStyle = i < g1TargetCount && block > 0.25 ? pal.wine : pal.inkMuted;
        ctx.fill();
      });

      ctx.fillStyle = pal.ink;
      ctx.font = `9px ${pal.fontMono}`;
      ctx.textAlign = 'center';
      ctx.fillText('G1', cx + ringR * 0.48, cy - ringR * 0.48);

      // Right bar traces: G1 arrest, Bax / caspase-3 up, Bcl-2 down
      const bx = splitX + 12;
      const bw = width - bx - 10;
      const rows: [string, number, string][] = [
        [isTurkish() ? 'G1 durması' : 'G1 arrest', 0.2 + block * 0.72, pal.wine],
        ['Bax, caspase-3 ↑', 0.22 + block * 0.68, pal.wine],
        ['Bcl-2 ↓', 0.85 - block * 0.66, pal.inkMuted],
      ];
      rows.forEach(([lbl, val, col], idx) => {
        const y = 26 + idx * 36;
        ctx.fillStyle = pal.ink;
        ctx.font = `10px ${pal.fontMono}`;
        ctx.textAlign = 'left';
        ctx.fillText(lbl, bx, y);
        ctx.fillStyle = pal.stone;
        ctx.fillRect(bx, y + 6, bw, 6);
        ctx.fillStyle = col;
        ctx.fillRect(bx, y + 6, bw * val, 6);
      });
    } else {
      // NSAID 200-year historical selectivity vs gastric safety trajectory (0..3 eras)
      const era = Math.max(0, Math.min(3, v));
      const padL = 16;
      const padR = 16;
      const padT = 22;
      const padB = 30;
      const w = width - padL - padR;
      const h = height - padT - padB;

      ctx.strokeStyle = pal.ruleStrong;
      ctx.beginPath();
      ctx.moveTo(padL, padT + h);
      ctx.lineTo(padL + w, padT + h);
      ctx.stroke();

      const pts: [number, number, string][] = [
        [0, 0.34, '1828'],
        [0.33, 0.46, '1897'],
        [0.66, 0.88, '1999'],
        [1, 0.74, isTurkish() ? 'Bugün' : 'Now'],
      ];

      // Safety / shared inflammation mechanism ribbon
      ctx.beginPath();
      pts.forEach(([u, yv], idx) => {
        const x = padL + u * w;
        const y = padT + h - yv * h;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = pal.cobalt;
      ctx.lineWidth = 2;
      ctx.stroke();

      pts.forEach(([u, yv, yr], idx) => {
        const x = padL + u * w;
        const y = padT + h - yv * h;
        const active = idx <= Math.round(era);
        ctx.beginPath();
        ctx.arc(x, y, active ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = active ? pal.cobalt : pal.paper;
        ctx.fill();
        ctx.strokeStyle = pal.cobalt;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.fillStyle = active ? pal.ink : pal.inkMuted;
        ctx.font = `9px ${pal.fontMono}`;
        ctx.textAlign = idx === 0 ? 'left' : idx === 3 ? 'right' : 'center';
        ctx.fillText(yr, x, height - 8);
      });

      const dotU = era / 3;
      const segIdx = Math.min(2, Math.floor(era));
      const segFrac = era - segIdx;
      const yInterp = pts[segIdx][1] * (1 - segFrac) + pts[Math.min(3, segIdx + 1)][1] * segFrac;
      ctx.beginPath();
      ctx.arc(padL + dotU * w, padT + h - yInterp * h, 7, 0, Math.PI * 2);
      ctx.strokeStyle = withAlpha(pal.copper, 0.85);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  });

  // The slider only stops on the steps of the published reading. No position
  // produces a value the paper does not report.
  const readout = frame === lastStep && published ? published : steps[frame][0];
  const label = findings.find((f) => f.id === id)?.label ?? id;

  return (
    <div
      ref={(el) => {
        wrapRef.current = el;
        readyForTranslation(el);
      }}
      data-wait-tr={hydrated ? undefined : ''}
      className="fi-wrap"
    >
      <canvas
        ref={canvasRef}
        className="lab-canvas fi-canvas"
        style={{ touchAction: 'pan-y' }}
        aria-hidden="true"
        onPointerMove={
          id === 'h2s'
            ? (e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const px0 = rect.width * 0.46 + 6;
                const pw = rect.width - 8 - px0;
                const ph = rect.height - 38;
                const rx = (e.clientX - rect.left - px0) / Math.max(1, pw);
                const ry = (e.clientY - rect.top - 14) / Math.max(1, ph);
                if (rx >= 0 && rx <= 1 && ry >= 0 && ry <= 1) {
                  const col = Math.min(9, Math.max(0, Math.floor(rx * 10)));
                  const row = Math.min(4, Math.max(0, Math.floor(ry * 5)));
                  setHoverIdx(row * 10 + col);
                } else {
                  setHoverIdx(-1);
                }
              }
            : undefined
        }
        onPointerLeave={id === 'h2s' ? () => setHoverIdx(-1) : undefined}
      />

      <div className="fi-controls">
        <label className="lab-slider-row">
          <span className="lab-slider-name">Step</span>
          <input
            type="range"
            className="lab-range"
            aria-label={`Mechanism step: ${label}`}
            aria-valuetext={`${frame + 1} / ${steps.length}: ${steps[frame][0]}`}
            min={0}
            max={lastStep}
            step={1}
            value={frame}
            onChange={(e) => setFindingFrame(id, parseInt(e.target.value, 10))}
          />
          <span className="lab-val">{readout}</span>
        </label>
        {id === 'nlrp3' && (
          <button
            type="button"
            className="lab-tab"
            aria-pressed={moxSwitch}
            onClick={() => setMoxSwitch((v) => !v)}
          >
            {moxSwitch ? 'NRF2 / Mox analogue' : 'IL-1β / NO axis'}
          </button>
        )}
      </div>
      <p className="fi-note">
        {published ? `Schematic. Published value: ${published}` : 'Schematic. The paper reports no single value here.'}
      </p>
    </div>
  );
}
