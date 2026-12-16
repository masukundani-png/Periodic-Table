import {
  AlertCircle,
  CheckCircle2,
  Info,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CATEGORY_MAP, STABLE_ISOTOPES_1_TO_20 } from '../data/categories';
import { getElement } from '../data/elements';
import { BONDING_SIM_PAIRS } from '../data/reactions';
import type { UserSettings } from '../types/chemistry';
import {
  formatTemperature,
  getPhaseAtTemperature,
  temperatureUnitSymbol,
  toSuperscript,
} from '../utils/chemistry';
import BohrAtomSvg from './BohrAtomSvg';
import ElementSearchInput from './ElementSearchInput';

export type SimulatorMode = 'atom' | 'bonding' | 'reaction' | 'phase';

interface SimulatorViewProps {
  initialMode?: SimulatorMode;
  initialElementNumber?: number;
  settings: UserSettings;
  onOpenElement: (atomicNumber: number) => void;
}

function electronsToSimpleShells(count: number): number[] {
  if (count <= 0) return [0];
  const caps = [2, 8, 8, 2];
  const shells: number[] = [];
  let remaining = count;
  for (const cap of caps) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, cap);
    shells.push(take);
    remaining -= take;
  }
  return shells;
}

interface ChamberReaction {
  id: string;
  label: string;
  equation: string;
  r1: { formula: string; name: string; coeff: number; color: string; text: string };
  r2?: { formula: string; name: string; coeff: number; color: string; text: string };
  p1: { formula: string; name: string; coeff: number; color: string; text: string };
  p2?: { formula: string; name: string; coeff: number; color: string; text: string };
}

const CHAMBER_REACTIONS: ChamberReaction[] = [
  {
    id: 'ch-water',
    label: 'Water synthesis',
    equation: '2H₂ + O₂ → 2H₂O',
    r1: { formula: 'H₂', name: 'Hydrogen', coeff: 2, color: '#e2e8f0', text: '#0f172a' },
    r2: { formula: 'O₂', name: 'Oxygen', coeff: 1, color: '#dc2626', text: '#ffffff' },
    p1: { formula: 'H₂O', name: 'Water', coeff: 2, color: '#1d4ed8', text: '#ffffff' },
  },
  {
    id: 'ch-salt',
    label: 'Sodium chloride',
    equation: '2Na + Cl₂ → 2NaCl',
    r1: { formula: 'Na', name: 'Sodium', coeff: 2, color: '#e11d48', text: '#ffffff' },
    r2: { formula: 'Cl₂', name: 'Chlorine', coeff: 1, color: '#15803d', text: '#ffffff' },
    p1: { formula: 'NaCl', name: 'Sodium chloride', coeff: 2, color: '#334155', text: '#ffffff' },
  },
  {
    id: 'ch-methane',
    label: 'Methane combustion',
    equation: 'CH₄ + 2O₂ → CO₂ + 2H₂O',
    r1: { formula: 'CH₄', name: 'Methane', coeff: 1, color: '#475569', text: '#ffffff' },
    r2: { formula: 'O₂', name: 'Oxygen', coeff: 2, color: '#dc2626', text: '#ffffff' },
    p1: { formula: 'CO₂', name: 'Carbon dioxide', coeff: 1, color: '#0f766e', text: '#ffffff' },
    p2: { formula: 'H₂O', name: 'Water', coeff: 2, color: '#1d4ed8', text: '#ffffff' },
  },
  {
    id: 'ch-mgo',
    label: 'Magnesium oxide',
    equation: '2Mg + O₂ → 2MgO',
    r1: { formula: 'Mg', name: 'Magnesium', coeff: 2, color: '#d97706', text: '#ffffff' },
    r2: { formula: 'O₂', name: 'Oxygen', coeff: 1, color: '#dc2626', text: '#ffffff' },
    p1: { formula: 'MgO', name: 'Magnesium oxide', coeff: 2, color: '#4338ca', text: '#ffffff' },
  },
  {
    id: 'ch-h2o2',
    label: 'Peroxide breakdown',
    equation: '2H₂O₂ → 2H₂O + O₂',
    r1: { formula: 'H₂O₂', name: 'Hydrogen peroxide', coeff: 2, color: '#7c3aed', text: '#ffffff' },
    p1: { formula: 'H₂O', name: 'Water', coeff: 2, color: '#1d4ed8', text: '#ffffff' },
    p2: { formula: 'O₂', name: 'Oxygen', coeff: 1, color: '#dc2626', text: '#ffffff' },
  },
];

const PHASE_PRESETS = [
  { label: 'O, Br, Fe (gas / liquid / solid at 25 °C)', numbers: [8, 35, 26] },
  { label: 'Hg, Ga, Pb (low-melting metals)', numbers: [80, 31, 82] },
  { label: 'Li, Na, K (alkali trend)', numbers: [3, 11, 19] },
  { label: 'Al, Au, W (extreme heat)', numbers: [13, 79, 74] },
];

