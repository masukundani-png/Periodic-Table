import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  StepBack,
  StepForward,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import { getElement } from '../data/elements';
import { BONDING_TYPES, MOLECULES, REACTIONS } from '../data/reactions';
import type { MoleculeDiagramSpec, ReactionSpecies } from '../types/chemistry';

interface ReactionsBondingViewProps {
  initialTab?: 'bonding' | 'reactions';
  initialReactionId?: string;
  onOpenElement: (atomicNumber: number) => void;
  onOpenBondingSimulator: () => void;
}

function BondingConceptSvg({ type }: { type: 'ionic' | 'covalent' | 'metallic' }) {
  if (type === 'ionic') {
    return (
      <svg viewBox="0 0 380 200" className="h-auto w-full" role="img" aria-label="Diagram of ionic electron transfer from sodium to chlorine forming Na plus and Cl minus ions">
        {/* Sodium atom/ion */}
        <circle cx="96" cy="105" r="38" fill="none" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="96" cy="105" r="24" className="fill-rose-600 dark:fill-rose-500" />
        <text x="96" y="102" textAnchor="middle" className="fill-white font-sans text-sm font-bold">Na</text>
        <text x="96" y="117" textAnchor="middle" className="fill-rose-100 font-mono text-[10px]">+1 ion</text>

        {/* Electron transfer curved arrow */}
        <path d="M 134 86 Q 190 32 246 86" fill="none" className="stroke-blue-700 dark:stroke-blue-400" strokeWidth="2.5" strokeDasharray="5 3" />
        <polygon points="248,88 237,85 245,76" className="fill-blue-700 dark:fill-blue-400" />
        <circle cx="190" cy="59" r="9" className="fill-blue-700 dark:fill-blue-400" />
        <text x="190" y="62.5" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">e⁻</text>
        <text x="190" y="168" textAnchor="middle" className="fill-slate-600 font-sans text-[11px] dark:fill-slate-300">
          Opposite charges attract electrostatically
        </text>
        <line x1="138" y1="105" x2="242" y2="105" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.5" strokeDasharray="3 4" />

        {/* Chlorine atom/ion */}
        <circle cx="284" cy="105" r="46" fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.8" />
        <circle cx="284" cy="105" r="26" className="fill-emerald-700 dark:fill-emerald-600" />
        <text x="284" y="102" textAnchor="middle" className="fill-white font-sans text-sm font-bold">Cl</text>
        <text x="284" y="117" textAnchor="middle" className="fill-emerald-100 font-mono text-[10px]">−1 ion</text>
        {/* Valence ring dots (8 total) */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
          const rad = (deg * Math.PI) / 180;
          const x = 284 + 46 * Math.cos(rad);
          const y = 105 + 46 * Math.sin(rad);
          return (
            <circle
              key={deg}
              cx={x}
              cy={y}
              r="4.2"
              className={idx === 4 ? 'fill-blue-700 dark:fill-blue-400' : 'fill-slate-700 dark:fill-slate-200'}
            />
          );
        })}
      </svg>
    );
  }

  if (type === 'covalent') {
    return (
      <svg viewBox="0 0 380 200" className="h-auto w-full" role="img" aria-label="Diagram of covalent bonding in a water molecule showing shared electron pairs between oxygen and two hydrogen atoms">
        {/* Overlapping outer shells */}
        <circle cx="190" cy="88" r="48" fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.8" />
        <circle cx="132" cy="126" r="30" fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.6" />
        <circle cx="248" cy="126" r="30" fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.6" />

        {/* Oxygen nucleus */}
        <circle cx="190" cy="88" r="20" className="fill-rose-600 dark:fill-rose-500" />
        <text x="190" y="92" textAnchor="middle" className="fill-white font-sans text-sm font-bold">O</text>

        {/* Hydrogen nuclei */}
        <circle cx="122" cy="133" r="14" className="fill-slate-800 dark:fill-slate-200" />
        <text x="122" y="137" textAnchor="middle" className="fill-white font-sans text-xs font-bold dark:fill-slate-950">H</text>
        <circle cx="258" cy="133" r="14" className="fill-slate-800 dark:fill-slate-200" />
        <text x="258" y="137" textAnchor="middle" className="fill-white font-sans text-xs font-bold dark:fill-slate-950">H</text>

        {/* Shared electron pairs */}
        <circle cx="151" cy="111" r="4.8" className="fill-blue-700 dark:fill-blue-400" />
        <circle cx="158" cy="121" r="4.8" className="fill-blue-700 dark:fill-blue-400" />
        <circle cx="229" cy="111" r="4.8" className="fill-blue-700 dark:fill-blue-400" />
        <circle cx="222" cy="121" r="4.8" className="fill-blue-700 dark:fill-blue-400" />

        {/* Oxygen lone pairs */}
        <circle cx="166" cy="46" r="3.8" className="fill-slate-600 dark:fill-slate-300" />
        <circle cx="177" cy="42" r="3.8" className="fill-slate-600 dark:fill-slate-300" />
        <circle cx="203" cy="42" r="3.8" className="fill-slate-600 dark:fill-slate-300" />
        <circle cx="214" cy="46" r="3.8" className="fill-slate-600 dark:fill-slate-300" />

        <text x="190" y="180" textAnchor="middle" className="fill-slate-600 font-sans text-[11px] dark:fill-slate-300">
          Two shared electron pairs (blue) bind H₂O at 104.5°
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 380 200" className="h-auto w-full" role="img" aria-label="Diagram of metallic bonding showing rows of positive metal cations surrounded by mobile delocalised electrons">
      <rect x="44" y="26" width="292" height="130" rx="8" className="fill-blue-50/70 stroke-slate-300 dark:fill-blue-950/30 dark:stroke-slate-700" strokeWidth="1.5" />
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3, 4].map((col) => {
          const x = 86 + col * 52;
          const y = 55 + row * 37;
          return (
            <g key={`m-${row}-${col}`}>
              <circle cx={x} cy={y} r="13" className="fill-sky-700 dark:fill-sky-500" />
              <text x={x} y={y + 4} textAnchor="middle" className="fill-white font-mono text-[11px] font-bold">
                M⁺
              </text>
            </g>
          );
        }),
      )}
      {/* Delocalised electrons */}
      {[
        [63, 42], [112, 38], [164, 42], [216, 39], [268, 43], [316, 40],
        [68, 76], [138, 72], [190, 76], [242, 73], [294, 77], [112, 111],
        [165, 114], [217, 110], [269, 113], [315, 112], [65, 140], [190, 144],
      ].map(([x, y], i) => (
        <circle key={`de-${i}`} cx={x} cy={y} r="3.4" className="fill-blue-700 dark:fill-amber-300" />
      ))}
      <text x="190" y="180" textAnchor="middle" className="fill-slate-600 font-sans text-[11px] dark:fill-slate-300">
        Positive cations in a shared sea of mobile electrons
      </text>
    </svg>
  );
}

