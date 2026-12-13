import { useState } from 'react';
import { openInspector } from '../lib/events';

type Props = {
  stage: number;
  reduced: boolean;
};

/* ============================================================================
   STAGE 02 (stage === 1): Rational Lead Design & In Silico Screening (4UND)
   ============================================================================ */
type PoseId = 'clash' | 'partial' | 'best';

const POSES: Record<
  PoseId,
  {
    label: string;
    tx: number;
    ty: number;
    rot: number;
    contacts: number;
    clash: boolean;
    note: string;
  }
> = {
  clash: {
    label: 'Pose A · Steric clash',
    tx: -42,
    ty: -12,
    rot: -26,
    contacts: 0,
    clash: true,
    note: 'Side-chain collision near the pocket wall',
  },
  partial: {
    label: 'Pose B · Partial fit',
    tx: -14,
    ty: 8,
    rot: -10,
    contacts: 1,
    clash: false,
    note: 'Single polar contact · shallow occupancy',
  },
  best: {
    label: 'Best pose · Docked',
    tx: 8,
    ty: 4,
    rot: 4,
    contacts: 3,
    clash: false,
    note: 'Three H-bond contacts · stable pocket fit',
  },
};

function DockingStage({ reduced }: { reduced: boolean }) {
  const [pose, setPose] = useState<PoseId>('best');
  const p = POSES[pose];

  return (
    <div className="pstage pstage-docking" data-axis="cobalt" data-reduced={reduced ? 'true' : undefined}>
      <div className="pstage-bar">
        <span className="kicker">In silico screening · PDB 4UND cavity</span>
        <div className="pstage-seg" role="group" aria-label="Docking pose selector">
          {(Object.keys(POSES) as PoseId[]).map((id) => (
            <button
              key={id}
              type="button"
              className="pstage-btn mono"
              aria-pressed={pose === id}
              onClick={() => setPose(id)}
            >
              {POSES[id].label}
            </button>
          ))}
        </div>
      </div>

      <div className="pstage-panel">
        <svg className="pstage-svg" viewBox="0 0 560 205" role="img" aria-label="Binding pocket cross-section">
          {/* Baseline architectural grid */}
          <line x1="24" y1="186" x2="536" y2="186" stroke="var(--rule)" strokeWidth="1" />
          <line x1="24" y1="22" x2="24" y2="186" stroke="var(--rule)" strokeWidth="1" />

          {/* Pocket outer protein contour & wash */}
          <path
            d="M 88 26 L 194 26 L 194 74 C 194 128, 224 158, 280 158 C 336 158, 366 128, 366 74 L 366 26 L 472 26 L 472 186 L 88 186 Z"
            fill="var(--cobalt-wash)"
            stroke="var(--cobalt)"
            strokeWidth="1.5"
          />
          {/* Inner cavity shadow contour */}
          <path
            d="M 206 34 C 206 118, 232 146, 280 146 C 328 146, 354 118, 354 34"
            fill="none"
            stroke="var(--cobalt)"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.55"
          />

          {/* Pocket anchor residues */}
          <circle cx="212" cy="96" r="4.5" fill="var(--vellum)" stroke="var(--cobalt)" strokeWidth="1.5" />
          <circle cx="280" cy="146" r="4.5" fill="var(--vellum)" stroke="var(--cobalt)" strokeWidth="1.5" />
          <circle cx="348" cy="96" r="4.5" fill="var(--vellum)" stroke="var(--cobalt)" strokeWidth="1.5" />

          {/* H-bond contact dashes when pose >= partial */}
          <g className="dock-contacts" style={{ opacity: p.contacts >= 1 ? 1 : 0 }}>
            <line
              x1="280"
              y1="146"
              x2={280 + p.tx}
              y2={106 + p.ty}
              stroke="var(--copper)"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
          </g>
          <g className="dock-contacts" style={{ opacity: p.contacts >= 3 ? 1 : 0 }}>
            <line
              x1="212"
              y1="96"
              x2={244 + p.tx}
              y2={84 + p.ty}
              stroke="var(--copper)"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            <line
              x1="348"
              y1="96"
              x2={316 + p.tx}
              y2={84 + p.ty}
              stroke="var(--copper)"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
          </g>

          {/* Steric clash marks when pose === 'clash' */}
          <g className="dock-clash" style={{ opacity: p.clash ? 1 : 0 }}>
            <circle cx="204" cy="76" r="14" fill="var(--ochre-wash)" stroke="var(--ochre)" strokeWidth="1.4" />
            <line x1="196" y1="68" x2="212" y2="84" stroke="var(--ochre)" strokeWidth="1.8" />
            <line x1="212" y1="68" x2="196" y2="84" stroke="var(--ochre)" strokeWidth="1.8" />
          </g>

          {/* Small-molecule scaffold (geometric hexagonal + ring core) */}
          <g
            className="dock-ligand"
            style={{
              transform: `translate(${p.tx}px, ${p.ty}px) rotate(${p.rot}deg)`,
              transformOrigin: '280px 84px',
            }}
          >
            <polygon
              points="254,66 280,52 306,66 306,94 280,108 254,94"
              fill={p.clash ? 'var(--ochre-wash)' : 'var(--copper-wash)'}
              stroke={p.clash ? 'var(--ochre)' : 'var(--copper)'}
              strokeWidth="2"
            />
            <polygon
              points="306,66 328,58 340,76 326,96 306,94"
              fill="var(--vellum)"
              stroke={p.clash ? 'var(--ochre)' : 'var(--copper)'}
              strokeWidth="1.6"
            />
            <circle cx="280" cy="80" r="5" fill={p.clash ? 'var(--ochre)' : 'var(--copper)'} />
            <circle cx="254" cy="80" r="3.5" fill="var(--ink)" />
            <circle cx="280" cy="108" r="3.5" fill="var(--ink)" />
            <circle cx="326" cy="96" r="3.5" fill="var(--ink)" />
          </g>
        </svg>

        <div className="pstage-legend mono">
          <span>
            <i className="swatch" style={{ background: 'var(--cobalt)' }} />
            <span>Protein pocket</span>
          </span>
          <span>
            <i className="swatch" style={{ background: 'var(--copper)' }} />
            <span>Small molecule</span>
          </span>
          <span className="pstage-note">{p.note}</span>
        </div>
      </div>

      {/* Funnel diagram with HTML labels */}
      <div className="pstage-funnel" aria-label="Rational screening funnel">
        <svg className="pstage-funnel-svg" viewBox="0 0 560 56" aria-hidden="true">
          <line x1="20" y1="28" x2="540" y2="28" stroke="var(--rule)" strokeWidth="1" />
          <path
            d="M 42 10 L 180 15 L 330 20 L 490 24 L 490 32 L 330 36 L 180 41 L 42 46 Z"
            fill="var(--cobalt-wash)"
            stroke="var(--cobalt)"
            strokeWidth="1.2"
          />
          <line
            className="flow-dash"
            x1="48"
            y1="28"
            x2="518"
            y2="28"
            stroke="var(--cobalt)"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />
          <circle cx="66" cy="28" r="4" fill="var(--cobalt)" />
          <circle cx="206" cy="28" r="4" fill="var(--cobalt)" />
          <circle cx="348" cy="28" r="4" fill="var(--cobalt)" />
          <circle cx="490" cy="28" r="5" fill="var(--copper)" />
        </svg>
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
        <span>Illustrative mechanistic schematic</span>
        <button type="button" className="text-link" onClick={() => openInspector('4UND')}>
          <span>Inspect in Mol*</span> <span className="num">4UND</span> ↗
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   STAGE 03 (stage === 2): Interface Dissection & Pathway Mechanism (7ALV)
   ============================================================================ */
type AxisTab = 'pin1' | 'ferroptosis' | 'nlrp3';

const AXIS_META: Record<AxisTab, { tab: string; axis: string; pdb: string }> = {
  pin1: { tab: 'PIN1–NRF2', axis: 'copper', pdb: '1PIN' },
  ferroptosis: { tab: 'SelB-1 · Ferroptosis', axis: 'ochre', pdb: '4UND' },
  nlrp3: { tab: 'Microglia · NLRP3', axis: 'wine', pdb: '7ALV' },
};

function MechanismStage({ reduced }: { reduced: boolean }) {
  const [tab, setTab] = useState<AxisTab>('pin1');
  const [treated, setTreated] = useState(true);
  const meta = AXIS_META[tab];

  return (
    <div className="pstage pstage-mechanism" data-axis={meta.axis} data-reduced={reduced ? 'true' : undefined}>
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
              onClick={() => setTab(id)}
            >
              {AXIS_META[id].tab}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="pstage-toggle mono"
          aria-pressed={treated}
          onClick={() => setTreated((v) => !v)}
        >
          <span>{treated ? 'Active perturbation' : 'Baseline state'}</span>
        </button>
      </div>

      <div className="pstage-panel">
        {tab === 'pin1' && (
          <div className="mech-view">
            <svg className="pstage-svg" viewBox="0 0 560 190" role="img" aria-label="PIN1-NRF2 pathway schematic">
              {/* Baseline axis line */}
              <line x1="32" y1="95" x2="528" y2="95" stroke="var(--rule)" strokeWidth="1" />

              {/* PIN1 WW domain with sculpted right-side binding pocket notch */}
              <path
                d="M 36 52 H 176 V 72 L 152 95 L 176 118 V 138 H 36 Z"
                fill="var(--stone)"
                stroke="var(--ink)"
                strokeWidth="1.5"
              />
              <text x="94" y="100" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink)">
                PIN1 WW
              </text>

              {/* Covalent modifier wedge (KPT-6566) docking cleanly into the pocket notch */}
              <g
                className="mech-slide"
                style={{
                  transform: treated ? 'translate(0px, 0px)' : 'translate(0px, -48px)',
                  opacity: treated ? 1 : 0.28,
                }}
              >
                <polygon
                  points="182,74 156,95 182,116"
                  fill="var(--copper-wash)"
                  stroke="var(--copper)"
                  strokeWidth="1.8"
                />
              </g>

              {/* NRF2 peptide releasing rightward cleanly beyond the docked KPT wedge */}
              <g
                className="mech-slide"
                style={{
                  transform: treated ? 'translate(46px, 0px)' : 'translate(0px, 0px)',
                }}
              >
                <rect
                  x="196"
                  y="66"
                  width="140"
                  height="58"
                  rx="2"
                  fill="var(--copper-wash)"
                  stroke="var(--copper)"
                  strokeWidth="1.8"
                />
                <text x="266" y="99" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="var(--copper)">
                  p-NRF2
                </text>
                <line
                  x1="342"
                  y1="95"
                  x2="408"
                  y2="95"
                  stroke="var(--verdigris)"
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                  opacity={treated ? 1 : 0.2}
                />
              </g>

              {/* Downstream NRF2 antioxidant module */}
              <rect
                x="418"
                y="58"
                width="106"
                height="74"
                rx="2"
                fill={treated ? 'var(--verdigris-wash)' : 'var(--vellum)'}
                stroke={treated ? 'var(--verdigris)' : 'var(--rule-strong)'}
                strokeWidth="1.5"
              />
              <text
                x="471"
                y="99"
                textAnchor="middle"
                fontSize="11"
                fontFamily="var(--font-mono)"
                fill={treated ? 'var(--verdigris)' : 'var(--ink-muted)'}
              >
                GPX4 / GSH
              </text>
            </svg>

            <div className="mech-labels mono">
              <div className="mech-node">
                <strong>PIN1 WW</strong>
                <span>0.3–1.4 µM KPT-6566</span>
              </div>
              <div className="mech-node">
                <strong>NRF2 peptide</strong>
                <span>{treated ? 'Covalent release' : 'Bound complex'}</span>
              </div>
              <div className="mech-node">
                <strong>GPX4 / GSH</strong>
                <span>{treated ? 'Antioxidant axis ↑' : 'Baseline tone'}</span>
              </div>
            </div>
          </div>
        )}

        {tab === 'ferroptosis' && (
          <div className="mech-view">
            <div className="mech-bars">
              <div className="mech-bar-row">
                <div className="mech-bar-meta mono">
                  <span>Topoisomerases I & II</span>
                  <span>{treated ? 'Dual inhibition' : 'Uninhibited'}</span>
                </div>
                <div className="mech-track">
                  <div
                    className="mech-fill"
                    style={{ width: treated ? '22%' : '88%', background: 'var(--ochre)' }}
                  />
                </div>
              </div>

              <div className="mech-bar-row">
                <div className="mech-bar-meta mono">
                  <span>Apoptosis signal</span>
                  <span>{treated ? 'Unchanged (—)' : 'Baseline'}</span>
                </div>
                <div className="mech-track">
                  <div
                    className="mech-fill"
                    style={{ width: '18%', background: 'var(--ink-muted)' }}
                  />
                </div>
              </div>

              <div className="mech-bar-row">
                <div className="mech-bar-meta mono">
                  <span>Glutathione (GSH)</span>
                  <span>{treated ? 'Depleted ↓' : 'Intact'}</span>
                </div>
                <div className="mech-track">
                  <div
                    className="mech-fill"
                    style={{ width: treated ? '24%' : '86%', background: 'var(--ochre)' }}
                  />
                </div>
              </div>

              <div className="mech-bar-row">
                <div className="mech-bar-meta mono">
                  <span>Lipid peroxidation & autophagy</span>
                  <span>{treated ? 'Ferroptosis-like ↑' : 'Low'}</span>
                </div>
                <div className="mech-track">
                  <div
                    className="mech-fill"
                    style={{ width: treated ? '90%' : '20%', background: 'var(--copper)' }}
                  />
                </div>
              </div>
            </div>

            <div className="pstage-legend mono">
              <span>
                <i className="swatch" style={{ background: 'var(--ochre)' }} />
                <span>SelB-1 dual block</span>
              </span>
              <span>
                <i className="swatch" style={{ background: 'var(--copper)' }} />
                <span>Lipid ROS elevation</span>
              </span>
            </div>
          </div>
        )}

        {tab === 'nlrp3' && (
          <div className="mech-view">
            <div className="mech-bars">
              <div className="mech-bar-row">
                <div className="mech-bar-meta mono">
                  <span>Microglial NLRP3 → IL-1β</span>
                  <span>{treated ? 'Suppressed ↓' : 'Activated'}</span>
                </div>
                <div className="mech-track" style={{ background: 'var(--wine-wash)' }}>
                  <div
                    className="mech-fill"
                    style={{ width: treated ? '22%' : '90%', background: 'var(--wine)' }}
                  />
                </div>
              </div>

              <div className="mech-bar-row">
                <div className="mech-bar-meta mono">
                  <span>iNOS-linked nitric oxide</span>
                  <span>{treated ? '1.02 µM IC₅₀ ↓' : 'Elevated'}</span>
                </div>
                <div className="mech-track" style={{ background: 'var(--wine-wash)' }}>
                  <div
                    className="mech-fill"
                    style={{ width: treated ? '26%' : '84%', background: 'var(--wine)' }}
                  />
                </div>
              </div>

              <div className="mech-bar-row">
                <div className="mech-bar-meta mono">
                  <span>NRF2 / Mox antioxidant phenotype</span>
                  <span>{treated ? 'Induced ↑' : 'Basal'}</span>
                </div>
                <div className="mech-track" style={{ background: 'var(--verdigris-wash)' }}>
                  <div
                    className="mech-fill"
                    style={{ width: treated ? '86%' : '24%', background: 'var(--verdigris)' }}
                  />
                </div>
              </div>
            </div>

            <div className="pstage-legend mono">
              <span>
                <i className="swatch" style={{ background: 'var(--wine)' }} />
                <span>NLRP3 inflammasome</span>
              </span>
              <span>
                <i className="swatch" style={{ background: 'var(--verdigris)' }} />
                <span>NRF2 / Mox analogue</span>
              </span>
            </div>
          </div>
        )}
      </div>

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
   STAGE 04 (stage === 3): 3D Tumour Spheroid Penetration & Immune Rim (1PIN)
   ============================================================================ */
function SpheroidStage({ reduced }: { reduced: boolean }) {
  const [pin1Treated, setPin1Treated] = useState(true);

  const curvePath = pin1Treated
    ? 'M 44 18 C 120 22, 210 38, 300 58 C 390 78, 460 90, 516 94'
    : 'M 44 22 C 95 66, 150 90, 220 98 C 320 104, 420 104, 516 105';

  const immunePositions = pin1Treated
    ? [
        [204, 72],
        [238, 62],
        [278, 74],
        [314, 90],
        [264, 148],
        [222, 136],
        [192, 108],
      ]
    : [
        [168, 54],
        [250, 28],
        [342, 62],
        [356, 128],
        [296, 184],
        [190, 172],
        [152, 106],
      ];

  return (
    <div className="pstage pstage-spheroid" data-axis="wine" data-reduced={reduced ? 'true' : undefined}>
      <div className="pstage-bar">
        <span className="kicker">3D spheroid geometry · ~400 µm</span>
        <div className="pstage-seg" role="group" aria-label="Spheroid treatment condition">
          <button
            type="button"
            className="pstage-btn mono"
            aria-pressed={!pin1Treated}
            onClick={() => setPin1Treated(false)}
          >
            Untreated control
          </button>
          <button
            type="button"
            className="pstage-btn mono"
            aria-pressed={pin1Treated}
            onClick={() => setPin1Treated(true)}
          >
            PIN1i + anti-PD-1
          </button>
        </div>
      </div>

      <div className="pstage-panel spheroid-layout">
        <div className="spheroid-cross">
          <svg className="pstage-svg" viewBox="0 0 520 216" role="img" aria-label="3D tumour spheroid cross-section">
            {/* Scale bar + clear mono measurement */}
            <text x="68" y="16" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              ~400 µm
            </text>
            <line x1="28" y1="26" x2="108" y2="26" stroke="var(--ink)" strokeWidth="1.5" />
            <line x1="28" y1="22" x2="28" y2="30" stroke="var(--ink)" strokeWidth="1.5" />
            <line x1="108" y1="22" x2="108" y2="30" stroke="var(--ink)" strokeWidth="1.5" />

            {/* Concentric zones: Proliferating outer shell -> Quiescent -> Hypoxic core */}
            <circle cx="246" cy="110" r="88" fill="var(--stone)" stroke="var(--ink)" strokeWidth="1.4" />
            <circle
              cx="246"
              cy="110"
              r="58"
              fill="var(--paper)"
              stroke="var(--rule-strong)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <circle cx="246" cy="110" r="28" fill="var(--ochre-wash)" stroke="var(--ochre)" strokeWidth="1.5" />

            {/* Numbered zone boundary ticks aligned to concentric shells */}
            <line x1="334" y1="54" x2="430" y2="54" stroke="var(--rule-strong)" strokeWidth="1" />
            <circle cx="334" cy="54" r="2.5" fill="var(--wine)" />
            <text x="438" y="57" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              01
            </text>

            <line x1="322" y1="84" x2="430" y2="84" stroke="var(--rule-strong)" strokeWidth="1" />
            <circle cx="322" cy="84" r="2.5" fill="var(--ink)" />
            <text x="438" y="87" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              02
            </text>

            <line x1="298" y1="112" x2="430" y2="112" stroke="var(--rule-strong)" strokeWidth="1" />
            <circle cx="298" cy="112" r="2.5" fill="var(--ink-muted)" />
            <text x="438" y="115" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              03
            </text>

            <line x1="264" y1="134" x2="430" y2="134" stroke="var(--rule-strong)" strokeWidth="1" />
            <circle cx="264" cy="134" r="2.5" fill="var(--ochre)" />
            <text x="438" y="137" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              04
            </text>

            {/* T-cell / immune effector markers animating inward under PIN1i + anti-PD-1 */}
            {immunePositions.map(([cx, cy], i) => (
              <g
                key={i}
                className="spheroid-tcell"
                style={{ transform: `translate(${cx - 14}px, ${cy + 2}px)` }}
              >
                <circle r="5.5" fill="var(--wine)" stroke="var(--vellum)" strokeWidth="1.2" />
              </g>
            ))}
          </svg>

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

        {/* Radial penetration & oxygen profile */}
        <div className="spheroid-profile">
          <div className="spheroid-profile-head mono">
            <span>Radial profile</span>
            <span>0 µm → 200 µm</span>
          </div>
          <svg className="pstage-profile-svg" viewBox="0 0 560 124" aria-label="Radial penetration profile">
            <line x1="44" y1="104" x2="516" y2="104" stroke="var(--ink)" strokeWidth="1" />
            <line x1="44" y1="14" x2="44" y2="104" stroke="var(--ink)" strokeWidth="1" />
            {/* O2 gradient (dashed ochre) */}
            <path
              d="M 44 26 C 160 32, 300 72, 516 100"
              fill="none"
              stroke="var(--ochre)"
              strokeWidth="1.6"
              strokeDasharray="4 4"
            />
            {/* Therapeutic / immune penetration curve */}
            <path className="profile-path" d={curvePath} fill="none" stroke="var(--wine)" strokeWidth="2.4" />
            <text x="44" y="119" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              0 µm
            </text>
            <text x="516" y="119" textAnchor="end" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              200 µm
            </text>
          </svg>
          <div className="pstage-legend mono">
            <span>
              <i className="swatch" style={{ background: 'var(--wine)' }} />
              <span>{pin1Treated ? 'Deep shell infiltration' : 'Rim-restricted contact'}</span>
            </span>
            <span>
              <i className="swatch" style={{ background: 'var(--ochre)' }} />
              <span>O₂ gradient</span>
            </span>
          </div>
        </div>
      </div>

      <div className="pstage-foot mono">
        <span>Illustrative mechanistic schematic</span>
        <button type="button" className="text-link" onClick={() => openInspector('1PIN')}>
          <span>Inspect in Mol*</span> <span className="num">1PIN</span> ↗
        </button>
      </div>
    </div>
  );
}

export default function PlatformStages({ stage, reduced }: Props) {
  if (stage === 1) return <DockingStage reduced={reduced} />;
  if (stage === 2) return <MechanismStage reduced={reduced} />;
  return <SpheroidStage reduced={reduced} />;
}
