import { useEffect, useRef, useState } from 'react';
import type { Method } from '../data/methods';
import { METHOD_STEP_EVENT, readyForTranslation } from '../lib/events';
import { isTurkish, useCanvasLoop, withAlpha } from '../lib/canvasTheme';

type Props = {
  art: Method['art'];
};

// 280 deterministic flow-cytometry single-cell events
const CYTO_EVENTS = Array.from({ length: 280 }, (_, i) => {
  // Hash-like deterministic pseudo-random scatter
  const r1 = Math.sin(i * 12.9898) * 43758.5453;
  const r2 = Math.sin(i * 78.233 + 1.7) * 43758.5453;
  const u1 = r1 - Math.floor(r1);
  const u2 = r2 - Math.floor(r2);

  // Control cluster anchored in Q3 (low Annexin, low PI)
  const cx = 0.24 + (u1 - 0.5) * 0.24;
  const cy = 0.76 + (u2 - 0.5) * 0.24;

  // Treated target: ~20% remain intact, ~46% move Q4 early apoptotic, ~34% move Q2 late/damaged
  let tx: number;
  let ty: number;
  if (i % 5 === 0) {
    tx = cx + 0.04;
    ty = cy - 0.02;
  } else if (i % 3 === 0) {
    tx = 0.74 + (u1 - 0.5) * 0.26;
    ty = 0.26 + (u2 - 0.5) * 0.26;
  } else {
    tx = 0.73 + (u1 - 0.5) * 0.26;
    ty = 0.74 + (u2 - 0.5) * 0.24;
  }
  return { cx, cy, tx, ty, phase: (i * 0.13) % 1 };
});

