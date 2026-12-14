import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { structures, representationModes, type RepresentationMode } from '../data/structures';
import { INSPECT_EVENT, announce, type InspectDetail } from '../lib/events';
import type { PluginContext } from 'molstar/lib/mol-plugin/context';

type Status = 'idle' | 'loading' | 'ready' | 'error';

/* Everything Mol* is imported on demand, so none of it ships with the first page load. */
async function loadMolstar() {
  const [ctx, spec, preset, script, selection, queries, color] = await Promise.all([
    import('molstar/lib/mol-plugin/context'),
    import('molstar/lib/mol-plugin/spec'),
    import('molstar/lib/mol-plugin-state/builder/structure/representation-preset'),
    import('molstar/lib/mol-script/script'),
    import('molstar/lib/mol-model/structure/query/selection'),
    import('molstar/lib/mol-plugin-state/helpers/structure-selection-query'),
    import('molstar/lib/mol-util/color'),
  ]);
  return {
    PluginContext: ctx.PluginContext,
    DefaultPluginSpec: spec.DefaultPluginSpec,
    Presets: preset.PresetStructureRepresentations,
    Script: script.Script,
    StructureSelection: selection.StructureSelection,
    Queries: queries.StructureSelectionQueries,
    Color: color.Color,
  };
}
type Molstar = Awaited<ReturnType<typeof loadMolstar>>;

// First chain slate (the porcelain KEAP1 of the hero), second chain copper (NRF2),
// so a structure keeps its colours between the hero and the inspector.
const PALETTE = [0x6b7a90, 0xec6a37, 0x1d6b66, 0x8f5e10, 0x6e264d];

