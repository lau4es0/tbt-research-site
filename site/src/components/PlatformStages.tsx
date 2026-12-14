import { useEffect, useRef, useState, type RefObject } from 'react';
import { openInspector } from '../lib/events';
import { isTurkish, useCanvasLoop, withAlpha } from '../lib/canvasTheme';

type Props = {
  stage: number;
  reduced: boolean;
  progressRef: RefObject<number>;
};

/* ============================================================================
   STAGE 02 (stage === 1): Live Draggable Docking & 60fps Screening Funnel
   ============================================================================ */
type PoseId = 'clash' | 'partial' | 'best';

const POSES: Record<PoseId, { label: string; dx: number; dy: number; angle: number }> = {
  clash: { label: 'Pose A · Steric clash', dx: -44, dy: -16, angle: -28 },
  partial: { label: 'Pose B · Partial fit', dx: -16, dy: 8, angle: -10 },
  best: { label: 'Best pose · Docked', dx: 6, dy: 4, angle: 4 },
};

function DockingStage({ progressRef }: { progressRef: RefObject<number> }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const mainCanvas = useRef<HTMLCanvasElement>(null);
  const funnelCanvas = useRef<HTMLCanvasElement>(null);

  const [pose, setPose] = useState<PoseId>('best');
  const [angle, setAngle] = useState<number>(4);
  const [readout, setReadout] = useState({ bonds: 3, clash: false, note: 'Three H-bond contacts · stable pocket fit' });

  const stateRef = useRef({
    targetDx: 6,
    targetDy: 4,
    targetAngle: 4,
    dx: 6,
    dy: 4,
    angle: 4,
    interacted: false,
    dragging: false,
    lastReport: '',
  });

  // Deterministic screening funnel particle pool
  const particlesRef = useRef(
    Array.from({ length: 34 }, (_, i) => ({
      x: (i / 34) * 1,
      yBias: ((i * 37) % 19) / 18 - 0.5,
      speed: 0.08 + ((i * 13) % 7) * 0.012,
      score: ((i * 29) % 100) / 100, // >= 0.76 becomes bench lead
    })),
  );

  useEffect(() => {
    if (wrapRef.current) {
      queueMicrotask(() => {
        (window as unknown as { __tbtTranslate?: (n: HTMLElement) => void }).__tbtTranslate?.(wrapRef.current!);
      });
    }
  }, [readout.note, pose]);

  const applyPreset = (id: PoseId) => {
    const p = POSES[id];
    const st = stateRef.current;
    st.interacted = true;
    st.targetDx = p.dx;
    st.targetDy = p.dy;
    st.targetAngle = p.angle;
    setPose(id);
    setAngle(p.angle);
  };

  useCanvasLoop(mainCanvas, ({ ctx, width, height, t, dt, reduced, pal }) => {
    const st = stateRef.current;
    if (!st.interacted && !st.dragging) {
      const p = progressRef.current;
      // Gently morph from clash -> best along chapter scroll until user drags or picks a pose
      const mix = Math.min(1, Math.max(0, p * 1.4));
      st.targetDx = -44 + 50 * mix;
      st.targetDy = -16 + 20 * mix;
      st.targetAngle = -28 + 32 * mix;
    }

    const ease = reduced ? 1 : 1 - Math.exp(-dt * 8);
    st.dx += (st.targetDx - st.dx) * ease;
    st.dy += (st.targetDy - st.dy) * ease;
    st.angle += (st.targetAngle - st.angle) * ease;

    // Gentle thermal micro-vibration at equilibrium
    const idleJitterX = reduced || st.dragging ? 0 : Math.sin(t * 2.4) * 1.1;
    const idleJitterY = reduced || st.dragging ? 0 : Math.cos(t * 1.9) * 0.9;

    const plotSplit = Math.round(width * 0.71);
    const px = width * 0.355; // Pocket horizontal center
    const py = height * 0.5;

    // Subtle drafting axis lines
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(14, height - 18);
    ctx.lineTo(plotSplit - 18, height - 18);
    ctx.moveTo(14, 14);
    ctx.lineTo(14, height - 18);
    ctx.stroke();

    // Binding pocket outer boundary + cobalt wash
    const wallHalfW = Math.min(82, plotSplit * 0.22);
    const pocketH = height * 0.64;
    const topY = py - pocketH * 0.5;
    const botY = py + pocketH * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px - wallHalfW - 64, topY);
    ctx.lineTo(px - wallHalfW, topY);
    ctx.bezierCurveTo(px - wallHalfW, topY + pocketH * 0.72, px - wallHalfW * 0.48, botY, px, botY);
    ctx.bezierCurveTo(px + wallHalfW * 0.48, botY, px + wallHalfW, topY + pocketH * 0.72, px + wallHalfW, topY);
    ctx.lineTo(px + wallHalfW + 64, topY);
    ctx.lineTo(px + wallHalfW + 64, height - 18);
    ctx.lineTo(px - wallHalfW - 64, height - 18);
    ctx.closePath();
    ctx.fillStyle = withAlpha(pal.cobaltWash, 0.85);
    ctx.fill();
    ctx.strokeStyle = pal.cobalt;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    // 4 nested potential energy contour isolines inside cavity
    for (let ring = 1; ring <= 4; ring++) {
      const s = 1 - ring * 0.14;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px - wallHalfW * s, topY + 6 + ring * 6);
      ctx.bezierCurveTo(
        px - wallHalfW * s,
        topY + pocketH * 0.66,
        px - wallHalfW * 0.42 * s,
        botY - ring * 8,
        px,
        botY - ring * 8,
      );
      ctx.bezierCurveTo(
        px + wallHalfW * 0.42 * s,
        botY - ring * 8,
        px + wallHalfW * s,
        topY + pocketH * 0.66,
        px + wallHalfW * s,
        topY + 6 + ring * 6,
      );
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = withAlpha(pal.cobalt, 0.16 + ring * 0.08);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    // 3 anchor residues along cavity wall
    const anchors: [number, number][] = [
      [px - wallHalfW * 0.84, topY + pocketH * 0.56],
      [px, botY - 10],
      [px + wallHalfW * 0.84, topY + pocketH * 0.56],
    ];

    const lx = px + st.dx + idleJitterX;
    const ly = py - 8 + st.dy + idleJitterY;
    const clash = Math.abs(st.dx + 2) > wallHalfW * 0.42 || st.dy < -10 || Math.abs(st.angle) > 20;
    const distFromBest = Math.hypot((st.dx - 6) / 38, (st.dy - 4) / 28);
    const bonds = clash ? 0 : distFromBest < 0.42 ? 3 : distFromBest < 0.85 ? 1 : 0;

    const reportKey = `${bonds}-${clash}`;
    if (st.lastReport !== reportKey) {
      st.lastReport = reportKey;
      setReadout({
        bonds,
        clash,
        note: clash
          ? 'Side-chain collision near the pocket wall'
          : bonds >= 3
            ? 'Three H-bond contacts · stable pocket fit'
            : bonds === 1
              ? 'Single polar contact · shallow occupancy'
              : 'Approach pocket center to form polar contacts',
      });
    }

    // Draw H-bond contact dashes and collect Å distance markers to paint over ligand
    const bondLabels: { x: number; y: number; text: string }[] = [];
    if (!clash && bonds > 0) {
      const count = bonds >= 3 ? 3 : 1;
      for (let i = 0; i < count; i++) {
        const idx = count === 1 ? 1 : i;
        const [ax, ay] = anchors[idx];
        const targetX = count === 1 ? lx : lx + (idx === 0 ? -18 : idx === 2 ? 32 : 0);
        const targetY = count === 1 ? ly + 18 : ly + (idx === 1 ? 20 : idx === 2 ? 14 : 4);
        const angstrom = (2.6 + Math.hypot(ax - targetX, ay - targetY) * 0.018).toFixed(1);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(targetX, targetY);
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = pal.copper;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        const mx = (ax + targetX) * 0.5;
        const my = (ay + targetY) * 0.5;
        const lbl = `${angstrom} Å`;
        if (idx === 0) bondLabels.push({ x: mx - 6, y: my - 14, text: lbl });
        else if (idx === 1) bondLabels.push({ x: mx + 22, y: my + 4, text: lbl });
        else bondLabels.push({ x: mx - 4, y: ly - 28, text: lbl });
      }
    }

    // Draw anchor residue dots
    for (const [ax, ay] of anchors) {
      ctx.beginPath();
      ctx.arc(ax, ay, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = pal.vellum;
      ctx.fill();
      ctx.strokeStyle = pal.cobalt;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Draw steric clash shockwave arcs in ochre
    if (clash) {
      const cx = lx < px ? px - wallHalfW * 0.92 : px + wallHalfW * 0.92;
      const cy = Math.max(topY + 18, Math.min(botY - 24, ly));
      const pulse = reduced ? 0.5 : (t * 1.4) % 1;
      for (let k = 0; k < 2; k++) {
        const rad = 10 + ((pulse + k * 0.5) % 1) * 18;
        const alpha = 1 - ((pulse + k * 0.5) % 1);
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.strokeStyle = withAlpha(pal.ochre, alpha * 0.85);
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.strokeStyle = pal.ochre;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy - 5);
      ctx.lineTo(cx + 5, cy + 5);
      ctx.moveTo(cx + 5, cy - 5);
      ctx.lineTo(cx - 5, cy + 5);
      ctx.stroke();
    }

    // Draggable Ligand Bi-Ring Scaffold
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate((st.angle * Math.PI) / 180);

    const accentStroke = clash ? pal.ochre : pal.copper;
    const accentFill = clash ? pal.ochreWash : pal.copperWash;

    // Hexagon core
    ctx.beginPath();
    for (let v = 0; v < 6; v++) {
      const a = (Math.PI / 3) * v - Math.PI / 6;
      const rx = Math.cos(a) * 24;
      const ry = Math.sin(a) * 24;
      if (v === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.fillStyle = withAlpha(accentFill, 0.92);
    ctx.fill();
    ctx.strokeStyle = accentStroke;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Fused 5-member heteroring
    ctx.beginPath();
    ctx.moveTo(21, -12);
    ctx.lineTo(42, -16);
    ctx.lineTo(50, 2);
    ctx.lineTo(36, 17);
    ctx.lineTo(21, 12);
    ctx.closePath();
    ctx.fillStyle = pal.vellum;
    ctx.fill();
    ctx.strokeStyle = accentStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Atom anchors
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = accentStroke;
    ctx.fill();

    for (const [vx, vy] of [
      [-21, 0],
      [0, 24],
      [36, 17],
    ]) {
      ctx.beginPath();
      ctx.arc(vx, vy, 3, 0, Math.PI * 2);
      ctx.fillStyle = pal.ink;
      ctx.fill();
    }
    ctx.restore();

    for (const lbl of bondLabels) {
      ctx.fillStyle = withAlpha(pal.paper, 0.92);
      ctx.fillRect(lbl.x - 16, lbl.y - 10, 32, 13);
      ctx.fillStyle = pal.copper;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'center';
      ctx.fillText(lbl.text, lbl.x, lbl.y);
    }

    // Right panel: Live relative ΔE Binding Potential Well curve
    const gx0 = plotSplit + 12;
    const gx1 = width - 14;
    const gy0 = 26;
    const gy1 = height - 32;
    const gw = gx1 - gx0;
    const gh = gy1 - gy0;

    if (gw > 70) {
      ctx.strokeStyle = pal.ruleStrong;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx0, gy0);
      ctx.lineTo(gx0, gy1);
      ctx.lineTo(gx1, gy1);
      ctx.stroke();

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'left';
      ctx.fillText('ΔE (vdW + H-bond)', gx0 + 4, gy0 - 8);

      // Zero dashed line
      const zeroY = gy0 + gh * 0.34;
      ctx.save();
      ctx.setLineDash([2, 3]);
      ctx.strokeStyle = pal.rule;
      ctx.beginPath();
      ctx.moveTo(gx0, zeroY);
      ctx.lineTo(gx1, zeroY);
      ctx.stroke();
      ctx.restore();

      // Plot potential well E(u) for u in [-1, 1]
      const evalE = (u: number) => {
        const well = -Math.exp(-u * u * 3.6);
        const wall = Math.pow(Math.abs(u), 6) * 0.95;
        return well + wall;
      };

      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const u = -1 + (2 * i) / 48;
        const e = evalE(u);
        const x = gx0 + (i / 48) * gw;
        const y = zeroY - e * (gh * 0.56);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pal.cobalt;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Current marker on potential curve
      const curU = Math.max(-0.98, Math.min(0.98, (st.dx - 6) / 56 + (st.angle - 4) * 0.008));
      const curE = clash ? Math.max(0.18, evalE(curU) + 0.45) : evalE(curU);
      const mx = gx0 + ((curU + 1) * 0.5) * gw;
      const my = Math.max(gy0 + 4, Math.min(gy1 - 4, zeroY - curE * (gh * 0.56)));

      ctx.beginPath();
      ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = clash ? pal.ochre : pal.copper;
      ctx.fill();
      ctx.strokeStyle = pal.paper;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  });

  // 60fps Candidate Screening Particle Funnel
  useCanvasLoop(funnelCanvas, ({ ctx, width, height, dt, reduced, pal }) => {
    const padX = 16;
    const w = width - padX * 2;
    const midY = height * 0.5;

    // Funnel rails
    ctx.beginPath();
    ctx.moveTo(padX, 8);
    ctx.lineTo(padX + w * 0.34, 16);
    ctx.lineTo(padX + w * 0.67, 25);
    ctx.lineTo(padX + w, 32);
    ctx.lineTo(padX + w, height - 32);
    ctx.lineTo(padX + w * 0.67, height - 25);
    ctx.lineTo(padX + w * 0.34, height - 16);
    ctx.lineTo(padX, height - 8);
    ctx.closePath();
    ctx.fillStyle = withAlpha(pal.cobaltWash, 0.55);
    ctx.fill();
    ctx.strokeStyle = pal.ruleStrong;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Update & render streaming candidates
    const list = particlesRef.current;
    for (const pt of list) {
      if (!reduced) {
        pt.x += pt.speed * dt;
        if (pt.x > 1.04) pt.x = -0.04;
      }
      const u = Math.max(0, Math.min(1, pt.x));
      const x = padX + u * w;

      const stage1Cut = pt.score < 0.38;
      const stage2Cut = pt.score >= 0.38 && pt.score < 0.76;
      let y = midY + pt.yBias * (1 - u * 0.72) * (height * 0.62);
      let alpha = 0.72;
      let color = pal.cobalt;
      let radius = 2.4;

      if (stage1Cut && u > 0.33) {
        const drop = (u - 0.33) / 0.67;
        y += Math.sign(pt.yBias || 1) * drop * 22;
        alpha = Math.max(0, 0.65 - drop * 0.9);
      } else if (stage2Cut && u > 0.66) {
        const drop = (u - 0.66) / 0.34;
        y += Math.sign(pt.yBias || -1) * drop * 18;
        alpha = Math.max(0, 0.65 - drop * 1.1);
      } else if (pt.score >= 0.76 && u > 0.66) {
        color = pal.copper;
        radius = 3.1;
        alpha = 0.95;
      }

      if (alpha > 0.03) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = withAlpha(color, alpha);
        ctx.fill();
      }
    }
  });

  const mapPointerToPocket = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
    if (relX > 0.72) return; // Right side is energy plot
    const nextDx = Math.max(-56, Math.min(56, (relX - 0.355) * rect.width));
    const nextDy = Math.max(-36, Math.min(34, (relY - 0.48) * rect.height));
    stateRef.current.interacted = true;
    stateRef.current.targetDx = nextDx;
    stateRef.current.targetDy = nextDy;
  };

  return (
    <div ref={wrapRef} className="pstage pstage-docking" data-axis="cobalt">
      <div className="pstage-bar">
        <span className="kicker">In silico screening · PDB 4UND cavity</span>
        <div className="pstage-seg" role="group" aria-label="Docking pose selector">
          {(Object.keys(POSES) as PoseId[]).map((id) => (
            <button
              key={id}
              type="button"
              className="pstage-btn mono"
              aria-pressed={pose === id}
              onClick={() => applyPreset(id)}
            >
              {POSES[id].label}
            </button>
          ))}
        </div>
      </div>

      <div className="pstage-canvas-box">
        <canvas
          ref={mainCanvas}
          className="lab-canvas pstage-canvas-main"
          style={{ touchAction: 'pan-y', cursor: 'grab' }}
          role="img"
          aria-label="Binding pocket cross-section"
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse') {
              stateRef.current.dragging = true;
              e.currentTarget.style.cursor = 'grabbing';
              e.currentTarget.setPointerCapture(e.pointerId);
            }
            mapPointerToPocket(e);
          }}
          onPointerMove={(e) => {
            if (stateRef.current.dragging) mapPointerToPocket(e);
          }}
          onPointerUp={(e) => {
            stateRef.current.dragging = false;
            e.currentTarget.style.cursor = 'grab';
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          }}
          onPointerCancel={() => {
            stateRef.current.dragging = false;
          }}
        />
      </div>

      <label className="lab-slider-row mono">
        <span className="kicker">Ligand angle</span>
        <input
          type="range"
          className="lab-range"
          min="-45"
          max="45"
          step="1"
          value={angle}
          onChange={(e) => {
            const v = Number(e.target.value);
            stateRef.current.interacted = true;
            stateRef.current.targetAngle = v;
            setAngle(v);
          }}
        />
        <span className="lab-val num">{angle > 0 ? `+${angle}°` : `${angle}°`}</span>
      </label>

      <div className="pstage-legend mono">
        <span>
          <i className="swatch" style={{ background: 'var(--cobalt)' }} />
          <span>Protein pocket</span>
        </span>
        <span>
          <i className="swatch" style={{ background: readout.clash ? 'var(--ochre)' : 'var(--copper)' }} />
          <span>Small molecule</span>
        </span>
        <span className="pstage-note">{readout.note}</span>
      </div>

      <div className="pstage-funnel" aria-label="Rational screening funnel">
        <canvas ref={funnelCanvas} className="lab-canvas pstage-canvas-funnel" aria-hidden="true" />
        <ol className="pstage-funnel-labels mono" role="list">
          <li>
            <span className="num">01</span>
            <span>Compound library</span>
          </li>
          <li>
            <span className="num">02</span>
            <span>Docking & MD</span>
          </li>
          <li>
            <span className="num">03</span>
            <span>ADMET filter</span>
          </li>
          <li>
            <span className="num">04</span>
            <span>Bench leads</span>
          </li>
        </ol>
      </div>

      <div className="pstage-foot mono">
        <span>Drag ligand or scrub angle · Live simulation</span>
        <button type="button" className="text-link" onClick={() => openInspector('4UND')}>
          <span>Inspect in Mol*</span> <span className="num">4UND</span> ↗
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   STAGE 03 (stage === 2): Reaction-Flux & Pathway Mechanics (7ALV / 1PIN)
   ============================================================================ */