export default function SimulatorView({
  initialMode = 'atom',
  initialElementNumber = 6,
  settings,
  onOpenElement,
}: SimulatorViewProps) {
  const [mode, setMode] = useState<SimulatorMode>(initialMode);

  // --- Atom & Ion Builder state ---
  const [protons, setProtons] = useState(Math.min(20, Math.max(1, initialElementNumber)));
  const [neutrons, setNeutrons] = useState(() => {
    const start = getElement(Math.min(20, Math.max(1, initialElementNumber)));
    return start.referenceIsotopeMass - start.number;
  });
  const [electrons, setElectrons] = useState(Math.min(20, Math.max(1, initialElementNumber)));
  const [heavyInspectNumber, setHeavyInspectNumber] = useState<number | null>(
    initialElementNumber > 20 ? initialElementNumber : null,
  );

  // --- Bonding Lab state ---
  const [pairId, setPairId] = useState<string>('sim-nacl');
  const [bondProgress, setBondProgress] = useState<number>(0);
  const [bondPlaying, setBondPlaying] = useState<boolean>(false);

  // --- Reaction Chamber state ---
  const [chamberId, setChamberId] = useState<string>('ch-water');
  const [count1, setCount1] = useState<number>(4);
  const [count2, setCount2] = useState<number>(2);
  const [reacted, setReacted] = useState<boolean>(false);

  // --- Phase & Temperature state ---
  const [phaseNumbers, setPhaseNumbers] = useState<number[]>([8, 35, 26]);
  const [tempK, setTempK] = useState<number>(298);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialElementNumber > 20) {
      setHeavyInspectNumber(initialElementNumber);
    } else {
      const el = getElement(initialElementNumber);
      setHeavyInspectNumber(null);
      setProtons(el.number);
      setNeutrons(el.referenceIsotopeMass - el.number);
      setElectrons(el.number);
    }
  }, [initialElementNumber]);

  // Bonding lab animation loop
  useEffect(() => {
    if (!bondPlaying) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setBondProgress((prev) => {
        const next = prev + dt * 42;
        if (next >= 100) {
          setBondPlaying(false);
          return 100;
        }
        return next;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [bondPlaying]);

  function loadBuilderPreset(p: number, n: number, e: number) {
    setHeavyInspectNumber(null);
    setProtons(p);
    setNeutrons(n);
    setElectrons(e);
  }

  // Atom builder derived values
  const builtEl = getElement(protons);
  const massNumber = protons + neutrons;
  const netCharge = protons - electrons;
  const isStableIsotope = (STABLE_ISOTOPES_1_TO_20[protons] ?? []).includes(massNumber);
  const builtShells = useMemo(() => electronsToSimpleShells(electrons), [electrons]);
  const outerE = builtShells[builtShells.length - 1] ?? 0;
  const outerCap = builtShells.length === 1 ? 2 : 8;
  const outerFull = electrons > 0 && outerE === outerCap;

  const heavyEl = heavyInspectNumber ? getElement(heavyInspectNumber) : null;

  const chargeLabel =
    netCharge === 0
      ? 'Neutral atom (0)'
      : netCharge > 0
        ? `Cation (+${netCharge})`
        : `Anion (−${Math.abs(netCharge)})`;

  const chargeSup =
    netCharge === 0
      ? ''
      : netCharge === 1
        ? '⁺'
        : netCharge === -1
          ? '⁻'
          : netCharge > 1
            ? `${toSuperscript(netCharge)}⁺`
            : `${toSuperscript(Math.abs(netCharge))}⁻`;

  // Bonding lab derived values
  const activePair = BONDING_SIM_PAIRS.find((p) => p.id === pairId) ?? BONDING_SIM_PAIRS[0];
  const leftAtom = getElement(activePair.leftZ);
  const rightAtom = getElement(activePair.rightZ);
  const t = bondProgress / 100;

  // Reaction chamber stoichiometry
  const activeChamber = CHAMBER_REACTIONS.find((c) => c.id === chamberId) ?? CHAMBER_REACTIONS[0];
  const stoich = useMemo(() => {
    const runs1 = Math.floor(count1 / activeChamber.r1.coeff);
    const runs2 = activeChamber.r2 ? Math.floor(count2 / activeChamber.r2.coeff) : Infinity;
    const runs = Math.min(runs1, runs2);
    const left1 = count1 - runs * activeChamber.r1.coeff;
    const left2 = activeChamber.r2 ? count2 - runs * activeChamber.r2.coeff : 0;
    const made1 = runs * activeChamber.p1.coeff;
    const made2 = activeChamber.p2 ? runs * activeChamber.p2.coeff : 0;
    let limiting = 'Balanced — no reactant left over';
    if (!activeChamber.r2) {
      limiting = left1 === 0 ? 'All reactant molecules decomposed' : `${left1} ${activeChamber.r1.formula} remaining`;
    } else if (runs === 0) {
      limiting = runs1 < runs2 ? `Not enough ${activeChamber.r1.formula} to start` : `Not enough ${activeChamber.r2.formula} to start`;
    } else if (left1 === 0 && left2 > 0) {
      limiting = `Limiting reactant: ${activeChamber.r1.formula}`;
    } else if (left2 === 0 && left1 > 0) {
      limiting = `Limiting reactant: ${activeChamber.r2.formula}`;
    }
    return { runs, left1, left2, made1, made2, limiting };
  }, [activeChamber, count1, count2]);

  const chamberTokens = useMemo(() => {
    const list: { formula: string; color: string; text: string; kind: 'reactant' | 'product' | 'excess' }[] = [];
    if (!reacted) {
      for (let i = 0; i < count1; i++) list.push({ ...activeChamber.r1, kind: 'reactant' });
      if (activeChamber.r2) {
        for (let i = 0; i < count2; i++) list.push({ ...activeChamber.r2, kind: 'reactant' });
      }
    } else {
      for (let i = 0; i < stoich.made1; i++) list.push({ ...activeChamber.p1, kind: 'product' });
      if (activeChamber.p2) {
        for (let i = 0; i < stoich.made2; i++) list.push({ ...activeChamber.p2, kind: 'product' });
      }
      for (let i = 0; i < stoich.left1; i++) list.push({ ...activeChamber.r1, kind: 'excess' });
      if (activeChamber.r2) {
        for (let i = 0; i < stoich.left2; i++) list.push({ ...activeChamber.r2, kind: 'excess' });
      }
    }
    return list;
  }, [reacted, count1, count2, activeChamber, stoich]);

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
          Chemistry simulator
        </h1>
        <p className="mt-2 max-w-2xl text-base text-slate-600 dark:text-slate-300">
          Experiment with atomic structure, ions, simplified ionic and covalent bonding, stoichiometry, and phase changes.
        </p>

        {/* Required Educational Model Disclaimer (subtle hairline box, no thick left bar) */}
        <div className="mt-4 flex items-start gap-2.5 rounded-md border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-slate-900 dark:text-white">Simplified educational models:</strong>{' '}
            These visualisations illustrate foundational concepts (such as 2D Bohr shells and ideal stoichiometric ratios). They are not experimentally validated laboratory predictions and omit 3D quantum orbitals, reaction kinetics, and activation barriers.
          </span>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="mt-5 flex flex-wrap gap-1.5" role="tablist" aria-label="Simulator modes">
        {([
          { id: 'atom', label: 'Atom & ion builder' },
          { id: 'bonding', label: 'Bonding lab' },
          { id: 'reaction', label: 'Reaction chamber' },
          { id: 'phase', label: 'Phase & temperature' },
        ] as const).map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => setMode(m.id)}
            className={`cursor-pointer whitespace-nowrap rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
              mode === m.id
                ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* ================= MODE 1: ATOM & ION BUILDER ================= */}
      {mode === 'atom' && (
        <section className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Interactive Stage */}
          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            {heavyEl ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Shell inspection mode (Z = 21–118)
                    </p>
                    <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                      {heavyEl.name} ({heavyEl.symbol})
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHeavyInspectNumber(null)}
                    className="cursor-pointer rounded border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Return to interactive builder (1–20)
                  </button>
                </div>
                <div className="my-6">
                  <BohrAtomSvg
                    symbol={heavyEl.symbol}
                    protons={heavyEl.number}
                    neutrons={heavyEl.referenceIsotopeMass - heavyEl.number}
                    shells={heavyEl.shells}
                    size={320}
                    animated={!settings.reduceMotion}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                  <span>
                    Shells: <strong className="font-mono text-slate-900 dark:text-white">{heavyEl.shells.join(', ')}</strong> · Config:{' '}
                    <strong className="font-mono text-slate-900 dark:text-white">{heavyEl.electronConfig}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenElement(heavyEl.number)}
                    className="cursor-pointer font-medium text-blue-700 hover:underline dark:text-blue-400"
                  >
                    Open full profile
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {CATEGORY_MAP[builtEl.category].shortLabel} · Atomic number {protons}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                      {builtEl.name}-{massNumber}{' '}
                      <span className="font-mono text-lg font-semibold text-blue-700 dark:text-blue-400">
                        {toSuperscript(massNumber)}{builtEl.symbol}{chargeSup}
                      </span>
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenElement(builtEl.number)}
                    className="cursor-pointer text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                  >
                    View {builtEl.name} profile
                  </button>
                </div>

                <div className="my-4">
                  <BohrAtomSvg
                    symbol={builtEl.symbol}
                    protons={protons}
                    neutrons={neutrons}
                    shells={builtShells}
                    size={320}
                    animated={!settings.reduceMotion}
                  />
                </div>

                {/* Live State Strip */}
                <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-4 text-xs sm:grid-cols-4 dark:border-slate-800">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Net charge</p>
                    <p
                      className={`mt-0.5 font-mono text-sm font-semibold ${
                        netCharge === 0
                          ? 'text-slate-900 dark:text-white'
                          : netCharge > 0
                            ? 'text-rose-700 dark:text-rose-300'
                            : 'text-blue-700 dark:text-blue-300'
                      }`}
                    >
                      {chargeLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Mass number</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                      {massNumber} ({protons}p + {neutrons}n)
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Nucleus stability</p>
                    <p
                      className={`mt-0.5 inline-flex items-center gap-1 text-sm font-semibold ${
                        isStableIsotope
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {isStableIsotope ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {isStableIsotope ? 'Stable' : 'Unstable'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Outer shell</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                      {electrons === 0 ? 'Empty' : `${outerE}/${outerCap}${outerFull ? ' (full)' : ''}`}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Control Deck */}
          <div className="space-y-6 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                Adjust subatomic particles
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Interactive builder covers Z = 1 (Hydrogen) to Z = 20 (Calcium), where shells fill cleanly in the 2, 8, 8, 2 pattern.
              </p>
            </div>

            {[
              {
                label: 'Protons (+1)',
                hint: 'Determines the element',
                val: protons,
                min: 1,
                max: 20,
                set: (v: number) => {
                  setHeavyInspectNumber(null);
                  setProtons(v);
                },
              },
              {
                label: 'Neutrons (0)',
                hint: 'Determines the isotope & stability',
                val: neutrons,
                min: 0,
                max: 28,
                set: (v: number) => {
                  setHeavyInspectNumber(null);
                  setNeutrons(v);
                },
              },
              {
                label: 'Electrons (−1)',
                hint: 'Determines net charge & valence shell',
                val: electrons,
                min: 0,
                max: 20,
                set: (v: number) => {
                  setHeavyInspectNumber(null);
                  setElectrons(v);
                },
              },
            ].map((ctrl) => (
              <div key={ctrl.label} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <label htmlFor={`slider-${ctrl.label}`} className="text-sm font-semibold text-slate-900 dark:text-white">
                      {ctrl.label}:{' '}
                      <span className="font-mono tabular-nums text-blue-700 dark:text-blue-400">{ctrl.val}</span>
                    </label>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{ctrl.hint}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Decrease ${ctrl.label}`}
                      disabled={ctrl.val <= ctrl.min}
                      onClick={() => ctrl.set(Math.max(ctrl.min, ctrl.val - 1))}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Increase ${ctrl.label}`}
                      disabled={ctrl.val >= ctrl.max}
                      onClick={() => ctrl.set(Math.min(ctrl.max, ctrl.val + 1))}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <input
                  id={`slider-${ctrl.label}`}
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  value={ctrl.val}
                  onChange={(e) => ctrl.set(Number(e.target.value))}
                  className="w-full cursor-pointer accent-blue-700 dark:accent-blue-400"
                />
              </div>
            ))}

            <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">Quick presets</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  { label: 'Carbon-12', p: 6, n: 6, e: 6 },
                  { label: 'Carbon-14', p: 6, n: 8, e: 6 },
                  { label: 'Na⁺ ion', p: 11, n: 12, e: 10 },
                  { label: 'Cl⁻ ion', p: 17, n: 18, e: 18 },
                  { label: 'O²⁻ ion', p: 8, n: 8, e: 10 },
                  { label: 'Mg²⁺ ion', p: 12, n: 12, e: 10 },
                ].map((pr) => (
                  <button
                    key={pr.label}
                    type="button"
                    onClick={() => loadBuilderPreset(pr.p, pr.n, pr.e)}
                    className="cursor-pointer whitespace-nowrap rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-800 dark:border-slate-700 dark:text-slate-200 dark:hover:border-blue-400"
                  >
                    {pr.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Inspect any element (1–118)
              </p>
              <ElementSearchInput
                onSelect={(picked) => {
                  if (picked.number <= 20) {
                    loadBuilderPreset(picked.number, picked.referenceIsotopeMass - picked.number, picked.number);
                  } else {
                    setHeavyInspectNumber(picked.number);
                  }
                }}
                clearOnSelect
                placeholder="Load element shell model…"
                label="Load any element into the shell inspector"
                className="mt-2"
              />
            </div>
          </div>
        </section>
      )}

      {/* ================= MODE 2: BONDING LAB ================= */}
      {mode === 'bonding' && (
        <section className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activePair.type === 'ionic'
                    ? 'Ionic electron transfer'
                    : activePair.type === 'covalent'
                      ? 'Covalent electron sharing'
                      : 'Noble gas pair — no reaction'}
                </p>
                <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                  {activePair.label}
                </h2>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                ΔEN: {activePair.deltaEN === null ? 'N/A' : activePair.deltaEN.toFixed(2)}
              </span>
            </div>

            {/* Interactive SVG Bonding Stage */}
            <div className="mt-4 rounded-md bg-slate-50 p-4 dark:bg-slate-950/70">
              {(() => {
                const startSep = 150;
                const endSep = activePair.type === 'covalent' ? 58 : activePair.type === 'ionic' ? 92 : 138;
                // He+Ne gently approach then bounce back
                const effT = activePair.type === 'none' ? Math.sin(t * Math.PI) * 0.45 : t;
                const halfSep = startSep - (startSep - endSep) * effT;
                const lx = 260 - halfSep;
                const rx = 260 + halfSep;
                const rVal = 54;
                const leftVal = leftAtom.shells[leftAtom.shells.length - 1];
                const rightVal = rightAtom.shells[rightAtom.shells.length - 1];
                const transferred = activePair.electronsTransferred ?? 0;
                const shared = activePair.sharedPairs ?? 0;

                const ionicFormed = activePair.type === 'ionic' && t > 0.72;
                const covFormed = activePair.type === 'covalent' && t > 0.65;

                return (
                  <svg
                    viewBox="0 0 520 260"
                    className="h-auto w-full"
                    role="img"
                    aria-label={`Bonding simulation of ${activePair.label} at ${Math.round(bondProgress)}% progress`}
                  >
                    {/* Valence shell rings (only outermost shell shown for clarity) */}
                    <circle
                      cx={lx}
                      cy="130"
                      r={rVal}
                      fill="none"
                      className="stroke-slate-400 dark:stroke-slate-500"
                      strokeWidth="1.8"
                      strokeDasharray={ionicFormed ? '4 4' : undefined}
                      opacity={ionicFormed ? 0.35 : 1}
                    />
                    <circle
                      cx={rx}
                      cy="130"
                      r={rVal}
                      fill="none"
                      className="stroke-slate-400 dark:stroke-slate-500"
                      strokeWidth="1.8"
                    />

                    {/* Electrostatic attraction dashed line for ionic */}
                    {ionicFormed && (
                      <line
                        x1={lx + 28}
                        y1="130"
                        x2={rx - 28}
                        y2="130"
                        className="stroke-blue-700 dark:stroke-blue-400"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                      />
                    )}

                    {/* Left atom core */}
                    <circle cx={lx} cy="130" r="24" className="fill-rose-600 dark:fill-rose-500" />
                    <text x={lx} y="135" textAnchor="middle" className="fill-white font-sans text-base font-bold">
                      {leftAtom.symbol}
                    </text>

                    {/* Right atom core */}
                    <circle cx={rx} cy="130" r="24" className="fill-emerald-700 dark:fill-emerald-600" />
                    <text x={rx} y="135" textAnchor="middle" className="fill-white font-sans text-base font-bold">
                      {rightAtom.symbol}
                    </text>

                    {/* Charge / polarity labels */}
                    {ionicFormed && (
                      <>
                        <text x={lx} y="62" textAnchor="middle" className="fill-rose-700 font-mono text-sm font-bold dark:fill-rose-300">
                          {leftAtom.symbol}{transferred === 1 ? '⁺' : '²⁺'}
                        </text>
                        <text x={rx} y="62" textAnchor="middle" className="fill-emerald-700 font-mono text-sm font-bold dark:fill-emerald-300">
                          {rightAtom.symbol}{transferred === 1 ? '⁻' : '²⁻'}
                        </text>
                      </>
                    )}
                    {covFormed && activePair.deltaEN !== null && activePair.deltaEN > 0.4 && (
                      <>
                        <text x={lx} y="62" textAnchor="middle" className="fill-blue-700 font-mono text-xs font-bold dark:fill-blue-300">
                          δ⁺ (less pull)
                        </text>
                        <text x={rx} y="62" textAnchor="middle" className="fill-blue-700 font-mono text-xs font-bold dark:fill-blue-300">
                          δ⁻ (stronger pull)
                        </text>
                      </>
                    )}

                    {/* Left stationary valence electrons */}
                    {Array.from({ length: Math.max(0, leftVal - transferred - shared) }).map((_, i, arr) => {
                      const span = Math.PI * 1.15;
                      const angle = Math.PI - span / 2 + (arr.length === 1 ? 0 : (i / (arr.length - 1)) * span);
                      return (
                        <circle
                          key={`lv-${i}`}
                          cx={lx + rVal * Math.cos(angle)}
                          cy={130 + rVal * Math.sin(angle)}
                          r="5"
                          className="fill-rose-700 stroke-white dark:fill-rose-300 dark:stroke-slate-950"
                          strokeWidth="1.2"
                        />
                      );
                    })}

                    {/* Right stationary valence electrons */}
                    {Array.from({ length: Math.max(0, rightVal - shared) }).map((_, i, arr) => {
                      const span = Math.PI * 1.35;
                      const angle = -span / 2 + (arr.length === 1 ? 0 : (i / (arr.length - 1)) * span);
                      return (
                        <circle
                          key={`rv-${i}`}
                          cx={rx + rVal * Math.cos(angle)}
                          cy={130 + rVal * Math.sin(angle)}
                          r="5"
                          className="fill-emerald-800 stroke-white dark:fill-emerald-300 dark:stroke-slate-950"
                          strokeWidth="1.2"
                        />
                      );
                    })}

                    {/* Transferred ionic electrons */}
                    {Array.from({ length: transferred }).map((_, i) => {
                      const startX = lx + rVal;
                      const endX = rx - rVal;
                      const ex = startX + (endX - startX) * t;
                      const arcY = -Math.sin(t * Math.PI) * 38;
                      const offsetY = transferred === 2 ? (i === 0 ? -12 : 12) : 0;
                      return (
                        <circle
                          key={`tr-${i}`}
                          cx={ex}
                          cy={130 + offsetY + arcY}
                          r="6"
                          className="fill-blue-700 stroke-white dark:fill-blue-400 dark:stroke-slate-950"
                          strokeWidth="1.5"
                        />
                      );
                    })}

                    {/* Shared covalent electron pairs */}
                    {Array.from({ length: shared }).map((_, i) => {
                      const polarShift = activePair.deltaEN && activePair.deltaEN > 0.4 ? 10 * t : 0;
                      const midX = 260 + polarShift;
                      const pairY = shared === 2 ? (i === 0 ? 114 : 146) : 130;
                      const leftStart = lx + rVal;
                      const rightStart = rx - rVal;
                      const ex1 = leftStart + (midX - 5 - leftStart) * t;
                      const ex2 = rightStart + (midX + 5 - rightStart) * t;
                      return (
                        <g key={`sh-${i}`}>
                          <circle cx={ex1} cy={pairY} r="5.5" className="fill-blue-700 stroke-white dark:fill-blue-400 dark:stroke-slate-950" strokeWidth="1.3" />
                          <circle cx={ex2} cy={pairY} r="5.5" className="fill-blue-700 stroke-white dark:fill-blue-400 dark:stroke-slate-950" strokeWidth="1.3" />
                        </g>
                      );
                    })}

                    <text x="260" y="232" textAnchor="middle" className="fill-slate-500 font-sans text-xs dark:fill-slate-400">
                      Only outermost (valence) shells shown · Progress: {Math.round(bondProgress)}%
                    </text>
                  </svg>
                );
              })()}
            </div>

            {/* Playback & Slider */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (bondProgress >= 100) setBondProgress(0);
                  setBondPlaying((p) => !p);
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-700 px-3.5 text-xs font-medium text-white hover:bg-blue-800 dark:bg-blue-600"
              >
                {bondPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" /> {bondProgress >= 100 ? 'Replay' : 'Animate bond'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBondPlaying(false);
                  setBondProgress(0);
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
              </button>
              <label className="flex flex-1 items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span className="sr-only">Bonding progress</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(bondProgress)}
                  onChange={(e) => {
                    setBondPlaying(false);
                    setBondProgress(Number(e.target.value));
                  }}
                  className="w-full cursor-pointer accent-blue-700 dark:accent-blue-400"
                />
                <span className="w-10 text-right font-mono tabular-nums">{Math.round(bondProgress)}%</span>
              </label>
            </div>
          </div>

          <div className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              Choose an atom pair
            </h3>
            <div className="space-y-1.5">
              {BONDING_SIM_PAIRS.map((pair) => (
                <button
                  key={pair.id}
                  type="button"
                  onClick={() => {
                    setPairId(pair.id);
                    setBondProgress(0);
                    setBondPlaying(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-md border px-3.5 py-2.5 text-left text-sm transition-colors ${
                    pairId === pair.id
                      ? 'border-blue-700 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/70 dark:text-white'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="font-mono font-semibold">{pair.label}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {pair.type === 'ionic' ? 'Ionic' : pair.type === 'covalent' ? 'Covalent' : 'Unreactive'}
                  </span>
                </button>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-4 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                {bondProgress < 55 ? 'Before bonding' : 'Outcome'}
              </p>
              <p className="mt-1">
                {bondProgress < 55 ? activePair.explanationStart : activePair.explanationEnd}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ================= MODE 3: REACTION CHAMBER ================= */}
      {mode === 'reaction' && (
        <section className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                {activeChamber.label}
              </h2>
              <span className="font-mono text-sm font-semibold text-blue-700 dark:text-blue-400">
                {activeChamber.equation}
              </span>
            </div>

            <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70">
              <svg
                viewBox="0 0 540 240"
                className="h-auto w-full"
                role="img"
                aria-label={`Stoichiometry vessel showing ${reacted ? 'products and leftover reactants' : 'starting reactant molecules'} for ${activeChamber.equation}`}
              >
                <rect
                  x="20"
                  y="24"
                  width="500"
                  height="190"
                  rx="10"
                  fill="none"
                  className="stroke-slate-300 dark:stroke-slate-700"
                  strokeWidth="2"
                />
                <text x="36" y="46" className="fill-slate-500 font-sans text-xs font-medium dark:fill-slate-400">
                  {reacted ? 'After reaction (solid = product, dashed = leftover)' : 'Before reaction (starting mixture)'}
                </text>

                {chamberTokens.map((tok, i) => {
                  const cols = 6;
                  const row = Math.floor(i / cols);
                  const col = i % cols;
                  const cx = 74 + col * 78;
                  const cy = 92 + row * 66;
                  return (
                    <g key={`tok-${i}`}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r="23"
                        fill={tok.color}
                        stroke={tok.kind === 'excess' ? '#64748b' : '#0f172a'}
                        strokeWidth={tok.kind === 'excess' ? '2' : '1.4'}
                        strokeDasharray={tok.kind === 'excess' ? '4 3' : undefined}
                        opacity={tok.kind === 'excess' ? 0.65 : 1}
                      />
                      <text
                        x={cx}
                        y={cy + 4}
                        textAnchor="middle"
                        fill={tok.text}
                        className="font-mono text-[11px] font-bold"
                      >
                        {tok.formula}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setReacted((r) => !r)}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800 dark:bg-blue-600"
              >
                {reacted ? 'Show starting mixture' : 'Run reaction'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCount1(activeChamber.r1.coeff * 2);
                  setCount2((activeChamber.r2?.coeff ?? 0) * 2);
                  setReacted(false);
                }}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset balanced
              </button>
            </div>
          </div>

          <div className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                Set starting molecules
              </h3>
              <label className="mt-2 block text-xs text-slate-600 dark:text-slate-300">
                <span className="sr-only">Select reaction</span>
                <select
                  value={chamberId}
                  onChange={(e) => {
                    const next = CHAMBER_REACTIONS.find((c) => c.id === e.target.value) ?? CHAMBER_REACTIONS[0];
                    setChamberId(next.id);
                    setCount1(next.r1.coeff * 2);
                    setCount2((next.r2?.coeff ?? 0) * 2);
                    setReacted(false);
                  }}
                  className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {CHAMBER_REACTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label} ({c.equation})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm">
                  <label htmlFor="r1-slider" className="font-medium text-slate-900 dark:text-white">
                    {activeChamber.r1.name} ({activeChamber.r1.formula})
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                    {count1} {count1 === 1 ? 'unit' : 'units'}
                  </span>
                </div>
                <input
                  id="r1-slider"
                  type="range"
                  min={1}
                  max={6}
                  value={count1}
                  onChange={(e) => {
                    setCount1(Number(e.target.value));
                    setReacted(false);
                  }}
                  className="mt-1.5 w-full cursor-pointer accent-blue-700 dark:accent-blue-400"
                />
              </div>

              {activeChamber.r2 && (
                <div>
                  <div className="flex justify-between text-sm">
                    <label htmlFor="r2-slider" className="font-medium text-slate-900 dark:text-white">
                      {activeChamber.r2.name} ({activeChamber.r2.formula})
                    </label>
                    <span className="font-mono font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                      {count2} {count2 === 1 ? 'unit' : 'units'}
                    </span>
                  </div>
                  <input
                    id="r2-slider"
                    type="range"
                    min={1}
                    max={6}
                    value={count2}
                    onChange={(e) => {
                      setCount2(Number(e.target.value));
                      setReacted(false);
                    }}
                    className="mt-1.5 w-full cursor-pointer accent-blue-700 dark:accent-blue-400"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2.5 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                Stoichiometric outcome
              </h4>
              <p className="text-xs font-medium text-blue-800 dark:text-blue-300">
                {stoich.limiting}
              </p>
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Products formed</dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {stoich.made1} {activeChamber.p1.formula}
                    {activeChamber.p2 ? ` · ${stoich.made2} ${activeChamber.p2.formula}` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Leftover reactants</dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {stoich.left1 === 0 && stoich.left2 === 0
                      ? 'None'
                      : [
                          stoich.left1 > 0 ? `${stoich.left1} ${activeChamber.r1.formula}` : null,
                          activeChamber.r2 && stoich.left2 > 0 ? `${stoich.left2} ${activeChamber.r2.formula}` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                  </dd>
                </div>
              </dl>
              <p className="pt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Illustrates ideal stoichiometric counting only (100% yield, ignoring activation energy, temperature, and catalysts).
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ================= MODE 4: PHASE & TEMPERATURE ================= */}
      {mode === 'phase' && (
        <section className="mt-6 space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <label htmlFor="temp-slider" className="text-sm font-semibold text-slate-900 dark:text-white">
                  Temperature ({temperatureUnitSymbol(settings.temperatureUnit)})
                </label>
                <p className="mt-0.5 font-mono text-3xl font-bold tabular-nums text-blue-700 dark:text-blue-400">
                  {formatTemperature(tempK, settings.temperatureUnit, 0)}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Liquid N₂ (77 K)', k: 77 },
                  { label: 'Water freezes (273 K)', k: 273 },
                  { label: 'Room temp (298 K)', k: 298 },
                  { label: 'Body temp (310 K)', k: 310 },
                  { label: '1000 K', k: 1000 },
                  { label: '3000 K', k: 3000 },
                  { label: '4000 K', k: 4000 },
                ].map((pt) => (
                  <button
                    key={pt.k}
                    type="button"
                    onClick={() => setTempK(pt.k)}
                    className="cursor-pointer whitespace-nowrap rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:text-slate-200"
                  >
                    {pt.label}
                  </button>
                ))}
              </div>
            </div>

            <input
              id="temp-slider"
              type="range"
              min={0}
              max={6000}
              step={1}
              value={tempK}
              onChange={(e) => setTempK(Number(e.target.value))}
              className="mt-4 w-full cursor-pointer accent-blue-700 dark:accent-blue-400"
            />
            <div className="mt-1 flex justify-between font-mono text-[11px] tabular-nums text-slate-400">
              <span>{formatTemperature(0, settings.temperatureUnit, 0)}</span>
              <span>{formatTemperature(2000, settings.temperatureUnit, 0)}</span>
              <span>{formatTemperature(4000, settings.temperatureUnit, 0)}</span>
              <span>{formatTemperature(6000, settings.temperatureUnit, 0)}</span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Element sets:</span>
              {PHASE_PRESETS.map((pr) => (
                <button
                  key={pr.label}
                  type="button"
                  onClick={() => setPhaseNumbers(pr.numbers)}
                  className="cursor-pointer whitespace-nowrap rounded border border-slate-200 px-2.5 py-1 text-xs text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:text-slate-200"
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {phaseNumbers.map((num, slotIdx) => {
              const el = getElement(num);
              const phase = getPhaseAtTemperature(el, tempK);
              const phaseColor =
                phase === 'Solid'
                  ? 'text-slate-900 dark:text-slate-100'
                  : phase === 'Liquid'
                    ? 'text-blue-700 dark:text-blue-300'
                    : phase === 'Gas'
                      ? 'text-amber-700 dark:text-amber-300'
                      : 'text-slate-500';
              const animClass =
                phase === 'Solid'
                  ? 'particle-solid'
                  : phase === 'Liquid'
                    ? 'particle-liquid'
                    : phase === 'Gas'
                      ? 'particle-gas'
                      : '';

              return (
                <div
                  key={`${slotIdx}-${num}`}
                  className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                        {el.name} ({el.symbol})
                      </h3>
                      <p className={`text-sm font-semibold ${phaseColor}`}>
                        State: {phase === 'Unknown' ? 'Unestablished' : phase}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenElement(el.number)}
                      className="cursor-pointer text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                    >
                      Profile
                    </button>
                  </div>

                  {/* Animated Particle Container */}
                  <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/80">
                    <svg
                      viewBox="0 0 220 150"
                      className="h-auto w-full"
                      role="img"
                      aria-label={`${el.name} particle model at ${formatTemperature(tempK, settings.temperatureUnit, 0)}: ${phase}`}
                    >
                      {phase === 'Unknown' ? (
                        <text x="110" y="78" textAnchor="middle" className="fill-slate-400 font-sans text-xs">
                          Phase transitions not established
                        </text>
                      ) : (
                        Array.from({ length: 16 }).map((_, i) => {
                          const row = Math.floor(i / 4);
                          const col = i % 4;
                          let cx = 68 + col * 28;
                          let cy = 44 + row * 24;
                          if (phase === 'Solid') {
                            cx = 74 + col * 24;
                            cy = 62 + row * 20;
                          } else if (phase === 'Liquid') {
                            cx = 46 + col * 42 + (row % 2) * 14;
                            cy = 82 + row * 17;
                          } else if (phase === 'Gas') {
                            cx = 38 + ((i * 53) % 148);
                            cy = 28 + ((i * 37) % 98);
                          }
                          return (
                            <circle
                              key={i}
                              cx={cx}
                              cy={cy}
                              r="7"
                              className={`${animClass} ${
                                phase === 'Solid'
                                  ? 'fill-slate-700 dark:fill-slate-300'
                                  : phase === 'Liquid'
                                    ? 'fill-blue-600 dark:fill-blue-400'
                                    : 'fill-amber-600 dark:fill-amber-400'
                              }`}
                            />
                          );
                        })
                      )}
                    </svg>
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Melting point</dt>
                      <dd className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                        {formatTemperature(el.meltingPointK, settings.temperatureUnit, 0)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Boiling point</dt>
                      <dd className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                        {formatTemperature(el.boilingPointK, settings.temperatureUnit, 0)}
                      </dd>
                    </div>
                  </dl>

                  <ElementSearchInput
                    onSelect={(picked) => {
                      const next = [...phaseNumbers];
                      next[slotIdx] = picked.number;
                      setPhaseNumbers(next);
                    }}
                    clearOnSelect
                    placeholder="Swap element…"
                    label={`Swap element in slot ${slotIdx + 1}`}
                    className="mt-3"
                  />
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Assumes standard atmospheric pressure (101.3 kPa). Elements such as helium (does not freeze at 101.3 kPa) and carbon (sublimes near 3,915 K) show notes inside their full profiles.
          </p>
        </section>
      )}
    </div>
  );
}