export default function MolstarDrawer() {
  const [open, setOpen] = useState(false);
  const [id, setId] = useState(structures[0].id);
  const [mode, setMode] = useState<RepresentationMode>('cartoon');
  const [slice, setSlice] = useState(0);
  const [status, setStatus] = useState<Status>('idle');

  const panel = useRef<HTMLDivElement>(null);
  const viewerHost = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const plugin = useRef<PluginContext | null>(null);
  const mol = useRef<Molstar | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const loadToken = useRef(0);

  const entry = structures.find((s) => s.id === id) ?? structures[0];

  /* Open from anywhere on the page */
  useEffect(() => {
    const onInspect = (e: Event) => {
      const detail = (e as CustomEvent<InspectDetail>).detail;
      returnFocus.current = document.activeElement as HTMLElement | null;
      if (detail?.id && structures.some((s) => s.id === detail.id)) setId(detail.id);
      setOpen(true);
    };
    window.addEventListener(INSPECT_EVENT, onInspect);
    return () => window.removeEventListener(INSPECT_EVENT, onInspect);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  /* Escape closes, Tab stays inside, focus returns to the opener */
  useEffect(() => {
    if (!open) return;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    const t = window.setTimeout(() => panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab' && panel.current) {
        const items = Array.from(
          panel.current.querySelectorAll<HTMLElement>('button, a[href], input, [tabindex]:not([tabindex="-1"])'),
        ).filter((el) => !el.hasAttribute('disabled'));
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      root.style.overflow = prevOverflow;
      lenis?.start();
      returnFocus.current?.focus?.({ preventScroll: true });
    };
  }, [open, close]);

  /* Start Mol* when the drawer opens, dispose it when it closes */
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      setStatus('loading');
      try {
        const m = mol.current ?? (mol.current = await loadMolstar());
        if (cancelled || !canvasRef.current || !viewerHost.current) return;
        const p = new m.PluginContext(m.DefaultPluginSpec());
        await p.init();
        const ok = await p.initViewerAsync(canvasRef.current, viewerHost.current);
        if (!ok || cancelled) {
          p.dispose();
          if (!cancelled) setStatus('error');
          return;
        }
        p.canvas3d?.setProps({
          renderer: {
            ...p.canvas3d.props.renderer,
            backgroundColor: m.Color(0xf5f3ee),
            ambientIntensity: .34,
            light: [
              { inclination: 145, azimuth: 320, color: m.Color(0xfaf9f6), intensity: .72 },
              { inclination: 65, azimuth: 120, color: m.Color(0xf5f3ee), intensity: .48 },
            ],
          },
          transparentBackground: false,
        });
        plugin.current = p;
        await loadStructure(id, mode, slice);
      } catch (err) {
        console.error(err);
        if (!cancelled) setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
      plugin.current?.dispose();
      plugin.current = null;
      setStatus('idle');
    };
    // Only the open state starts and stops the viewer; structure and mode changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const applyClipping = useCallback((value: number) => {
    const p = plugin.current;
    if (!p?.canvas3d) return;
    // 100 shows everything; lower values cut away the near side of the molecule.
    const radius = Math.max(1, 100 - value * 0.9);
    p.canvas3d.setProps({ cameraClipping: { ...p.canvas3d.props.cameraClipping, radius, far: true } });
  }, []);

  const applyMode = useCallback(async (next: RepresentationMode) => {
    const p = plugin.current;
    const m = mol.current;
    if (!p || !m) return;
    const current = p.managers.structure.hierarchy.current.structures;
    if (!current.length) return;
    const provider = next === 'surface' ? m.Presets['molecular-surface'] : m.Presets['polymer-and-ligand'];
    await p.managers.structure.component.applyPreset(current, provider);

    // Match the chain colours to the hero and platform views.
    const components = p.managers.structure.hierarchy.current.structures.flatMap((s) => s.components);
    await p.managers.structure.component.updateRepresentationsTheme(components, (_c, r) => {
      const type = r.cell.transform.params?.type?.name;
      if (type === 'ball-and-stick') return { color: 'uniform', colorParams: { value: m.Color(0x9a4a2e) } };
      return {
        color: 'chain-id',
        colorParams: {
          asymId: 'auth',
          palette: { name: 'colors', params: { list: { kind: 'set', colors: PALETTE.map((c) => m.Color(c)) } } },
        },
      } as never;
    });

    if (next === 'pocket') {
      const structure = current[0].cell.obj?.data;
      if (!structure) return;
      const entryNow = structures.find((s) => s.id === current[0].cell.obj?.data.model.entryId?.toUpperCase());
      const chain = entryNow?.pocketChain;
      const sel = chain
        ? m.Script.getStructureSelection(
            (Q) =>
              Q.struct.generator.atomGroups({
                'chain-test': Q.core.rel.eq([Q.struct.atomProperty.macromolecular.auth_asym_id(), chain]),
              }),
            structure,
          )
        : m.Script.getStructureSelection(m.Queries.ligand.expression, structure);
      if (!m.StructureSelection.isEmpty(sel)) {
        p.managers.camera.focusLoci(m.StructureSelection.toLociWithSourceUnits(sel), { extraRadius: 3, durationMs: 600 });
      } else {
        p.managers.camera.reset();
      }
    } else {
      p.managers.camera.reset(undefined, 400);
    }
  }, []);

  const loadStructure = useCallback(
    async (pdbId: string, nextMode: RepresentationMode, sliceValue: number) => {
      const p = plugin.current;
      if (!p) return;
      const token = ++loadToken.current;
      setStatus('loading');
      try {
        await p.clear();
        const data = await p.builders.data.download(
          { url: `https://files.rcsb.org/download/${pdbId}.cif`, isBinary: false, label: pdbId },
          { state: { isGhost: true } },
        );
        const trajectory = await p.builders.structure.parseTrajectory(data, 'mmcif');
        await p.builders.structure.hierarchy.applyPreset(trajectory, 'default');
        if (token !== loadToken.current) return;
        await applyMode(nextMode);
        applyClipping(sliceValue);
        setStatus('ready');
        announce(`${pdbId} loaded in the 3D inspector`);
      } catch (err) {
        console.error(err);
        if (token === loadToken.current) setStatus('error');
      }
    },
    [applyMode, applyClipping],
  );

  /* Structure changes reload; mode and slice changes restyle */
  const firstLoad = useRef(true);
  useEffect(() => {
    if (!open || !plugin.current) return;
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    void loadStructure(id, mode, slice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  useEffect(() => {
    if (!open) firstLoad.current = true;
  }, [open]);

  useEffect(() => {
    if (status === 'ready') void applyMode(mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    applyClipping(slice);
  }, [slice, applyClipping]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="inspector"
          className="drawer-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <button type="button" className="drawer-scrim" aria-label="Close the 3D inspector" tabIndex={-1} onClick={close} />
          <motion.div
            ref={panel}
            className="drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="inspector-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
            data-lenis-prevent
          >
            <header className="drawer-head">
              <div>
                <p className="kicker">Structure inspector · Mol*</p>
                <h2 id="inspector-title" className="drawer-title">
                  <span className="mono">{entry.id}</span> {entry.title}
                </h2>
              </div>
              <button type="button" className="btn btn-sm" onClick={close} data-autofocus>
                Close
              </button>
            </header>

            <div className="seg drawer-seg" role="tablist" aria-label="Structure" onKeyDown={(e) => {
              const count = structures.length;
              const i = structures.findIndex(s => s.id === id);
              const targets: Record<string, number> = {
                Home: 0, End: count - 1, ArrowRight: (i + 1) % count, ArrowLeft: (i + count - 1) % count,
              };
              const next = targets[e.key];
              if (next === undefined) return;
              e.preventDefault();
              setId(structures[next].id);
              e.currentTarget.querySelectorAll('button')[next].focus();
            }}>
              {structures.map((s) => (
                <button key={s.id} type="button" role="tab" tabIndex={s.id === id ? 0 : -1} aria-selected={s.id === id} className="mono" onClick={() => setId(s.id)}>
                  {s.id}
                </button>
              ))}
            </div>

            <div ref={viewerHost} className="drawer-viewer" data-status={status}>
              <canvas ref={canvasRef} aria-label={`3D view of PDB ${entry.id}. Drag to rotate, scroll to zoom.`} />
              {status === 'loading' && <p className="drawer-msg kicker">Loading {entry.id} from RCSB PDB</p>}
              {status === 'error' && (
                <p className="drawer-msg kicker">
                  The structure could not be loaded here. It is available on{' '}
                  <a className="text-link" href={`https://www.rcsb.org/structure/${entry.id}`} target="_blank" rel="noopener">
                    RCSB PDB
                  </a>
                  .
                </p>
              )}
            </div>

            <div className="drawer-controls">
              <div className="seg" role="group" aria-label="Representation">
                {representationModes.map((r) => (
                  <button key={r.id} type="button" aria-pressed={mode === r.id} onClick={() => setMode(r.id)}>
                    {r.label}
                  </button>
                ))}
              </div>
              <label className="slice">
                <span className="kicker">Z-slice</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={slice}
                  onChange={(e) => setSlice(Number(e.target.value))}
                  aria-valuetext={slice === 0 ? 'No clipping' : `${slice} percent clipped`}
                />
                <span className="mono num slice-val">{String(slice).padStart(3, ' ')}%</span>
              </label>
            </div>

            <dl className="drawer-meta">
              <div>
                <dt className="kicker">Organism</dt>
                <dd>
                  <i>{entry.organism}</i>
                </dd>
              </div>
              <div>
                <dt className="kicker">Method</dt>
                <dd>{entry.method}</dd>
              </div>
              <div>
                <dt className="kicker">Resolution</dt>
                <dd className="num">{entry.resolution}</dd>
              </div>
              <div>
                <dt className="kicker">Primary citation</dt>
                <dd>{entry.citation}</dd>
              </div>
              <div className="wide">
                <dt className="kicker">In our work</dt>
                <dd>{entry.why}</dd>
              </div>
            </dl>

            <a className="btn" href={`https://www.rcsb.org/structure/${entry.id}`} target="_blank" rel="noopener">
              Open {entry.id} on RCSB PDB ↗
            </a>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
