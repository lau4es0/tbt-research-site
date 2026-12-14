import { useEffect, useRef, useState } from 'react';
import { readyForTranslation, SCALE_SELECT_EVENT, selectScale } from '../lib/events';
import { useCanvasLoop, withAlpha } from '../lib/canvasTheme';

type SpecimenSpan = {
  id: string;
  index: string;
  short: string;
  scale: string;
  centerUm: number;
  axis: 'wine' | 'cobalt' | 'ochre' | 'verdigris' | 'copper';
};

const SPANS: SpecimenSpan[] = [
  { id: 'tcell', index: '03', short: 'T cells', scale: '~10 µm', centerUm: 12, axis: 'wine' },
  { id: 'microglia', index: '04', short: 'Microglia', scale: '~20–50 µm', centerUm: 35, axis: 'ochre' },
  { id: 'endothelium', index: '05', short: 'Endothelial cells', scale: '~30–60 µm', centerUm: 45, axis: 'verdigris' },
  { id: 'tnbc', index: '01', short: 'TNBC 3D', scale: '~300–500 µm', centerUm: 400, axis: 'wine' },
  { id: 'crpc', index: '02', short: 'CRPC 3D', scale: '~300–500 µm', centerUm: 420, axis: 'cobalt' },
  { id: 'xenograft', index: '06', short: 'Xenograft models', scale: '~5–15 mm', centerUm: 9500, axis: 'copper' },
];

const LOG_MIN = Math.log10(10); // 1.0 (10 um)
const LOG_MAX = Math.log10(20000); // 4.301 (20 mm)

function logToUm(l: number) {
  return Math.pow(10, l);
}

function umToLog(um: number) {
  return Math.max(LOG_MIN, Math.min(LOG_MAX, Math.log10(Math.max(10, um))));
}

function formatScale(um: number): string {
  if (um >= 1000) return `${(um / 1000).toFixed(um >= 5000 ? 1 : 2)} mm`;
  return `${Math.round(um)} µm`;
}