export default function MethodLab({ art }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [step, setStep] = useState<number>(2); // 0, 1, 2
  const [param, setParam] = useState<number>(art === 'docking' ? 4 : art === 'cytometry' ? 0 : art === 'spheroid' ? 20 : 65);
  const [toggleFlag, setToggleFlag] = useState<boolean>(art === 'docking'); // Blot normalized / Spheroid core / Cyto treated
  const [gate, setGate] = useState<{ gx: number; gy: number }>({ gx: 0.5, gy: 0.5 });
  const [quadStats, setQuadStats] = useState({ q1: 1, q2: 4, q3: 90, q4: 5 });
  const [probeUm, setProbeUm] = useState<number | null>(null);
  const [dockNote, setDockNote] = useState<string>('Three H-bond contacts · stable pocket fit');
  const [hydrated, setHydrated] = useState<boolean>(false);

  const simRef = useRef({
    step,
    param,
    curParam: art === 'docking' ? 4 : art === 'cytometry' ? 0 : art === 'spheroid' ? 20 : 65,
    toggleFlag,
    gx: 0.5,
    gy: 0.5,
    draggingGate: false,
    dockDx: 6,
    dockDy: 4,
    targetDockDx: 6,
    targetDockDy: 4,
    draggingDock: false,
    probeUm: null as number | null,
    lastQuadStr: '',
    lastDockNote: '',
  });

  simRef.current.step = step;
  simRef.current.param = param;
  simRef.current.toggleFlag = toggleFlag;
  simRef.current.gx = gate.gx;
  simRef.current.gy = gate.gy;
  simRef.current.probeUm = probeUm;

  useEffect(() => {
    setHydrated(true);
    const onStep = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string; step: number }>).detail;
      if (!detail || detail.id !== art) return;
      setStep(detail.step);
    };
    window.addEventListener(METHOD_STEP_EVENT, onStep);
    return () => window.removeEventListener(METHOD_STEP_EVENT, onStep);
  }, [art]);

  useEffect(() => {
    if (wrapRef.current) {
      queueMicrotask(() => {
        (window as unknown as { __tbtTranslate?: (n: HTMLElement) => void }).__tbtTranslate?.(wrapRef.current!);
      });
    }
  }, [art, step, toggleFlag, dockNote]);

  useCanvasLoop(canvasRef, ({ ctx, width, height, t, dt, reduced, pal }) => {
    const st = simRef.current;
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 8);
    st.curParam += (st.param - st.curParam) * ease;

    if (art === 'cytometry') {
      const dose = Math.max(0, Math.min(1, st.curParam / 100));
      const padL = 38;
      const padR = 16;
      const padT = 16;
      const padB = 34;

      if (st.step < 2) {
        // Steps 1-2: Streaming single cells through dual-detector laser interrogation
        const cy = height * 0.5;
        ctx.strokeStyle = pal.ruleStrong;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(24, cy);
        ctx.lineTo(width - 24, cy);
        ctx.stroke();
        ctx.setLineDash([]);

        // Laser beam line
        const laserX = width * 0.52;
        ctx.strokeStyle = pal.wine;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(laserX, 16);
        ctx.lineTo(laserX, height - 22);
        ctx.stroke();

        // Streaming cells
        for (let i = 0; i < 14; i++) {
          const u = reduced ? i / 14 : ((i / 14 + t * 0.22) % 1);
          const x = 28 + u * (width - 56);
          const hitLaser = Math.abs(x - laserX) < 16;
          const labeled = i % 3 !== 0 && dose > 0.25;
          ctx.beginPath();
          ctx.arc(x, cy + Math.sin(i * 1.9) * 8, hitLaser ? 8 : 6, 0, Math.PI * 2);
          ctx.fillStyle = labeled ? pal.wineWash : pal.paper;
          ctx.fill();
          ctx.strokeStyle = hitLaser ? pal.copper : labeled ? pal.wine : pal.ink;
          ctx.lineWidth = hitLaser ? 2 : 1.3;
          ctx.stroke();
        }

        ctx.fillStyle = pal.inkMuted;
        ctx.font = `10px ${pal.fontMono}`;
        ctx.textAlign = 'center';
        const tr = isTurkish();
        ctx.fillText(
          st.step === 0
            ? tr
              ? 'Dış zar lipit çevrimi + prob'
              : 'Outer lipid flip + probe'
            : tr
              ? 'Lazer okuma akışı'
              : 'Laser interrogation stream',
          width * 0.5,
          height - 6,
        );
      } else {
        // Step 3: Live 280-event 4-quadrant scatter + draggable crosshair gate
        const pw = width - padL - padR;
        const ph = height - padT - padB;

        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.1;
        ctx.strokeRect(padL, padT, pw, ph);

        const gatePx = padL + st.gx * pw;
        const gatePy = padT + st.gy * ph;

        let q1 = 0;
        let q2 = 0;
        let q3 = 0;
        let q4 = 0;

        CYTO_EVENTS.forEach((ev, idx) => {
          const wobX = reduced ? 0 : Math.sin(t * 2.2 + ev.phase * 12) * 0.008;
          const wobY = reduced ? 0 : Math.cos(t * 1.9 + ev.phase * 10) * 0.008;
          const pxNorm = Math.max(0.03, Math.min(0.97, ev.cx + (ev.tx - ev.cx) * dose + wobX));
          const pyNorm = Math.max(0.03, Math.min(0.97, ev.cy + (ev.ty - ev.cy) * dose + wobY));

          const right = pxNorm >= st.gx;
          const top = pyNorm < st.gy;
          let col = pal.inkMuted;
          if (!right && top) {
            q1++;
            col = pal.ochre;
          } else if (right && top) {
            q2++;
            col = pal.copper;
          } else if (!right && !top) {
            q3++;
            col = pal.ink;
          } else {
            q4++;
            col = pal.wine;
          }

          if (idx % 1 === 0) {
            ctx.beginPath();
            ctx.arc(padL + pxNorm * pw, padT + pyNorm * ph, 2.3, 0, Math.PI * 2);
            ctx.fillStyle = withAlpha(col, 0.72);
            ctx.fill();
          }
        });

        const total = CYTO_EVENTS.length;
        const pQ1 = Math.round((q1 / total) * 100);
        const pQ2 = Math.round((q2 / total) * 100);
        const pQ3 = Math.round((q3 / total) * 100);
        const pQ4 = Math.max(0, 100 - pQ1 - pQ2 - pQ3);
        const qs = `${pQ1}-${pQ2}-${pQ3}-${pQ4}`;
        if (st.lastQuadStr !== qs) {
          st.lastQuadStr = qs;
          setQuadStats({ q1: pQ1, q2: pQ2, q3: pQ3, q4: pQ4 });
        }

        // Crosshair threshold lines + drag handle
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = pal.ruleStrong;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(gatePx, padT);
        ctx.lineTo(gatePx, padT + ph);
        ctx.moveTo(padL, gatePy);
        ctx.lineTo(padL + pw, gatePy);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = pal.paper;
        ctx.fillRect(gatePx - 4, gatePy - 4, 8, 8);
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(gatePx - 4, gatePy - 4, 8, 8);

        ctx.font = `10px ${pal.fontMono}`;
        ctx.fillStyle = pal.inkMuted;
        ctx.textAlign = 'left';
        ctx.fillText(`Q1 ${pQ1}%`, padL + 6, padT + 14);
        ctx.fillText(`Q3 ${pQ3}%`, padL + 6, padT + ph - 6);
        ctx.fillStyle = pal.copper;
        ctx.textAlign = 'right';
        ctx.fillText(`Q2 ${pQ2}%`, padL + pw - 6, padT + 14);
        ctx.fillStyle = pal.wine;
        ctx.fillText(`Q4 ${pQ4}%`, padL + pw - 6, padT + ph - 6);

        ctx.fillStyle = pal.inkMuted;
        ctx.textAlign = 'center';
        ctx.fillText('Annexin V →', padL + pw * 0.5, height - 10);
        ctx.textAlign = 'right';
        ctx.fillText('PI ↑', padL - 6, padT + ph * 0.5);
      }
    } else if (art === 'blot') {
      // Western blot + live Gaussian densitometry trace
      const loadVar = Math.max(0, Math.min(1, st.curParam / 100));
      const norm = st.toggleFlag;
      const laneLoad = [
        1,
        1 + loadVar * 0.45,
        1 - loadVar * 0.35,
        1 + loadVar * 0.3,
      ];
      const trueTarget = [0.46, 0.92, 0.58, 0.88];
      const padL = 56;
      const padR = 52;
      const laneW = (width - padL - padR) / 4;

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'right';
      ctx.fillText('70 kDa', padL - 8, 56);
      ctx.fillText('42 kDa', padL - 8, 108);
      ctx.textAlign = 'left';
      ctx.fillStyle = pal.verdigris;
      ctx.fillText(isTurkish() ? 'Hedef' : 'Target', width - padR + 8, 56);
      ctx.fillStyle = pal.ink;
      ctx.fillText('Ref', width - padR + 8, 108);

      const waveY0 = 138;
      const waveH = height - waveY0 - 20;

      // Gaussian chromatogram curve across 4 lanes
      ctx.beginPath();
      for (let px = padL; px <= width - padR; px += 2) {
        let sum = 0;
        for (let l = 0; l < 4; l++) {
          const cx = padL + (l + 0.5) * laneW;
          const amp = norm ? trueTarget[l] : trueTarget[l] * laneLoad[l];
          sum += Math.min(1, amp) * Math.exp(-Math.pow((px - cx) / (laneW * 0.2), 2));
        }
        const y = waveY0 + waveH - sum * (waveH * 0.9);
        if (px === padL) ctx.moveTo(px, y);
        else ctx.lineTo(px, y);
      }
      ctx.strokeStyle = pal.verdigris;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      for (let l = 0; l < 4; l++) {
        const lx = padL + l * laneW + laneW * 0.18;
        const bw = laneW * 0.64;

        ctx.strokeStyle = pal.rule;
        ctx.lineWidth = 1;
        ctx.strokeRect(lx, 18, bw, 106);

        // Gel smear fading in Stage 2+
        if (st.step === 0) {
          ctx.fillStyle = pal.stone;
          ctx.fillRect(lx + 4, 28, bw - 8, 5);
          ctx.fillRect(lx + 4, 78, bw - 8, 4);
        }

        // Target 70 kDa band
        const tAlpha = norm ? trueTarget[l] : Math.min(1, trueTarget[l] * laneLoad[l]);
        ctx.fillStyle = withAlpha(pal.verdigris, Math.max(0.2, tAlpha));
        ctx.fillRect(lx + 4, 50, bw - 8, 8);

        // Reference 42 kDa band
        const refVal = norm ? 0.72 : Math.min(1, 0.72 * laneLoad[l]);
        const refH = norm ? 7 : 5 + laneLoad[l] * 3.5;
        ctx.fillStyle = withAlpha(pal.ink, refVal);
        ctx.fillRect(lx + 4, 102, bw - 8, refH);

        ctx.fillStyle = pal.inkMuted;
        ctx.font = `10px ${pal.fontMono}`;
        ctx.textAlign = 'center';
        ctx.fillText(`L${l + 1}`, lx + bw * 0.5, height - 4);
      }
    } else if (art === 'spheroid') {
      // 3D Spheroid cross-section + cursor probe synced with live 0-200 um radial curve
      const pen = Math.max(0, Math.min(1, st.curParam / 100));
      const splitX = width * 0.48;
      const cx = splitX * 0.5;
      const cy = height * 0.5;
      const outerR = Math.min(splitX * 0.39, height * 0.42);

      // Shells
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fillStyle = pal.stone;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 0.64, 0, Math.PI * 2);
      ctx.fillStyle = pal.paper;
      ctx.fill();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = pal.ruleStrong;
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 0.31, 0, Math.PI * 2);
      ctx.fillStyle = withAlpha(pal.ochreWash, 0.8 + pen * 0.2);
      ctx.fill();
      ctx.strokeStyle = pal.ochre;
      ctx.stroke();

      // Animated tracer ring converging inward
      for (let k = 0; k < 20; k++) {
        const a = (Math.PI * 2 * k) / 20 + (reduced ? 0 : t * 0.25);
        const targetR = 0.88 - pen * 0.58 + Math.sin(t * 1.5 + k) * 0.04;
        const px = cx + Math.cos(a) * Math.max(0.25, targetR) * outerR;
        const py = cy + Math.sin(a) * Math.max(0.25, targetR) * outerR;
        ctx.beginPath();
        ctx.arc(px, py, 2.7, 0, Math.PI * 2);
        ctx.fillStyle = pal.ochre;
        ctx.fill();
      }

      if (st.probeUm !== null) {
        const rx = (st.probeUm / 200) * outerR;
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = pal.ochre;
        ctx.beginPath();
        ctx.moveTo(cx + rx, cy - outerR - 6);
        ctx.lineTo(cx + rx, cy + outerR + 6);
        ctx.stroke();
        ctx.restore();
      }

      // Radial Profile on Right (0 um -> 200 um)
      const gx0 = splitX + 16;
      const gx1 = width - 14;
      const gy0 = 24;
      const gy1 = height - 24;
      const gw = gx1 - gx0;
      const gh = gy1 - gy0;

      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx0, gy0);
      ctx.lineTo(gx0, gy1);
      ctx.lineTo(gx1, gy1);
      ctx.stroke();

      const decay = 3.6 - pen * 2.8;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const yV = Math.exp(-u * decay);
        const x = gx0 + u * gw;
        const y = gy1 - yV * gh;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pal.ochre;
      ctx.lineWidth = 2.1;
      ctx.stroke();

      if (st.probeUm !== null) {
        const u = Math.max(0, Math.min(1, st.probeUm / 200));
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(gx0 + u * gw, gy0);
        ctx.lineTo(gx0 + u * gw, gy1);
        ctx.stroke();
      }

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'left';
      ctx.fillText('0 µm', gx0, height - 6);
      ctx.textAlign = 'right';
      ctx.fillText('200 µm', gx1, height - 6);
    } else {
      // Docking pose lab with contoured binding site, bi-ring scaffold & live ΔE well
      st.dockDx += (st.targetDockDx - st.dockDx) * ease;
      st.dockDy += (st.targetDockDy - st.dockDy) * ease;
      const angle = st.curParam;
      const tr = isTurkish();
      const nowS = performance.now() * 0.001;

      const px = width * 0.36;
      const py = height * 0.52;
      const wallW = Math.min(72, width * 0.19);
      const pocketH = height * 0.64;
      const topY = py - pocketH * 0.5;
      const botY = py + pocketH * 0.5;

      // Topographic binding pocket + 4 nested dashed cobalt contour isolines
      ctx.beginPath();
      ctx.moveTo(px - wallW - 38, topY);
      ctx.lineTo(px - wallW, topY);
      ctx.bezierCurveTo(px - wallW, topY + pocketH * 0.72, px - wallW * 0.48, botY, px, botY);
      ctx.bezierCurveTo(px + wallW * 0.48, botY, px + wallW, topY + pocketH * 0.72, px + wallW, topY);
      ctx.lineTo(px + wallW + 38, topY);
      ctx.lineTo(px + wallW + 38, height - 16);
      ctx.lineTo(px - wallW - 38, height - 16);
      ctx.closePath();
      ctx.fillStyle = withAlpha(pal.cobaltWash, 0.85);
      ctx.fill();
      ctx.strokeStyle = pal.cobalt;
      ctx.lineWidth = 1.45;
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([3, 3]);
      for (let shell = 1; shell <= 4; shell++) {
        const shrink = shell * 0.16;
        const sw = wallW * (1 - shrink * 0.82);
        const sTop = topY + pocketH * shrink * 0.24;
        const sBot = botY - shell * 7;
        ctx.beginPath();
        ctx.moveTo(px - sw, sTop);
        ctx.bezierCurveTo(px - sw, sTop + (sBot - sTop) * 0.7, px - sw * 0.46, sBot, px, sBot);
        ctx.bezierCurveTo(px + sw * 0.46, sBot, px + sw, sTop + (sBot - sTop) * 0.7, px + sw, sTop);
        ctx.strokeStyle = withAlpha(pal.cobalt, 0.16 + shell * 0.08);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();

      // 3 anchor residue markers along inner pocket contour
      const anchors: [number, number][] = [
        [px - wallW * 0.78, topY + pocketH * 0.56],
        [px, botY - 9],
        [px + wallW * 0.78, topY + pocketH * 0.56],
      ];
      anchors.forEach(([ax, ay]) => {
        ctx.beginPath();
        ctx.arc(ax, ay, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = pal.cobalt;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ax, ay, 5.5, 0, Math.PI * 2);
        ctx.strokeStyle = withAlpha(pal.cobalt, 0.35);
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      const lx = px + st.dockDx;
      const ly = py - 8 + st.dockDy;
      const clash = Math.abs(st.dockDx + 2) > wallW * 0.44 || st.dockDy < -12 || Math.abs(angle) > 20;
      const dist = Math.hypot((st.dockDx - 4) / 34, (st.dockDy - 4) / 28);
      const bonds = clash ? 0 : dist < 0.44 ? 3 : dist < 0.88 ? 1 : 0;

      const note = clash
        ? 'Side-chain collision near the pocket wall'
        : bonds >= 3
          ? 'Three H-bond contacts · stable pocket fit'
          : 'Single polar contact · shallow occupancy';
      if (st.lastDockNote !== note) {
        st.lastDockNote = note;
        setDockNote(note);
      }

      // H-bonds + outward-offset Å distance labels with paper backing
      if (!clash && bonds > 0) {
        const radA = (angle * Math.PI) / 180;
        const headX = lx - Math.cos(radA) * 8;
        const headY = ly + 6 - Math.sin(radA) * 4;
        const activeAnchors = bonds >= 3 ? [anchors[0], anchors[1], anchors[2]] : [anchors[1]];
        activeAnchors.forEach(([ax, ay]) => {
          ctx.save();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = pal.copper;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(headX, headY);
          ctx.stroke();
          ctx.restore();

          const dx = ax - headX;
          const dy = ay - headY;
          const len = Math.max(1, Math.hypot(dx, dy));
          const angStr = `${(1.7 + Math.min(1.6, len / 42)).toFixed(1)} Å`;
          const midX = (ax + headX) * 0.5;
          const midY = (ay + headY) * 0.5;
          // Push label outward from pocket center so bonds remain unobstructed
          const ox = midX >= px ? 11 : -11;
          const oy = midY >= py + 12 ? 9 : -4;
          const tx = midX + ox;
          const ty = midY + oy;
          ctx.font = `9px ${pal.fontMono}`;
          ctx.textAlign = 'center';
          const tw = ctx.measureText(angStr).width + 6;
          ctx.fillStyle = withAlpha(pal.paper, 0.94);
          ctx.fillRect(tx - tw * 0.5, ty - 8, tw, 11);
          ctx.fillStyle = pal.copper;
          ctx.fillText(angStr, tx, ty);
        });
      }

      // Animated ochre steric clash repulsion halo
      if (clash) {
        const cxWall = lx < px ? px - wallW * 0.88 : px + wallW * 0.88;
        const cyWall = Math.max(topY + 18, Math.min(botY - 12, ly));
        const pulseR = 10 + Math.sin(nowS * 6.5) * 3.5;
        ctx.beginPath();
        ctx.arc(cxWall, cyWall, pulseR + 4, 0, Math.PI * 2);
        ctx.fillStyle = withAlpha(pal.ochre, 0.14);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cxWall, cyWall, pulseR, 0, Math.PI * 2);
        ctx.strokeStyle = pal.ochre;
        ctx.lineWidth = 1.55;
        ctx.stroke();
      }

      // Draggable fused bi-ring molecular scaffold (6-ring + 5-ring + polar substituent)
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate((angle * Math.PI) / 180);

      // Fused 6-membered + 5-membered ring silhouette
      const ringFill = clash ? pal.ochreWash : pal.copperWash;
      const ringStroke = clash ? pal.ochre : pal.copper;

      // Primary 6-membered ring centered at (-7, 0)
      ctx.beginPath();
      for (let v = 0; v < 6; v++) {
        const a = (Math.PI / 3) * v;
        const rx = -7 + Math.cos(a) * 14;
        const ry = Math.sin(a) * 14;
        if (v === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.fillStyle = ringFill;
      ctx.fill();
      ctx.strokeStyle = ringStroke;
      ctx.lineWidth = 1.65;
      ctx.stroke();

      // Fused 5-membered ring sharing right edge
      ctx.beginPath();
      ctx.moveTo(0, -12.1);
      ctx.lineTo(15, -7.2);
      ctx.lineTo(19, 0);
      ctx.lineTo(15, 7.2);
      ctx.lineTo(0, 12.1);
      ctx.closePath();
      ctx.fillStyle = ringFill;
      ctx.fill();
      ctx.stroke();

      // Conjugated inner ring arc & polar tail bond
      ctx.beginPath();
      ctx.arc(-7, 0, 7.2, 0, Math.PI * 2);
      ctx.strokeStyle = withAlpha(ringStroke, 0.45);
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(19, 0);
      ctx.lineTo(27, -5);
      ctx.moveTo(-7, 14);
      ctx.lineTo(-7, 21);
      ctx.strokeStyle = ringStroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(-7, 21, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = clash ? pal.ochre : pal.copper;
      ctx.fill();
      ctx.restore();

      // Right-column real-time ΔE (vdW + H-bond) binding potential well curve
      const ex0 = width * 0.72;
      const ex1 = width - 16;
      const ew = Math.max(48, ex1 - ex0);
      const eyTop = 26;
      const eyBot = height - 24;
      const eyZero = eyTop + (eyBot - eyTop) * 0.34;

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `9px ${pal.fontMono}`;
      ctx.textAlign = 'left';
      ctx.fillText('ΔE (vdW + H-bond)', ex0, 14);

      // 0 kcal/mol baseline
      ctx.save();
      ctx.setLineDash([2, 3]);
      ctx.strokeStyle = pal.ruleStrong;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ex0, eyZero);
      ctx.lineTo(ex1, eyZero);
      ctx.stroke();
      ctx.restore();

      // Asymmetric Lennard-Jones / Morse potential well curve
      const eAt = (u: number) => {
        // u in [0, 1]: u ~ 0.12 steric wall (>0), u ~ 0.48 global well (-1.0), u -> 1 asymptote (0)
        const d = 0.22 + u * 1.15;
        const s = 0.56 / d;
        const val = 0.9 * (Math.pow(s, 6) - 2.0 * Math.pow(s, 3));
        return Math.max(-1.08, Math.min(0.65, val));
      };

      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = ex0 + u * ew;
        const eVal = eAt(u);
        const y = eyZero - eVal * ((eyBot - eyZero) * 0.9);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pal.cobalt;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Current pose marker mapped smoothly onto potential well
      const curU = clash
        ? Math.max(0.05, 0.15 - Math.min(0.1, Math.abs(st.dockDx) / 380))
        : Math.min(0.95, 0.34 + dist * 0.52);
      const curE = eAt(curU);
      const mx = ex0 + curU * ew;
      const my = Math.max(eyTop + 6, Math.min(eyBot - 4, eyZero - curE * ((eyBot - eyZero) * 0.9)));

      ctx.beginPath();
      ctx.moveTo(mx, eyZero);
      ctx.lineTo(mx, my);
      ctx.strokeStyle = withAlpha(clash ? pal.ochre : pal.copper, 0.45);
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = clash ? pal.ochre : pal.copper;
      ctx.fill();

      const kcal = (curE * 9.4).toFixed(1);
      ctx.fillStyle = clash ? pal.ochre : pal.copper;
      ctx.font = `9px ${pal.fontMono}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${curE > 0.05 ? '+' : ''}${Math.abs(curE * 9.4) < 0.05 ? '0.0' : kcal} kcal`, ex1, eyBot + 14);
      ctx.fillStyle = pal.inkMuted;
      ctx.textAlign = 'left';
      ctx.fillText(clash ? (tr ? 'Çarpışma' : 'Clash') : tr ? 'Uygun' : 'Well', ex0, eyBot + 14);
    }
  });

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0.08, Math.min(0.92, (e.clientX - rect.left - 38) / Math.max(1, rect.width - 54)));
    const ny = Math.max(0.08, Math.min(0.92, (e.clientY - rect.top - 16) / Math.max(1, rect.height - 50)));

    if (art === 'cytometry' && step === 2) {
      if (e.pointerType === 'mouse') {
        simRef.current.draggingGate = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      setGate({ gx: nx, gy: ny });
    } else if (art === 'docking') {
      const px = (e.clientX - rect.left) / Math.max(1, rect.width);
      if (px > 0.72) return;
      if (e.pointerType === 'mouse') {
        simRef.current.draggingDock = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      const py = (e.clientY - rect.top) / Math.max(1, rect.height);
      simRef.current.targetDockDx = Math.max(-52, Math.min(52, (px - 0.36) * rect.width));
      simRef.current.targetDockDy = Math.max(-34, Math.min(34, (py - 0.5) * rect.height));
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (art === 'cytometry' && simRef.current.draggingGate) {
      const nx = Math.max(0.14, Math.min(0.86, (e.clientX - rect.left - 38) / Math.max(1, rect.width - 54)));
      const ny = Math.max(0.14, Math.min(0.86, (e.clientY - rect.top - 16) / Math.max(1, rect.height - 50)));
      setGate({ gx: nx, gy: ny });
    } else if (art === 'docking' && simRef.current.draggingDock) {
      const px = (e.clientX - rect.left) / Math.max(1, rect.width);
      const py = (e.clientY - rect.top) / Math.max(1, rect.height);
      simRef.current.targetDockDx = Math.max(-52, Math.min(52, (px - 0.36) * rect.width));
      simRef.current.targetDockDy = Math.max(-34, Math.min(34, (py - 0.5) * rect.height));
    } else if (art === 'spheroid') {
      const splitX = rect.width * 0.48;
      if (e.clientX - rect.left < splitX) {
        const cx = splitX * 0.5;
        const outerR = Math.min(splitX * 0.39, rect.height * 0.42);
        const um = Math.max(0, Math.min(200, (Math.abs(e.clientX - rect.left - cx) / Math.max(1, outerR)) * 200));
        setProbeUm(um);
      } else {
        setProbeUm(null);
      }
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    simRef.current.draggingGate = false;
    simRef.current.draggingDock = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div
      ref={(el) => {
        wrapRef.current = el;
        readyForTranslation(el);
      }}
      data-wait-tr={hydrated ? undefined : ''}
      className="ms ms-stage-dark"
    >
      <div className="ms-head">
        <span className="kicker">
          {art === 'cytometry' && 'Annexin V / PI readout'}
          {art === 'blot' && 'SDS-PAGE & reference normalization'}
          {art === 'spheroid' && 'Radial optical section'}
          {art === 'docking' && 'Pocket fit & steric contact'}
        </span>

        {art === 'cytometry' && (
          <div className="lab-tabs" role="group" aria-label="Flow cytometry sample">
            <button
              type="button"
              className="lab-tab"
              aria-pressed={!toggleFlag && param < 50}
              onClick={() => {
                setToggleFlag(false);
                setParam(0);
              }}
            >
              Control
            </button>
            <button
              type="button"
              className="lab-tab"
              aria-pressed={toggleFlag || param >= 50}
              onClick={() => {
                setToggleFlag(true);
                setParam(100);
                setStep(2);
              }}
            >
              Treated
            </button>
          </div>
        )}

        {art === 'blot' && (
          <div className="lab-tabs" role="group" aria-label="Western blot calibration">
            <button
              type="button"
              className="lab-tab"
              aria-pressed={!toggleFlag}
              onClick={() => setToggleFlag(false)}
            >
              Raw signal
            </button>
            <button
              type="button"
              className="lab-tab"
              aria-pressed={toggleFlag}
              onClick={() => {
                setToggleFlag(true);
                setStep(2);
              }}
            >
              Normalized
            </button>
          </div>
        )}

        {art === 'spheroid' && (
          <div className="lab-tabs" role="group" aria-label="Spheroid penetration mode">
            <button
              type="button"
              className="lab-tab"
              aria-pressed={param < 50}
              onClick={() => {
                setToggleFlag(false);
                setParam(18);
              }}
            >
              Rim-limited
            </button>
            <button
              type="button"
              className="lab-tab"
              aria-pressed={param >= 50}
              onClick={() => {
                setToggleFlag(true);
                setParam(92);
                setStep(2);
              }}
            >
              Core-penetrating
            </button>
          </div>
        )}

        {art === 'docking' && (
          <div className="lab-tabs" role="group" aria-label="Docking pose selector">
            <button
              type="button"
              className="lab-tab"
              aria-pressed={param <= -18}
              onClick={() => {
                simRef.current.targetDockDx = -44;
                simRef.current.targetDockDy = -16;
                setParam(-28);
              }}
            >
              Pose 1 · Clash
            </button>
            <button
              type="button"
              className="lab-tab"
              aria-pressed={param > -18 && param < 0}
              onClick={() => {
                simRef.current.targetDockDx = -14;
                simRef.current.targetDockDy = 8;
                setParam(-8);
              }}
            >
              Pose 2 · Partial
            </button>
            <button
              type="button"
              className="lab-tab"
              aria-pressed={param >= 0}
              onClick={() => {
                simRef.current.targetDockDx = 6;
                simRef.current.targetDockDy = 4;
                setParam(4);
                setStep(2);
              }}
            >
              Pose 3 · Best fit
            </button>
          </div>
        )}
      </div>

      <canvas
        ref={canvasRef}
        className="lab-canvas ms-canvas"
        style={{
          touchAction: 'pan-y',
          cursor: art === 'docking' ? 'grab' : art === 'cytometry' && step === 2 ? 'crosshair' : 'default',
        }}
        aria-hidden="true"
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        onPointerLeave={() => {
          if (art === 'spheroid') setProbeUm(null);
        }}
      />

      <label className="lab-slider-row mono">
        <span className="kicker">
          {art === 'cytometry' && 'Dose response'}
          {art === 'blot' && 'Loading variance'}
          {art === 'spheroid' && 'Penetration'}
          {art === 'docking' && 'Ligand angle'}
        </span>
        <input
          type="range"
          className="lab-range"
          min={art === 'docking' ? -45 : 0}
          max={art === 'docking' ? 45 : 100}
          step="1"
          value={param}
          onChange={(e) => setParam(Number(e.target.value))}
        />
        <span className="lab-val num">{art === 'docking' ? `${param > 0 ? '+' : ''}${param}°` : `${param}%`}</span>
      </label>

      <div className="ms-foot mono">
        <span>
          {art === 'cytometry' &&
            step === 2 &&
            `Q3 Intact ${quadStats.q3}% · Q4 Lipid ${quadStats.q4}% · Q2 Damage ${quadStats.q2}%`}
          {art === 'cytometry' && step < 2 && 'Single-cell flow interrogation · Switch step 03 for gate'}
          {art === 'blot' && 'Target protein · Reference loading control'}
          {art === 'spheroid' &&
            (probeUm !== null ? `Optical depth probe r = ${Math.round(probeUm)} µm` : 'Outer cells · Inner cells · Fluorescent label')}
          {art === 'docking' && dockNote}
        </span>
        <span>Illustrative simulation · No experimental data shown</span>
      </div>
    </div>
  );
}