function MoleculeSvg({ spec }: { spec: MoleculeDiagramSpec }) {
  const atomMap = new Map(spec.atoms.map((a) => [a.id, a]));
  return (
    <svg
      viewBox="0 0 280 190"
      className="h-auto w-full"
      role="img"
      aria-label={`Structural diagram of ${spec.name} (${spec.formula}), ${spec.geometry}`}
    >
      {spec.bonds.map((bond, i) => {
        const a = atomMap.get(bond.from);
        const b = atomMap.get(bond.to);
        if (!a || !b) return null;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        if (bond.order === 'ionic') {
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              className="stroke-slate-400 dark:stroke-slate-500"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          );
        }

        const offsets = bond.order === 1 ? [0] : bond.order === 2 ? [-4, 4] : [-6.5, 0, 6.5];
        return offsets.map((off, oi) => (
          <line
            key={`${i}-${oi}`}
            x1={a.x + nx * off}
            y1={a.y + ny * off}
            x2={b.x + nx * off}
            y2={b.y + ny * off}
            className="stroke-slate-700 dark:stroke-slate-300"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        ));
      })}

      {spec.atoms.map((atom) => (
        <g key={atom.id}>
          <circle
            cx={atom.x}
            cy={atom.y}
            r={atom.r}
            fill={atom.fill}
            stroke="#475569"
            strokeWidth="1.6"
          />
          <text
            x={atom.x}
            y={atom.y + 4.5}
            textAnchor="middle"
            fill={atom.text}
            className="font-sans text-sm font-bold"
          >
            {atom.symbol}
          </text>
          {atom.charge && (
            <text
              x={atom.x + atom.r - 1}
              y={atom.y - atom.r + 5}
              className="fill-blue-700 font-mono text-[10px] font-bold dark:fill-blue-300"
            >
              {atom.charge}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

const ATOM_COLOR: Record<string, { fill: string; text: string; r: number }> = {
  H: { fill: '#f8fafc', text: '#0f172a', r: 10 },
  O: { fill: '#dc2626', text: '#ffffff', r: 13 },
  C: { fill: '#334155', text: '#ffffff', r: 13 },
  Na: { fill: '#e11d48', text: '#ffffff', r: 13 },
  Cl: { fill: '#15803d', text: '#ffffff', r: 14 },
  Mg: { fill: '#d97706', text: '#ffffff', r: 13 },
  Fe: { fill: '#0369a1', text: '#ffffff', r: 13 },
};

function SpeciesCluster({ species, cx, cy }: { species: ReactionSpecies; cx: number; cy: number }) {
  // Compact visual token badge for each individual molecule/formula unit
  const atoms: string[] = [];
  for (const [sym, cnt] of Object.entries(species.atomCounts)) {
    for (let i = 0; i < cnt; i++) atoms.push(sym);
  }

  // For large glucose molecule, show a neat hexagon ring
  if (atoms.length > 6) {
    return (
      <g transform={`translate(${cx}, ${cy})`}>
        <polygon
          points="0,-24 21,-12 21,12 0,24 -21,12 -21,-12"
          className="fill-emerald-100 stroke-emerald-700 dark:fill-emerald-900/70 dark:stroke-emerald-400"
          strokeWidth="2"
        />
        <text y="3" textAnchor="middle" className="fill-emerald-950 font-mono text-[10px] font-bold dark:fill-emerald-100">
          {species.formula}
        </text>
      </g>
    );
  }

  if (atoms.length === 1) {
    const st = ATOM_COLOR[atoms[0]] ?? { fill: '#475569', text: '#fff', r: 13 };
    return (
      <g transform={`translate(${cx}, ${cy})`}>
        <circle r={st.r} fill={st.fill} stroke="#475569" strokeWidth="1.4" />
        <text y="4" textAnchor="middle" fill={st.text} className="font-sans text-[11px] font-bold">
          {atoms[0]}
        </text>
      </g>
    );
  }

  // Place atoms neatly around centre
  const spread = atoms.length === 2 ? 11 : atoms.length === 3 ? 13 : 16;
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {atoms.map((sym, i) => {
        const angle = atoms.length === 2 ? i * Math.PI : (i / atoms.length) * Math.PI * 2 - Math.PI / 2;
        const ax = Math.cos(angle) * spread;
        const ay = Math.sin(angle) * spread;
        const st = ATOM_COLOR[sym] ?? { fill: '#475569', text: '#fff', r: 10 };
        return (
          <g key={i}>
            <circle cx={ax} cy={ay} r={Math.max(8.5, st.r - (atoms.length > 3 ? 2 : 0))} fill={st.fill} stroke="#475569" strokeWidth="1.2" />
            <text x={ax} y={ay + 3.2} textAnchor="middle" fill={st.text} className="font-sans text-[8.5px] font-bold">
              {sym}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export default function ReactionsBondingView({
  initialTab = 'bonding',
  initialReactionId,
  onOpenElement,
  onOpenBondingSimulator,
}: ReactionsBondingViewProps) {
  const [tab, setTab] = useState<'bonding' | 'reactions'>(initialTab);
  const [selectedBondId, setSelectedBondId] = useState<'ionic' | 'covalent' | 'metallic'>('ionic');
  const [selectedMolId, setSelectedMolId] = useState<string>('h2o');
  const [selectedReactionId, setSelectedReactionId] = useState<string>(
    initialReactionId ?? REACTIONS[0].id,
  );
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialReactionId) {
      setSelectedReactionId(initialReactionId);
      setStep(0);
      setPlaying(false);
    }
  }, [initialReactionId]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= 2) {
          setPlaying(false);
          return 2;
        }
        return (prev + 1) as 0 | 1 | 2;
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [playing]);

  const activeBond = BONDING_TYPES.find((b) => b.id === selectedBondId) ?? BONDING_TYPES[0];
  const activeMol = MOLECULES.find((m) => m.id === selectedMolId) ?? MOLECULES[0];
  const activeRx = REACTIONS.find((r) => r.id === selectedReactionId) ?? REACTIONS[0];

  const atomConservation = useMemo(() => {
    const left: Record<string, number> = {};
    const right: Record<string, number> = {};
    for (const sp of activeRx.reactants) {
      for (const [sym, cnt] of Object.entries(sp.atomCounts)) {
        left[sym] = (left[sym] ?? 0) + cnt * sp.coefficient;
      }
    }
    for (const sp of activeRx.products) {
      for (const [sym, cnt] of Object.entries(sp.atomCounts)) {
        right[sym] = (right[sym] ?? 0) + cnt * sp.coefficient;
      }
    }
    const symbols = Array.from(new Set([...Object.keys(left), ...Object.keys(right)]));
    return symbols.map((sym) => ({
      symbol: sym,
      reactants: left[sym] ?? 0,
      products: right[sym] ?? 0,
      balanced: (left[sym] ?? 0) === (right[sym] ?? 0),
    }));
  }, [activeRx]);

  // Lay out flat instances for step 0 (reactants), step 1 (all individual atoms rearranged), step 2 (products)
  const stageVisual = useMemo(() => {
    const reactantUnits: { sp: ReactionSpecies; key: string }[] = [];
    activeRx.reactants.forEach((sp, si) => {
      for (let i = 0; i < sp.coefficient; i++) reactantUnits.push({ sp, key: `r-${si}-${i}` });
    });
    const productUnits: { sp: ReactionSpecies; key: string }[] = [];
    activeRx.products.forEach((sp, si) => {
      for (let i = 0; i < sp.coefficient; i++) productUnits.push({ sp, key: `p-${si}-${i}` });
    });
    const allAtoms: string[] = [];
    for (const row of atomConservation) {
      for (let i = 0; i < row.reactants; i++) allAtoms.push(row.symbol);
    }
    return { reactantUnits, productUnits, allAtoms };
  }, [activeRx, atomConservation]);

  function selectReaction(id: string) {
    setSelectedReactionId(id);
    setStep(0);
    setPlaying(false);
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between dark:border-slate-800">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            Reactions and bonding
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
            Learn how atoms link into molecules and crystals, then step through eight curated, balanced chemical reactions.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Reactions and bonding sections"
          className="inline-flex w-fit rounded-md bg-slate-100 p-1 dark:bg-slate-900"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'bonding'}
            onClick={() => setTab('bonding')}
            className={`cursor-pointer whitespace-nowrap rounded px-4 py-2 text-sm font-medium transition-colors ${
              tab === 'bonding'
                ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Bonding &amp; molecules
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'reactions'}
            onClick={() => setTab('reactions')}
            className={`cursor-pointer whitespace-nowrap rounded px-4 py-2 text-sm font-medium transition-colors ${
              tab === 'reactions'
                ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Selected reactions ({REACTIONS.length})
          </button>
        </div>
      </div>

      {tab === 'bonding' ? (
        <div className="mt-8 space-y-14">
          {/* Atoms vs Molecules vs Lattices */}
          <section className="grid grid-cols-1 gap-6 border-b border-slate-200 pb-10 md:grid-cols-3 dark:border-slate-800">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                01. Atoms
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                The smallest unit of an element retaining its chemical identity, made of a positively charged nucleus (protons and neutrons) surrounded by negatively charged electrons.
              </p>
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                02. Molecules
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Two or more atoms covalently bonded together as a distinct neutral group — either identical atoms (like O₂) or different elements (a compound such as H₂O or CO₂).
              </p>
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                03. Compounds &amp; lattices
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Ionic substances (like NaCl) and metals form vast repeating 3D lattices rather than isolated molecules. Their formulas show the simplest whole-number ratio of ions.
              </p>
            </div>
          </section>

          {/* Interactive Three-Type Bonding Explorer */}
          <section>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                  Three main types of chemical bonding
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Outer valence electrons determine whether atoms transfer, share, or pool electrons.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenBondingSimulator}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400"
              >
                Try interactive Bonding Lab <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Bonding types">
              {BONDING_TYPES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedBondId === b.id}
                  onClick={() => setSelectedBondId(b.id)}
                  className={`cursor-pointer whitespace-nowrap rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                    selectedBondId === b.id
                      ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {b.title}
                </button>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-8 rounded-lg border border-slate-200 bg-white p-6 lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col justify-center rounded-md bg-slate-50 p-4 lg:col-span-5 dark:bg-slate-950/70">
                <BondingConceptSvg type={activeBond.id} />
                <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                  Example: <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{activeBond.exampleFormula}</span> — {activeBond.exampleName}
                </p>
              </div>

              <div className="lg:col-span-7">
                <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                  {activeBond.subtitle}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
                  {activeBond.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Typical participants: {activeBond.participants}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {activeBond.simpleExplanation}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {activeBond.scientificExplanation}
                </p>

                <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-slate-800">
                  {activeBond.properties.map((p) => (
                    <div key={p.label}>
                      <dt className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                        {p.label}
                      </dt>
                      <dd className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {p.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          {/* Molecular Structure Gallery */}
          <section>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
              Molecular structure gallery
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Select a common compound or molecule to view its simplified 2D structure, geometry, and bond angles.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {MOLECULES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMolId(m.id)}
                  aria-pressed={selectedMolId === m.id}
                  className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3 py-2 text-sm transition-colors ${
                    selectedMolId === m.id
                      ? 'border-blue-700 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/70 dark:text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="font-mono font-semibold">{m.formula}</span>
                  <span className="text-xs opacity-80">{m.name.split(' (')[0]}</span>
                </button>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-8 rounded-lg border border-slate-200 bg-white p-6 lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-center rounded-md bg-slate-50 p-4 lg:col-span-5 dark:bg-slate-950/70">
                <MoleculeSvg spec={activeMol} />
              </div>
              <div className="lg:col-span-7">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeMol.bondType} · {activeMol.geometry}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
                  {activeMol.name}{' '}
                  <span className="font-mono text-lg font-medium text-slate-500 dark:text-slate-400">
                    ({activeMol.formula})
                  </span>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {activeMol.summary}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {activeMol.everydayContext}
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-200 pt-4 text-xs sm:grid-cols-3 dark:border-slate-800">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Shape</dt>
                    <dd className="mt-0.5 font-medium text-slate-900 dark:text-white">{activeMol.geometry}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Bond angle</dt>
                    <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-white">{activeMol.bondAngle}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Polarity</dt>
                    <dd className="mt-0.5 font-medium text-slate-900 dark:text-white">{activeMol.polarity}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Elements:</span>
                  {activeMol.elements.map((num) => {
                    const el = getElement(num);
                    const cat = CATEGORY_MAP[el.category];
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => onOpenElement(num)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium ${cat.tileClass}`}
                      >
                        <span className="font-mono font-bold">{el.symbol}</span>
                        <span>{el.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* Selected Reactions Two-Zone Explorer */
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left selector list */}
          <aside className="lg:col-span-4" aria-label="Curated reactions list">
            <div className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {REACTIONS.map((rx) => {
                const active = rx.id === activeRx.id;
                return (
                  <button
                    key={rx.id}
                    type="button"
                    onClick={() => selectReaction(rx.id)}
                    aria-current={active ? 'true' : undefined}
                    className={`block w-full cursor-pointer px-4 py-3.5 text-left transition-colors ${
                      active
                        ? 'bg-blue-50 text-blue-950 dark:bg-blue-950/70 dark:text-white'
                        : 'text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="block text-sm font-semibold">{rx.title}</span>
                    <span className="mt-1 block font-mono text-xs text-slate-600 dark:text-slate-400">
                      {rx.equation}
                    </span>
                    <span className="mt-1 block text-[11px] text-slate-500 dark:text-slate-400">
                      {rx.type} · {rx.energyChange}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              This MVP covers eight carefully validated educational reactions rather than predicting arbitrary experimental reactions.
            </p>
          </aside>

          {/* Right interactive stage */}
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{activeRx.type}</p>
                  <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-950 dark:text-white">
                    {activeRx.title}
                  </h2>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    activeRx.energyChange === 'Exothermic'
                      ? 'text-orange-700 dark:text-orange-300'
                      : 'text-sky-700 dark:text-sky-300'
                  }`}
                >
                  {activeRx.energyChange === 'Exothermic' ? (
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {activeRx.energyChange} (
                  {activeRx.energyChange === 'Exothermic' ? 'releases energy' : 'absorbs energy'})
                </span>
              </div>

              {/* Balanced Equation Display */}
              <div className="mt-5 rounded-md bg-slate-50 px-4 py-3 text-center dark:bg-slate-950">
                <p className="font-mono text-base font-semibold tracking-tight text-slate-950 sm:text-xl dark:text-white">
                  {activeRx.equation}
                </p>
              </div>

              {/* Stepper Tabs + Playback Controls */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex flex-wrap gap-1 rounded-md bg-slate-100 p-1 dark:bg-slate-800">
                  {(['1. Reactants', '2. Rearrange', '3. Products'] as const).map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        setStep(idx as 0 | 1 | 2);
                      }}
                      className={`cursor-pointer whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                        step === idx
                          ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous step"
                    disabled={step === 0}
                    onClick={() => {
                      setPlaying(false);
                      setStep((s) => Math.max(0, s - 1) as 0 | 1 | 2);
                    }}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <StepBack className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (step === 2) setStep(0);
                      setPlaying((p) => !p);
                    }}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded bg-blue-700 px-3 text-xs font-medium text-white hover:bg-blue-800 dark:bg-blue-600"
                  >
                    {playing ? (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" /> {step === 2 ? 'Replay' : 'Play'}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Next step"
                    disabled={step === 2}
                    onClick={() => {
                      setPlaying(false);
                      setStep((s) => Math.min(2, s + 1) as 0 | 1 | 2);
                    }}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Reset reaction"
                    onClick={() => {
                      setPlaying(false);
                      setStep(0);
                    }}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* SVG Particle Visualisation Stage */}
              <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/70">
                <svg
                  viewBox="0 0 640 210"
                  className="h-auto w-full"
                  role="img"
                  aria-label={`Reaction step ${step + 1} of 3 for ${activeRx.title}: ${activeRx.stepDescriptions[step]}`}
                >
                  {step === 0 && (
                    <g>
                      <text x="320" y="22" textAnchor="middle" className="fill-slate-500 font-sans text-xs font-medium dark:fill-slate-400">
                        Reactants ({stageVisual.reactantUnits.length} {stageVisual.reactantUnits.length === 1 ? 'unit' : 'units'})
                      </text>
                      {stageVisual.reactantUnits.map((unit, i) => {
                        const cols = Math.min(stageVisual.reactantUnits.length, 6);
                        const rows = Math.ceil(stageVisual.reactantUnits.length / cols);
                        const row = Math.floor(i / cols);
                        const col = i % cols;
                        const rowCount = row === rows - 1 ? stageVisual.reactantUnits.length - row * cols : cols;
                        const spacingX = Math.min(96, 540 / Math.max(1, rowCount));
                        const startX = 320 - ((rowCount - 1) * spacingX) / 2;
                        const cx = startX + col * spacingX;
                        const cy = rows === 1 ? 115 : 78 + row * 72;
                        return <SpeciesCluster key={unit.key} species={unit.sp} cx={cx} cy={cy} />;
                      })}
                    </g>
                  )}

                  {step === 1 && (
                    <g>
                      <text x="320" y="22" textAnchor="middle" className="fill-blue-700 font-sans text-xs font-medium dark:fill-blue-400">
                        Bonds breaking &amp; atoms rearranging ({stageVisual.allAtoms.length} atoms conserved)
                      </text>
                      {stageVisual.allAtoms.map((sym, i) => {
                        const cols = Math.min(stageVisual.allAtoms.length, 12);
                        const rows = Math.ceil(stageVisual.allAtoms.length / cols);
                        const row = Math.floor(i / cols);
                        const col = i % cols;
                        const rowCount = row === rows - 1 ? stageVisual.allAtoms.length - row * cols : cols;
                        const spacingX = Math.min(48, 560 / Math.max(1, rowCount));
                        const startX = 320 - ((rowCount - 1) * spacingX) / 2;
                        const jitterY = (i % 3 - 1) * 7;
                        const cx = startX + col * spacingX;
                        const cy = (rows === 1 ? 115 : rows === 2 ? 84 + row * 60 : 66 + row * 46) + jitterY;
                        const st = ATOM_COLOR[sym] ?? { fill: '#475569', text: '#fff', r: 11 };
                        const rad = stageVisual.allAtoms.length > 20 ? 10 : st.r;
                        return (
                          <g key={`atom-${i}`}>
                            <circle cx={cx} cy={cy} r={rad} fill={st.fill} stroke="#2563eb" strokeWidth="1.4" strokeDasharray="3 2" />
                            <text x={cx} y={cy + 3.2} textAnchor="middle" fill={st.text} className="font-sans text-[9px] font-bold">
                              {sym}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {step === 2 && (
                    <g>
                      <text x="320" y="22" textAnchor="middle" className="fill-emerald-700 font-sans text-xs font-medium dark:fill-emerald-400">
                        Products formed ({stageVisual.productUnits.length} {stageVisual.productUnits.length === 1 ? 'unit' : 'units'})
                      </text>
                      {stageVisual.productUnits.map((unit, i) => {
                        const cols = Math.min(stageVisual.productUnits.length, 5);
                        const rows = Math.ceil(stageVisual.productUnits.length / cols);
                        const row = Math.floor(i / cols);
                        const col = i % cols;
                        const rowCount = row === rows - 1 ? stageVisual.productUnits.length - row * cols : cols;
                        const spacingX = Math.min(110, 540 / Math.max(1, rowCount));
                        const startX = 320 - ((rowCount - 1) * spacingX) / 2;
                        const cx = startX + col * spacingX;
                        const cy = rows === 1 ? 115 : 80 + row * 72;
                        return <SpeciesCluster key={unit.key} species={unit.sp} cx={cx} cy={cy} />;
                      })}
                    </g>
                  )}
                </svg>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {activeRx.stepDescriptions[step]}
              </p>

              {/* Atom Conservation Counter */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">Atom balance:</span>
                  {atomConservation.map((row) => (
                    <span key={row.symbol} className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.symbol}: {row.reactants} → {row.products}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Balanced (mass conserved)
                </span>
              </div>
            </div>

            {/* Reactants, Products & Explanations */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-950 dark:text-white">Reactants</h3>
                <ul className="mt-2.5 space-y-2 text-sm">
                  {activeRx.reactants.map((sp) => (
                    <li key={sp.formula} className="flex items-baseline justify-between gap-2">
                      <span className="text-slate-800 dark:text-slate-200">
                        <span className="font-mono font-semibold">{sp.coefficient > 1 ? sp.coefficient : ''}{sp.formula}{sp.state}</span>{' '}
                        — {sp.name}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{sp.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-950 dark:text-white">Products</h3>
                <ul className="mt-2.5 space-y-2 text-sm">
                  {activeRx.products.map((sp) => (
                    <li key={sp.formula} className="flex items-baseline justify-between gap-2">
                      <span className="text-slate-800 dark:text-slate-200">
                        <span className="font-mono font-semibold">{sp.coefficient > 1 ? sp.coefficient : ''}{sp.formula}{sp.state}</span>{' '}
                        — {sp.name}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{sp.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-4 border-t border-slate-200 pt-5 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">
              <div>
                <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  Why this reaction occurs
                </h3>
                <p className="mt-1">{activeRx.whyItOccurs}</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white">Real-world context</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {activeRx.realWorldExample}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white">Safety note</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {activeRx.safetyNote}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Model note: {activeRx.modelLimitation}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