type AxisTab = 'pin1' | 'ferroptosis' | 'nlrp3';

const AXIS_META: Record<AxisTab, { tab: string; axis: string; pdb: string }> = {
  pin1: { tab: 'PIN1–NRF2', axis: 'copper', pdb: '1PIN' },
  ferroptosis: { tab: 'SelB-1 · Ferroptosis', axis: 'ochre', pdb: '4UND' },
  nlrp3: { tab: 'Microglia · NLRP3', axis: 'wine', pdb: '7ALV' },
};

function MechanismStage({ progressRef }: { progressRef: RefObject<number> }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [tab, setTab] = useState<AxisTab>('pin1');
  const [dose, setDose] = useState<number>(1.2); // PIN1: 0..2.4 µM; SelB-1: %; NLRP3: 0..5.0 µM
  const [moxMode, setMoxMode] = useState<boolean>(false);
  const [interacted, setInteracted] = useState<boolean>(false);
  const meta = AXIS_META[tab];

  const liveRef = useRef({ tab, dose, moxMode, interacted, animDose: dose });
  liveRef.current.tab = tab;
  liveRef.current.dose = dose;
  liveRef.current.moxMode = moxMode;
  liveRef.current.interacted = interacted;

  useEffect(() => {
    if (wrapRef.current) {
      queueMicrotask(() => {
        (window as unknown as { __tbtTranslate?: (n: HTMLElement) => void }).__tbtTranslate?.(wrapRef.current!);
      });
    }
  }, [tab, moxMode]);

  useCanvasLoop(canvasRef, ({ ctx, width, height, t, dt, reduced, pal }) => {
    const st = liveRef.current;
    let target = st.dose;
    if (!st.interacted) {
      const p = Math.min(1, Math.max(0, progressRef.current));
      if (st.tab === 'pin1') target = 0.2 + p * 1.4;
      else if (st.tab === 'ferroptosis') target = 18 + p * 74;
      else target = 0.3 + p * 2.2;
    }
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 8);
    st.animDose += (target - st.animDose) * ease;
    const val = st.animDose;

    if (st.tab === 'pin1') {
      // KPT-6566 occupancy fraction: IC50 band 0.3–1.4 uM
      const splitX = width * 0.67;
      const midY = height * 0.5;
      const frac = 1 / (1 + Math.pow(0.7 / Math.max(0.01, val), 2.1));

      // Center baseline axis
      ctx.strokeStyle = pal.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(14, midY);
      ctx.lineTo(splitX - 16, midY);
      ctx.stroke();

      // Sculpted PIN1 WW macromolecular domain cradle with internal fold isolines
      const bx = 18;
      const bw = Math.max(82, splitX * 0.25);
      ctx.beginPath();
      ctx.moveTo(bx + 18, midY - 36);
      ctx.lineTo(bx + bw - 8, midY - 36);
      ctx.quadraticCurveTo(bx + bw, midY - 36, bx + bw, midY - 20);
      ctx.lineTo(bx + bw - 20, midY);
      ctx.lineTo(bx + bw, midY + 20);
      ctx.quadraticCurveTo(bx + bw, midY + 36, bx + bw - 8, midY + 36);
      ctx.lineTo(bx + 18, midY + 36);
      ctx.bezierCurveTo(bx - 4, midY + 36, bx - 4, midY - 36, bx + 18, midY - 36);
      ctx.closePath();
      ctx.fillStyle = pal.stone;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Delicate internal structural fold contours
      ctx.save();
      ctx.setLineDash([2, 3]);
      ctx.strokeStyle = withAlpha(pal.inkMuted, 0.45);
      ctx.lineWidth = 1;
      for (const s of [0.68, 0.42]) {
        ctx.beginPath();
        ctx.arc(bx + bw * 0.44, midY, 26 * s, Math.PI * 0.32, Math.PI * 1.68);
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = pal.ink;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'center';
      ctx.fillText('PIN1 WW', bx + bw * 0.43, midY + 3.5);

      // Faceted hexagonal KPT-6566 covalent modifier docking cleanly into the pocket cleft
      const wedgeSlideX = bx + bw + 3;
      const wedgeShiftY = (1 - frac) * -46;
      ctx.save();
      ctx.translate(wedgeSlideX, midY + wedgeShiftY);
      ctx.beginPath();
      ctx.moveTo(3, -14);
      ctx.lineTo(-17, 0);
      ctx.lineTo(3, 14);
      ctx.lineTo(13, 6);
      ctx.lineTo(13, -6);
      ctx.closePath();
      ctx.fillStyle = withAlpha(pal.copperWash, 0.35 + frac * 0.65);
      ctx.fill();
      ctx.strokeStyle = withAlpha(pal.copper, 0.38 + frac * 0.62);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // Covalent bond pulse when engaged
      if (frac > 0.45 && !reduced) {
        const ring = (t * 0.9) % 1;
        ctx.beginPath();
        ctx.arc(bx + bw - 14, midY, 5 + ring * 13, 0, Math.PI * 2);
        ctx.strokeStyle = withAlpha(pal.copper, (1 - ring) * 0.65);
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Sinusoidal helical p-NRF2 peptide ribbon relaxing rightward on spring release (NO box)
      const nrfX = bx + bw + 20 + frac * Math.min(44, splitX * 0.12);
      const nrfW = Math.min(92, splitX * 0.25);
      const wavePhase = reduced ? 0 : t * (2.0 + frac * 1.8);
      for (let strand = 0; strand < 2; strand++) {
        ctx.beginPath();
        for (let i = 0; i <= 28; i++) {
          const u = i / 28;
          const x = nrfX + u * nrfW;
          const amp = (7 + frac * 5) * Math.sin(u * Math.PI);
          const y = midY + Math.sin(u * Math.PI * 3.0 + wavePhase + strand * Math.PI) * amp;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = strand === 0 ? pal.copper : withAlpha(pal.copper, 0.45);
        ctx.lineWidth = strand === 0 ? 2.2 : 1.3;
        ctx.stroke();
      }
      // Phosphorylated pS/pT nodes along p-NRF2 ribbon
      for (const u of [0.28, 0.72]) {
        const rx = nrfX + u * nrfW;
        const ry = midY + Math.sin(u * Math.PI * 3.0 + wavePhase) * ((7 + frac * 5) * Math.sin(u * Math.PI));
        ctx.beginPath();
        ctx.arc(rx, ry, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = pal.copperWash;
        ctx.fill();
        ctx.strokeStyle = pal.copper;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }
      ctx.fillStyle = pal.copper;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'center';
      ctx.fillText('p-NRF2', nrfX + nrfW * 0.5, midY - 22);

      // Open rotating catalytic redox ring for GPX4 / GSH (NO box)
      const ringR = Math.min(34, splitX * 0.095);
      const gpxCx = splitX - ringR - 20;
      const rot = reduced ? 0.2 : t * (0.45 + frac * 1.4);
      const gpxCol = frac > 0.3 ? pal.verdigris : pal.inkMuted;

      ctx.beginPath();
      ctx.arc(gpxCx, midY, ringR, 0, Math.PI * 2);
      ctx.fillStyle = frac > 0.3 ? withAlpha(pal.verdigrisWash, 0.28 + frac * 0.6) : withAlpha(pal.vellum, 0.6);
      ctx.fill();

      for (let arc = 0; arc < 2; arc++) {
        const a0 = rot + arc * Math.PI;
        ctx.beginPath();
        ctx.arc(gpxCx, midY, ringR, a0, a0 + Math.PI * 0.78);
        ctx.strokeStyle = gpxCol;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(gpxCx, midY, ringR - 5, -rot + arc * Math.PI + 0.4, -rot + arc * Math.PI + 0.4 + Math.PI * 0.65);
        ctx.strokeStyle = withAlpha(gpxCol, 0.48);
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.fillStyle = gpxCol;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'center';
      ctx.fillText('GPX4', gpxCx, midY - 2);
      ctx.fillText('GSH', gpxCx, midY + 11);

      // Flux stream between released p-NRF2 and GPX4 / GSH
      const flowStart = nrfX + nrfW + 6;
      const flowEnd = gpxCx - ringR - 6;
      if (flowEnd > flowStart + 8 && frac > 0.15) {
        const count = Math.max(1, Math.round(frac * 5));
        for (let k = 0; k < count; k++) {
          const u = ((t * (0.45 + frac * 0.4) + k / count) % 1);
          const qx = flowStart + u * (flowEnd - flowStart);
          ctx.beginPath();
          ctx.arc(qx, midY, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = pal.verdigris;
          ctx.fill();
        }
      }

      // Right plot: Live disruption curve + shaded 0.3–1.4 uM published band
      const gx0 = splitX + 12;
      const gx1 = width - 12;
      const gy0 = 24;
      const gy1 = height - 28;
      const gw = gx1 - gx0;
      const gh = gy1 - gy0;
      if (gw > 70) {
        const xBandStart = gx0 + (0.3 / 2.4) * gw;
        const xBandEnd = gx0 + (1.4 / 2.4) * gw;
        ctx.fillStyle = withAlpha(pal.copperWash, 0.8);
        ctx.fillRect(xBandStart, gy0, xBandEnd - xBandStart, gh);

        ctx.strokeStyle = pal.ruleStrong;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx0, gy0);
        ctx.lineTo(gx0, gy1);
        ctx.lineTo(gx1, gy1);
        ctx.stroke();

        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const c = (i / 40) * 2.4;
          const yF = 1 / (1 + Math.pow(0.7 / Math.max(0.01, c), 2.1));
          const x = gx0 + (i / 40) * gw;
          const y = gy1 - yF * gh;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = pal.copper;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        const curX = gx0 + Math.min(1, val / 2.4) * gw;
        const curY = gy1 - frac * gh;
        ctx.beginPath();
        ctx.arc(curX, curY, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = pal.copper;
        ctx.fill();

        ctx.fillStyle = pal.inkMuted;
        ctx.font = `10px ${pal.fontMono}`;
        ctx.textAlign = 'left';
        ctx.fillText('0.3–1.4 µM', gx0 + 4, gy0 - 7);
        ctx.fillText('0', gx0, gy1 + 14);
        ctx.textAlign = 'right';
        ctx.fillText('2.4 µM', gx1, gy1 + 14);
      }
    } else if (st.tab === 'ferroptosis') {
      const f = Math.max(0, Math.min(1, val / 100));
      const padX = 18;
      const w = width - padX * 2;
      const topStripY = 26;

      // Left Topoisomerase I & II dual clamp meters + membrane wavefront
      ctx.fillStyle = pal.ink;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'left';
      ctx.fillText(`Topo I & II: ${Math.round((1 - f * 0.82) * 100)}%`, padX, topStripY);
      ctx.fillText(`GSH: ${Math.round((1 - f * 0.78) * 100)}%`, padX + w * 0.34, topStripY);
      ctx.fillStyle = pal.copper;
      ctx.fillText(`Lipid ROS: ↑ ${Math.round(f * 100)}%`, padX + w * 0.66, topStripY);

      // Live Lipid Bilayer Peroxidation Wavefront Strip
      const memY = 72;
      const countHeads = 26;
      const step = w / (countHeads - 1);
      for (let i = 0; i < countHeads; i++) {
        const hx = padX + i * step;
        const wave = reduced ? f : 0.5 + 0.5 * Math.sin(t * 4.2 - i * 0.55);
        const peroxidized = i / (countHeads - 1) < f && wave > 0.35;
        const col = peroxidized ? pal.copper : pal.stone;
        const stroke = peroxidized ? pal.copper : pal.inkMuted;

        ctx.strokeStyle = withAlpha(stroke, 0.5);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(hx - 2, memY - 12);
        ctx.lineTo(hx - 2, memY + 12);
        ctx.moveTo(hx + 2, memY - 12);
        ctx.lineTo(hx + 2, memY + 12);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(hx, memY - 15, 4, 0, Math.PI * 2);
        ctx.arc(hx, memY + 15, 4, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }

      // Live synchronized waveforms below bilayer (Lipid ROS vs flat Apoptosis)
      const cy0 = 122;
      const cy1 = height - 24;
      const ch = cy1 - cy0;
      ctx.strokeStyle = pal.ruleStrong;
      ctx.beginPath();
      ctx.moveTo(padX, cy1);
      ctx.lineTo(padX + w, cy1);
      ctx.stroke();

      // Flat Apoptosis baseline (untriggered)
      ctx.beginPath();
      ctx.setLineDash([3, 3]);
      ctx.moveTo(padX, cy1 - ch * 0.14);
      ctx.lineTo(padX + w, cy1 - ch * 0.14);
      ctx.strokeStyle = pal.inkMuted;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.setLineDash([]);

      // Rising Lipid ROS wavefront curve
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const u = i / 50;
        const amp = Math.pow(u, 1.4) * f;
        const ripple = reduced ? 0 : Math.sin(u * 14 - t * 4) * 3 * f;
        const x = padX + u * w;
        const y = cy1 - ch * 0.15 - amp * (ch * 0.72) + ripple;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pal.copper;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Falling GSH curve
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const u = i / 50;
        const drop = 1 - u * f * 0.78;
        const x = padX + u * w;
        const y = cy1 - drop * (ch * 0.76);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pal.ochre;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'left';
      ctx.fillText(isTurkish() ? 'Apoptoz (—)' : 'Apoptosis (—)', padX + 4, cy1 - ch * 0.18 - 4);
      ctx.fillStyle = pal.copper;
      ctx.textAlign = 'right';
      ctx.fillText('Ferroptosis LPO ↑', padX + w, cy0 + 8);
    } else {
      // Microglia · NLRP3 radial harmonic inflammasome + IC50 = 1.02 uM curve
      const splitX = width * 0.56;
      const cx = splitX * 0.5;
      const cy = height * 0.5;
      const ilFrac = 1 / (1 + Math.pow(val / 1.02, 1.8));
      const activeCol = st.moxMode ? pal.verdigris : pal.wine;
      const ampScale = st.moxMode ? Math.min(1, 0.25 + val * 0.25) : Math.max(0.1, ilFrac);

      // Radiating harmonic waves
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const phase = reduced ? rIdx / 3 : ((t * 0.45 + rIdx / 3) % 1);
        const rad = 28 + phase * 62 * (0.4 + ampScale * 0.6);
        const alpha = (1 - phase) * (0.2 + ampScale * 0.55);
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.strokeStyle = withAlpha(activeCol, alpha);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // 6-subunit NLRP3 inflammasome hex ring
      for (let s = 0; s < 6; s++) {
        const a = (Math.PI * 2 * s) / 6 + (reduced ? 0 : t * 0.25);
        const sx = cx + Math.cos(a) * 26;
        const sy = cy + Math.sin(a) * 26;
        ctx.beginPath();
        ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = st.moxMode ? pal.verdigrisWash : pal.wineWash;
        ctx.fill();
        ctx.strokeStyle = activeCol;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.fillStyle = pal.ink;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'center';
      ctx.fillText(st.moxMode ? 'NRF2' : 'NLRP3', cx, cy + 4);

      // Right plot: Dose-response curve highlighting 1.02 uM IC50
      const gx0 = splitX + 12;
      const gx1 = width - 14;
      const gy0 = 26;
      const gy1 = height - 28;
      const gw = gx1 - gx0;
      const gh = gy1 - gy0;
      if (gw > 70) {
        ctx.strokeStyle = pal.ruleStrong;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx0, gy0);
        ctx.lineTo(gx0, gy1);
        ctx.lineTo(gx1, gy1);
        ctx.stroke();

        // IC50 = 1.02 marker line
        const icX = gx0 + (1.02 / 5.0) * gw;
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = pal.wine;
        ctx.beginPath();
        ctx.moveTo(icX, gy0);
        ctx.lineTo(icX, gy1);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = pal.wine;
        ctx.font = `10px ${pal.fontMono}`;
        ctx.textAlign = 'left';
        ctx.fillText('IC₅₀ 1.02 µM', icX + 4, gy0 + 10);

        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const c = (i / 40) * 5.0;
          const yV = st.moxMode ? 1 - 1 / (1 + Math.pow(c / 1.2, 1.6)) : 1 / (1 + Math.pow(c / 1.02, 1.8));
          const x = gx0 + (i / 40) * gw;
          const y = gy1 - yV * gh;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = activeCol;
        ctx.lineWidth = 2;
        ctx.stroke();

        const dotY = gy1 - (st.moxMode ? 1 - ilFrac : ilFrac) * gh;
        const dotX = gx0 + (Math.min(5, val) / 5.0) * gw;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = activeCol;
        ctx.fill();
      }
    }
  });

  const sliderCfg =
    tab === 'pin1'
      ? { label: 'KPT-6566', min: 0, max: 2.4, step: 0.05, unit: `${dose.toFixed(2)} µM` }
      : tab === 'ferroptosis'
        ? { label: 'SelB-1 exposure', min: 0, max: 100, step: 1, unit: `${Math.round(dose)}%` }
        : { label: 'Analogue dose', min: 0, max: 5, step: 0.05, unit: `${dose.toFixed(2)} µM` };

  const switchTab = (next: AxisTab) => {
    setTab(next);
    setInteracted(true);
    setDose(next === 'pin1' ? 1.2 : next === 'ferroptosis' ? 82 : 1.5);
  };

  return (
    <div ref={wrapRef} className="pstage pstage-mechanism" data-axis={meta.axis}>
      <div className="pstage-bar">
        <div className="pstage-seg" role="tablist" aria-label="Cellular mechanism axis">
          {(Object.keys(AXIS_META) as AxisTab[]).map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              className="pstage-btn mono"
              aria-selected={tab === id}
              aria-pressed={tab === id}
              onClick={() => switchTab(id)}
            >
              {AXIS_META[id].tab}
            </button>
          ))}
        </div>

        {tab === 'nlrp3' && (
          <button
            type="button"
            className="pstage-toggle mono"
            aria-pressed={moxMode}
            onClick={() => {
              setMoxMode((v) => !v);
              setInteracted(true);
            }}
          >
            <span>{moxMode ? 'NRF2 / Mox analogue' : 'IL-1β / NO axis'}</span>
          </button>
        )}
      </div>

      <div className="pstage-canvas-box">
        <canvas
          ref={canvasRef}
          className="lab-canvas pstage-canvas-main"
          role="img"
          aria-label="Cellular pathway simulation"
        />
      </div>

      <label className="lab-slider-row mono">
        <span className="kicker">{sliderCfg.label}</span>
        <input
          type="range"
          className="lab-range"
          min={sliderCfg.min}
          max={sliderCfg.max}
          step={sliderCfg.step}
          value={Math.max(sliderCfg.min, Math.min(sliderCfg.max, dose))}
          onChange={(e) => {
            setInteracted(true);
            setDose(parseFloat(e.target.value));
          }}
        />
        <span className="lab-val num">{sliderCfg.unit}</span>
      </label>

      <div className="pstage-foot mono">
        <span>Illustrative mechanistic schematic</span>
        <button type="button" className="text-link" onClick={() => openInspector(meta.pdb)}>
          <span>Inspect in Mol*</span> <span className="num">{meta.pdb}</span> ↗
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   STAGE 04 (stage === 3): 45-Agent 3D Tumour Spheroid + Optical Laser Probe
   ============================================================================ */
function SpheroidStage({ progressRef }: { progressRef: RefObject<number> }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sphereCanvas = useRef<HTMLCanvasElement>(null);
  const profileCanvas = useRef<HTMLCanvasElement>(null);

  const [treatPct, setTreatPct] = useState<number>(88);
  const [interacted, setInteracted] = useState<boolean>(false);
  const probeRef = useRef<{ active: boolean; radiusUm: number }>({ active: false, radiusUm: 100 });
  const doseRef = useRef({ cur: 0.88, goal: 0.88 });
  doseRef.current.goal = treatPct / 100;

  // 45 autonomous chemotactic T-cell effector agents
  const agentsRef = useRef(
    Array.from({ length: 45 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 45 + (i % 3) * 0.21;
      const r = 0.72 + ((i * 19) % 10) * 0.04;
      return {
        ang: a,
        rNorm: r,
        vAng: ((i % 2 === 0 ? 1 : -1) * (0.28 + (i % 5) * 0.08)),
        vR: -0.14 - (i % 4) * 0.03,
        seed: i * 1.37,
      };
    }),
  );

  useEffect(() => {
    if (wrapRef.current) {
      queueMicrotask(() => {
        (window as unknown as { __tbtTranslate?: (n: HTMLElement) => void }).__tbtTranslate?.(wrapRef.current!);
      });
    }
  }, [treatPct]);

  useCanvasLoop(sphereCanvas, ({ ctx, width, height, t, dt, reduced, pal }) => {
    const dr = doseRef.current;
    const goal = interacted ? dr.goal : 0.15 + Math.min(1, Math.max(0, progressRef.current)) * 0.85;
    dr.cur += (goal - dr.cur) * (reduced ? 1 : 1 - Math.exp(-dt * 6));
    const dose = dr.cur;

    const cx = width * 0.44;
    const cy = height * 0.55;
    const outerR = Math.min(width * 0.33, height * 0.36);
    const quiesR = outerR * 0.66;
    const coreR = outerR * 0.32;

    // ~400 um scale caliper at top left
    ctx.fillStyle = pal.inkMuted;
    ctx.font = `10px ${pal.fontMono}`;
    ctx.textAlign = 'center';
    ctx.fillText('~400 µm', 54, 18);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(16, 26);
    ctx.lineTo(92, 26);
    ctx.moveTo(16, 22);
    ctx.lineTo(16, 30);
    ctx.moveTo(92, 22);
    ctx.lineTo(92, 30);
    ctx.stroke();

    // Concentric spheroid shells
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fillStyle = pal.stone;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, quiesR, 0, Math.PI * 2);
    ctx.fillStyle = pal.paper;
    ctx.fill();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = pal.ruleStrong;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
    ctx.fillStyle = pal.ochreWash;
    ctx.fill();
    ctx.strokeStyle = pal.ochre;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Update & render 45 chemotactic T-cell effector agents
    const minBarrierNorm = 0.88 - dose * 0.56; // Control bounces at rim (0.88), PIN1i breaches to ~0.32 core rim
    for (const ag of agentsRef.current) {
      if (!reduced) {
        ag.ang += ag.vAng * dt;
        ag.rNorm += ag.vR * dt * (0.6 + dose * 0.7);
        if (ag.rNorm < minBarrierNorm) {
          ag.rNorm = minBarrierNorm;
          ag.vR = Math.abs(ag.vR) * (0.7 + dose * 0.25);
        } else if (ag.rNorm > 1.12) {
          ag.rNorm = 1.12;
          ag.vR = -Math.abs(ag.vR);
        }
      } else {
        ag.rNorm = minBarrierNorm + (Math.sin(ag.seed) * 0.5 + 0.5) * 0.24;
      }

      const rPx = ag.rNorm * outerR;
      const ax = cx + Math.cos(ag.ang) * rPx;
      const ay = cy + Math.sin(ag.ang) * rPx;

      // Motion tail
      const tx = cx + Math.cos(ag.ang - ag.vAng * 0.14) * (rPx + 4);
      const ty = cy + Math.sin(ag.ang - ag.vAng * 0.14) * (rPx + 4);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(ax, ay);
      ctx.strokeStyle = withAlpha(pal.wine, 0.35);
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(ax, ay, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = pal.wine;
      ctx.fill();
      ctx.strokeStyle = pal.vellum;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    // Cursor-reactive optical laser section probe
    if (probeRef.current.active) {
      const rx = (probeRef.current.radiusUm / 200) * outerR;
      const probeTopY = Math.max(14, cy - outerR - 18);
      ctx.save();
      ctx.strokeStyle = withAlpha(pal.wine, 0.78);
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + rx, cy - outerR - 4);
      ctx.lineTo(cx + rx, cy + outerR + 6);
      ctx.stroke();
      ctx.restore();

      const probeTxt = `r = ${Math.round(probeRef.current.radiusUm)} µm`;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'center';
      const tw = ctx.measureText(probeTxt).width + 8;
      ctx.fillStyle = withAlpha(pal.paper, 0.92);
      ctx.fillRect(cx + rx - tw * 0.5, probeTopY - 10, tw, 13);
      ctx.fillStyle = pal.wine;
      ctx.fillText(probeTxt, cx + rx, probeTopY);
    }

    // Numbered callout ticks on right side
    const labelX = Math.min(width - 26, cx + outerR + 48);
    const callouts: [number, number, string, string][] = [
      [cx + outerR * 0.86, cy - outerR * 0.5, pal.wine, '01'],
      [cx + outerR * 0.78, cy - outerR * 0.2, pal.ink, '02'],
      [cx + quiesR * 0.78, cy + outerR * 0.08, pal.inkMuted, '03'],
      [cx + coreR * 0.68, cy + outerR * 0.34, pal.ochre, '04'],
    ];
    for (const [tx, ty, col, num] of callouts) {
      ctx.strokeStyle = pal.ruleStrong;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(labelX - 6, ty);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(tx, ty, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'left';
      ctx.fillText(num, labelX, ty + 3);
    }
    void t;
  });

  // Live synced radial profile canvas (0 um -> 200 um)
  useCanvasLoop(profileCanvas, ({ ctx, width, height, pal }) => {
    const padL = 20;
    const padR = 16;
    const padT = 10;
    const padB = 20;
    const w = width - padL - padR;
    const h = height - padT - padB;
    const dose = doseRef.current.cur;

    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + h);
    ctx.lineTo(padL + w, padT + h);
    ctx.stroke();

    // O2 gradient (dashed ochre)
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const o2 = Math.exp(-u * u * 1.9);
      const x = padL + u * w;
      const y = padT + h - o2 * (h * 0.86);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = pal.ochre;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Live therapeutic immune infiltration curve (wine)
    const decay = 3.8 - dose * 2.85; // High decay when untreated (rim-limited); low decay with PIN1i + anti-PD-1
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const val = Math.exp(-u * decay);
      const x = padL + u * w;
      const y = padT + h - val * (h * 0.9);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = pal.wine;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    if (probeRef.current.active) {
      const u = Math.max(0, Math.min(1, probeRef.current.radiusUm / 200));
      const x = padL + u * w;
      ctx.save();
      ctx.strokeStyle = pal.wine;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + h);
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = pal.inkMuted;
    ctx.font = `10px ${pal.fontMono}`;
    ctx.textAlign = 'left';
    ctx.fillText('0 µm', padL, height - 4);
    ctx.textAlign = 'right';
    ctx.fillText('200 µm', padL + w, height - 4);
  });

  const handleProbeMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.width * 0.44;
    const outerR = Math.min(rect.width * 0.33, rect.height * 0.36);
    const dx = e.clientX - rect.left - cx;
    const radiusUm = Math.max(0, Math.min(200, (Math.abs(dx) / Math.max(1, outerR)) * 200));
    probeRef.current = { active: true, radiusUm };
  };

  return (
    <div ref={wrapRef} className="pstage pstage-spheroid" data-axis="wine">
      <div className="pstage-bar">
        <span className="kicker">3D spheroid geometry · ~400 µm</span>
        <div className="pstage-seg" role="group" aria-label="Spheroid treatment condition">
          <button
            type="button"
            className="pstage-btn mono"
            aria-pressed={treatPct < 35}
            onClick={() => {
              setInteracted(true);
              setTreatPct(10);
            }}
          >
            Untreated control
          </button>
          <button
            type="button"
            className="pstage-btn mono"
            aria-pressed={treatPct >= 35}
            onClick={() => {
              setInteracted(true);
              setTreatPct(95);
            }}
          >
            PIN1i + anti-PD-1
          </button>
        </div>
      </div>

      <div className="spheroid-layout">
        <div className="spheroid-cross">
          <canvas
            ref={sphereCanvas}
            className="lab-canvas pstage-canvas-main"
            style={{ touchAction: 'pan-y', cursor: 'crosshair' }}
            role="img"
            aria-label="3D tumour spheroid cross-section"
            onPointerMove={handleProbeMove}
            onPointerLeave={() => {
              probeRef.current.active = false;
            }}
          />

          <ul className="spheroid-zones mono" role="list">
            <li>
              <span className="num">01</span>
              <i className="swatch" style={{ background: 'var(--wine)' }} />
              <span>Immune rim</span>
            </li>
            <li>
              <span className="num">02</span>
              <i className="swatch" style={{ background: 'var(--stone)', border: '1px solid var(--ink)' }} />
              <span>Proliferating outer layer</span>
            </li>
            <li>
              <span className="num">03</span>
              <i className="swatch" style={{ background: 'var(--paper)', border: '1px solid var(--rule-strong)' }} />
              <span>Quiescent inner layer</span>
            </li>
            <li>
              <span className="num">04</span>
              <i className="swatch" style={{ background: 'var(--ochre)' }} />
              <span>Hypoxic core</span>
            </li>
          </ul>
        </div>

        <label className="lab-slider-row mono">
          <span className="kicker">Infiltration</span>
          <input
            type="range"
            className="lab-range"
            min="0"
            max="100"
            step="1"
            value={treatPct}
            onChange={(e) => {
              setInteracted(true);
              setTreatPct(Number(e.target.value));
            }}
          />
          <span className="lab-val num">{treatPct}%</span>
        </label>

        <div className="spheroid-profile">
          <div className="spheroid-profile-head mono">
            <span>Radial profile</span>
            <span>0 µm → 200 µm</span>
          </div>
          <canvas ref={profileCanvas} className="lab-canvas pstage-canvas-profile" aria-label="Radial penetration profile" />
          <div className="pstage-legend mono">
            <span>
              <i className="swatch" style={{ background: 'var(--wine)' }} />
              <span>{treatPct >= 35 ? 'Deep shell infiltration' : 'Rim-restricted contact'}</span>
            </span>
            <span>
              <i className="swatch" style={{ background: 'var(--ochre)' }} />
              <span>O₂ gradient</span>
            </span>
          </div>
        </div>
      </div>

      <div className="pstage-foot mono">
        <span>Move cursor across spheroid to probe depth · Live 45-agent simulation</span>
        <button type="button" className="text-link" onClick={() => openInspector('1PIN')}>
          <span>Inspect in Mol*</span> <span className="num">1PIN</span> ↗
        </button>
      </div>
    </div>
  );
}

export default function PlatformStages({ stage, reduced, progressRef }: Props) {
  void reduced;
  if (stage === 1) return <DockingStage progressRef={progressRef} />;
  if (stage === 2) return <MechanismStage progressRef={progressRef} />;
  return <SpheroidStage progressRef={progressRef} />;
}