export default function ScaleLens() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [activeId, setActiveId] = useState<string>('tnbc');
  const [logVal, setLogVal] = useState<number>(() => umToLog(400));
  const [hydrated, setHydrated] = useState(false);

  const zoomRef = useRef({ curLog: umToLog(400), targetLog: umToLog(400) });
  zoomRef.current.targetLog = logVal;

  const activeSpec = SPANS.find((s) => s.id === activeId) ?? SPANS[3];

  useEffect(() => {
    setHydrated(true);
    const onExternalSelect = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string; source: 'lens' | 'ledger' }>).detail;
      if (!detail || detail.source === 'lens') return;
      const hit = SPANS.find((s) => s.id === detail.id);
      if (!hit) return;
      setActiveId(hit.id);
      setLogVal(umToLog(hit.centerUm));
    };
    window.addEventListener(SCALE_SELECT_EVENT, onExternalSelect);
    return () => window.removeEventListener(SCALE_SELECT_EVENT, onExternalSelect);
  }, []);

  useEffect(() => {
    if (wrapRef.current) {
      queueMicrotask(() => {
        (window as unknown as { __tbtTranslate?: (n: HTMLElement) => void }).__tbtTranslate?.(wrapRef.current!);
      });
    }
  }, [activeId]);

  const chooseSpecimen = (spec: SpecimenSpan, scrollRow = false) => {
    setActiveId(spec.id);
    setLogVal(umToLog(spec.centerUm));
    selectScale(spec.id, 'lens');
    if (scrollRow) {
      const row = document.querySelector<HTMLElement>(`.specimen-row[data-specimen-id="${spec.id}"]`);
      if (row) {
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        row.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      }
    }
  };

  useCanvasLoop(canvasRef, ({ ctx, width, height, t, dt, reduced, pal }) => {
    const z = zoomRef.current;
    const k = reduced ? 1 : 1 - Math.exp(-dt * 7.5);
    z.curLog += (z.targetLog - z.curLog) * k;
    const fovUm = logToUm(z.curLog) * 2.2; // visible diameter across circular optical field

    const axisMap: Record<SpecimenSpan['axis'], string> = {
      wine: pal.wine,
      cobalt: pal.cobalt,
      ochre: pal.ochre,
      verdigris: pal.verdigris,
      copper: pal.copper,
    };

    const wide = width >= 620;
    const lensR = wide ? Math.min(height * 0.42, width * 0.16) : Math.min(height * 0.36, width * 0.25);
    const lensCx = wide ? Math.max(lensR + 24, width * 0.19) : width * 0.5;
    const lensCy = wide ? height * 0.48 : lensR + 18;

    // Clipped optical microscope lens reticle
    ctx.save();
    ctx.beginPath();
    ctx.arc(lensCx, lensCy, lensR, 0, Math.PI * 2);
    ctx.clip();

    // Fine reticle crosshair
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lensCx - lensR, lensCy);
    ctx.lineTo(lensCx + lensR, lensCy);
    ctx.moveTo(lensCx, lensCy - lensR);
    ctx.lineTo(lensCx, lensCy + lensR);
    ctx.stroke();

    // True relative geometric sizes (drawn largest -> smallest)
    const umToPx = (um: number) => (um / fovUm) * (lensR * 2);

    // 1. Xenograft (~10 mm = 10,000 um)
    const graftR = umToPx(10000) * 0.5;
    if (graftR > 2 && graftR < lensR * 4.5) {
      ctx.beginPath();
      ctx.arc(lensCx, lensCy, graftR, 0, Math.PI * 2);
      ctx.strokeStyle = withAlpha(pal.copper, activeId === 'xenograft' ? 0.92 : 0.35);
      ctx.lineWidth = activeId === 'xenograft' ? 2 : 1;
      ctx.stroke();
    }

    // 2. 3D Spheroids (~400 um TNBC/CRPC)
    const sphR = umToPx(400) * 0.5;
    if (sphR > 2 && sphR < lensR * 4.2) {
      const sphCol = activeId === 'crpc' ? pal.cobalt : pal.wine;
      const isSph = activeId === 'tnbc' || activeId === 'crpc';
      ctx.beginPath();
      ctx.arc(lensCx, lensCy, sphR, 0, Math.PI * 2);
      ctx.fillStyle = withAlpha(sphCol, isSph ? 0.08 : 0.03);
      ctx.fill();
      ctx.strokeStyle = withAlpha(sphCol, isSph ? 0.95 : 0.4);
      ctx.lineWidth = isSph ? 1.8 : 1;
      ctx.stroke();

      if (sphR > 14) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(lensCx, lensCy, sphR * 0.36, 0, Math.PI * 2);
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = withAlpha(pal.ochre, isSph ? 0.85 : 0.35);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Endothelial (~45 um) & Microglia (~35 um) & T cells (~12 um)
    const endoR = umToPx(45) * 0.5;
    if (endoR > 1.8 && endoR < lensR * 3.5) {
      ctx.save();
      ctx.translate(lensCx + (wide ? 6 : 0), lensCy);
      ctx.scale(1.35, 0.72);
      ctx.beginPath();
      ctx.arc(0, 0, endoR, 0, Math.PI * 2);
      ctx.strokeStyle = withAlpha(pal.verdigris, activeId === 'endothelium' ? 0.95 : 0.42);
      ctx.lineWidth = activeId === 'endothelium' ? 1.8 : 1;
      ctx.stroke();
      ctx.restore();
    }

    const microR = umToPx(35) * 0.5;
    if (microR > 1.8 && microR < lensR * 3.5) {
      const arms = 5;
      ctx.beginPath();
      for (let i = 0; i < arms; i++) {
        const a = (Math.PI * 2 * i) / arms + (reduced ? 0 : t * 0.12);
        ctx.moveTo(lensCx, lensCy);
        ctx.lineTo(lensCx + Math.cos(a) * microR, lensCy + Math.sin(a) * microR);
      }
      ctx.strokeStyle = withAlpha(pal.ochre, activeId === 'microglia' ? 0.92 : 0.42);
      ctx.lineWidth = activeId === 'microglia' ? 1.6 : 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(lensCx, lensCy, Math.max(2, microR * 0.32), 0, Math.PI * 2);
      ctx.fillStyle = withAlpha(pal.ochre, activeId === 'microglia' ? 0.85 : 0.35);
      ctx.fill();
    }

    const tcellR = umToPx(12) * 0.5;
    if (tcellR > 1.5 && tcellR < lensR * 3) {
      ctx.beginPath();
      ctx.arc(lensCx - (tcellR > 12 ? tcellR * 0.45 : 0), lensCy, tcellR, 0, Math.PI * 2);
      ctx.fillStyle = withAlpha(pal.wine, activeId === 'tcell' ? 0.16 : 0.06);
      ctx.fill();
      ctx.strokeStyle = withAlpha(pal.wine, activeId === 'tcell' ? 0.95 : 0.5);
      ctx.lineWidth = activeId === 'tcell' ? 2 : 1.1;
      ctx.stroke();
    }
    ctx.restore();

    // Crisp outer aperture ring + live dynamic caliper width
    ctx.beginPath();
    ctx.arc(lensCx, lensCy, lensR, 0, Math.PI * 2);
    ctx.strokeStyle = axisMap[activeSpec.axis];
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Scale readout label beneath lens
    ctx.fillStyle = pal.inkMuted;
    ctx.font = `10px ${pal.fontMono}`;
    ctx.textAlign = 'center';
    ctx.fillText(`FOV Ø ${formatScale(fovUm)}`, lensCx, lensCy + lensR + 16);

    // Right side on desktop: Live continuous logarithmic vernier track + glowing focal needle
    if (wide) {
      const rx0 = Math.round(width * 0.41);
      const rx1 = width - 16;
      const rw = rx1 - rx0;
      const axisY = height - 26;

      // Decade vertical hairlines + ticks
      for (const um of [10, 100, 1000, 10000]) {
        const u = (umToLog(um) - LOG_MIN) / (LOG_MAX - LOG_MIN);
        const tx = rx0 + u * rw;
        ctx.strokeStyle = pal.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tx, 14);
        ctx.lineTo(tx, axisY);
        ctx.stroke();

        ctx.fillStyle = pal.inkMuted;
        ctx.font = `10px ${pal.fontMono}`;
        ctx.textAlign = um === 10 ? 'left' : 'center';
        ctx.fillText(um >= 1000 ? `${um / 1000} mm` : `${um} µm`, tx, axisY + 15);
      }

      // Solid baseline
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rx0, axisY);
      ctx.lineTo(rx1, axisY);
      ctx.stroke();

      // Specimen spans along the vernier ruler
      SPANS.forEach((s, i) => {
        const laneY = 28 + (i % 3) * 44;
        const u = (umToLog(s.centerUm) - LOG_MIN) / (LOG_MAX - LOG_MIN);
        const sx = rx0 + u * rw;
        const isAct = s.id === activeId;
        const col = axisMap[s.axis];

        ctx.strokeStyle = isAct ? col : withAlpha(col, 0.48);
        ctx.lineWidth = isAct ? 3 : 2;
        ctx.beginPath();
        ctx.moveTo(sx - 12, laneY);
        ctx.lineTo(sx + 12, laneY);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(sx, laneY, isAct ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = isAct ? col : pal.paper;
        ctx.fill();
        if (!isAct) {
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        ctx.fillStyle = isAct ? pal.ink : pal.inkMuted;
        ctx.font = `${isAct ? '500 ' : ''}11px ${pal.fontMono}`;
        ctx.textAlign = u > 0.78 ? 'right' : 'left';
        const labelX = u > 0.78 ? sx - 16 : sx + 16;
        ctx.fillText(`${s.short} ${s.scale}`, labelX, laneY + 4);
      });

      // Live vertical optical focus needle synced to z.curLog
      const needleU = (z.curLog - LOG_MIN) / (LOG_MAX - LOG_MIN);
      const nx = rx0 + needleU * rw;
      ctx.save();
      ctx.strokeStyle = axisMap[activeSpec.axis];
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(nx, 10);
      ctx.lineTo(nx, axisY + 4);
      ctx.stroke();
      ctx.restore();
    }
  });

  return (
    <div
      ref={(el) => {
        wrapRef.current = el;
        readyForTranslation(el);
      }}
      data-wait-tr={hydrated ? undefined : ''}
      className="scale-lens-wrap"
      data-axis={activeSpec.axis}
    >
      <div className="scale-lens-head">
        <div className="scale-lens-meta">
          <span className="kicker">Biological scale explorer</span>
          <span className="mono scale-lens-readout">
            <span className="num">{activeSpec.index}</span> · <strong>{activeSpec.short}</strong> ·{' '}
            <span className="num">{activeSpec.scale}</span>
          </span>
        </div>

        <label className="lab-slider-row scale-lens-slider mono">
          <span className="kicker">Magnification</span>
          <input
            type="range"
            className="lab-range"
            aria-label="Optical lens logarithmic scale"
            min={LOG_MIN.toFixed(3)}
            max={LOG_MAX.toFixed(3)}
            step="0.01"
            value={logVal.toFixed(3)}
            onChange={(e) => {
              const lv = parseFloat(e.target.value);
              setLogVal(lv);
              // Auto-highlight nearest specimen as you sweep
              let nearest = SPANS[0];
              let bestDist = Infinity;
              for (const s of SPANS) {
                const d = Math.abs(umToLog(s.centerUm) - lv);
                if (d < bestDist) {
                  bestDist = d;
                  nearest = s;
                }
              }
              if (nearest.id !== activeId) {
                setActiveId(nearest.id);
                selectScale(nearest.id, 'lens');
              }
            }}
          />
          <span className="lab-val num">{formatScale(logToUm(logVal))}</span>
        </label>
      </div>

      <canvas
        ref={canvasRef}
        className="lab-canvas scale-lens-canvas"
        style={{ touchAction: 'pan-y', cursor: 'pointer' }}
        role="img"
        aria-label="Continuous logarithmic optical scale view from 10 µm to 15 mm"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
          if (rect.width >= 620 && relX > 0.4) {
            const rw = rect.width - 16 - rect.width * 0.41;
            const u = Math.max(0, Math.min(1, (e.clientX - rect.left - rect.width * 0.41) / Math.max(1, rw)));
            const targetLog = LOG_MIN + u * (LOG_MAX - LOG_MIN);
            let nearest = SPANS[0];
            let bestDist = Infinity;
            for (const s of SPANS) {
              const d = Math.abs(umToLog(s.centerUm) - targetLog);
              if (d < bestDist) {
                bestDist = d;
                nearest = s;
              }
            }
            chooseSpecimen(nearest, false);
          }
        }}
      />

      <div className="scale-lens-pills lab-tabs" role="tablist" aria-label="Jump to biological scale">
        {SPANS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            className="lab-tab scale-jump-btn"
            data-scale-id={s.id}
            data-axis={s.axis}
            aria-selected={activeId === s.id}
            aria-pressed={activeId === s.id}
            onClick={() => chooseSpecimen(s, true)}
          >
            <span>{s.short}</span> <span className="num">{s.scale}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
