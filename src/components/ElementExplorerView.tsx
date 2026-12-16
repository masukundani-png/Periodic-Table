import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Info,
  Pause,
  Play,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { APPLICATIONS } from '../data/applications';
import { APPLICATION_SECTORS, CATEGORY_MAP, SHELL_NAMES } from '../data/categories';
import { getElement } from '../data/elements';
import { REACTIONS } from '../data/reactions';
import type { DetailLevel, HazardLevel, UserSettings } from '../types/chemistry';
import {
  formatDensity,
  formatTemperature,
  getHazardTextClass,
  toSuperscript,
} from '../utils/chemistry';
import BohrAtomSvg from './BohrAtomSvg';
import ElementSearchInput from './ElementSearchInput';

interface ElementExplorerViewProps {
  atomicNumber: number;
  settings: UserSettings;
  isCompared: boolean;
  onSelectElement: (atomicNumber: number) => void;
  onBackToTable: () => void;
  onToggleCompare: (atomicNumber: number) => void;
  onOpenInSimulator: (atomicNumber: number) => void;
  onOpenReaction: (reactionId: string) => void;
  onOpenSafety: () => void;
  onOpenApplications: () => void;
}

function HazardGlyph({ level }: { level: HazardLevel }) {
  const cls = `h-4 w-4 shrink-0 ${getHazardTextClass(level)}`;
  if (level === 'Low') return <ShieldCheck className={cls} aria-hidden="true" />;
  if (level === 'Moderate') return <Info className={cls} aria-hidden="true" />;
  if (level === 'High') return <AlertTriangle className={cls} aria-hidden="true" />;
  return <AlertOctagon className={cls} aria-hidden="true" />;
}

export default function ElementExplorerView({
  atomicNumber,
  settings,
  isCompared,
  onSelectElement,
  onBackToTable,
  onToggleCompare,
  onOpenInSimulator,
  onOpenReaction,
  onOpenSafety,
  onOpenApplications,
}: ElementExplorerViewProps) {
  const el = getElement(atomicNumber);
  const cat = CATEGORY_MAP[el.category];
  const prevEl = el.number > 1 ? getElement(el.number - 1) : null;
  const nextEl = el.number < 118 ? getElement(el.number + 1) : null;

  const [detailLevel, setDetailLevel] = useState<DetailLevel>(settings.defaultDetailLevel);
  const [animateOrbits, setAnimateOrbits] = useState(!settings.reduceMotion);
  const [activeShell, setActiveShell] = useState<number | null>(null);

  useEffect(() => {
    setDetailLevel(settings.defaultDetailLevel);
  }, [settings.defaultDetailLevel]);

  useEffect(() => {
    setAnimateOrbits(!settings.reduceMotion);
  }, [settings.reduceMotion]);

  useEffect(() => {
    setActiveShell(null);
  }, [atomicNumber]);

  const protons = el.number;
  const electrons = el.number;
  const neutrons = el.referenceIsotopeMass - el.number;
  const outerShellCount = el.shells[el.shells.length - 1];

  const relatedApplications = useMemo(
    () => APPLICATIONS.filter((app) => app.elements.includes(el.number)),
    [el.number],
  );

  const relatedReactions = useMemo(
    () => REACTIONS.filter((rx) => rx.elements.includes(el.number)),
    [el.number],
  );

  const sectorLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of APPLICATION_SECTORS) map[s.id] = s.label;
    return map;
  }, []);

  const properties: { label: string; value: string; note?: string; muted?: boolean }[] = [
    { label: 'Atomic number (Z)', value: String(el.number) },
    {
      label: 'Standard atomic weight',
      value: el.atomicMassDisplay.startsWith('[') ? `${el.atomicMassDisplay} u` : `${el.atomicMassDisplay} u`,
      note: el.massQualifier,
    },
    { label: 'Classification', value: cat.shortLabel },
    {
      label: 'Position',
      value: `${el.group ? `Group ${el.group}` : 'f-block'} · Period ${el.period} · ${el.block}-block`,
    },
    {
      label: 'Physical state (25 °C, 100 kPa)',
      value: el.phase === 'Unknown' ? 'Not confirmed in bulk' : el.phase,
      muted: el.phase === 'Unknown',
    },
    {
      label: 'Melting point',
      value: formatTemperature(el.meltingPointK, settings.temperatureUnit, 2),
      note: el.meltingPointNote,
      muted: el.meltingPointK === null,
    },
    {
      label: 'Boiling point',
      value: formatTemperature(el.boilingPointK, settings.temperatureUnit, 2),
      muted: el.boilingPointK === null,
    },
    {
      label: 'Density',
      value: formatDensity(el),
      note: el.densityNote,
      muted: el.density === null,
    },
    {
      label: 'Electronegativity (Pauling)',
      value: el.electronegativity === null ? 'Not applicable / established' : el.electronegativity.toFixed(2),
      muted: el.electronegativity === null,
    },
    {
      label: 'First ionisation energy',
      value: el.ionisationEnergy === null ? 'Not established' : `${el.ionisationEnergy.toLocaleString()} kJ/mol`,
      muted: el.ionisationEnergy === null,
    },
    {
      label: 'Electron affinity',
      value: el.electronAffinity === null ? 'Not established / ≤ 0' : `${el.electronAffinity} kJ/mol`,
      note: el.electronAffinity !== null ? 'Energy released on adding 1 e⁻' : 'No stable exothermic attachment established',
      muted: el.electronAffinity === null,
    },
    {
      label: 'Atomic radius',
      value: el.atomicRadius === null ? 'Not established' : `${el.atomicRadius} pm`,
      note: el.atomicRadius !== null ? `${el.radiusType} radius` : undefined,
      muted: el.atomicRadius === null,
    },
    {
      label: 'Electron configuration',
      value: el.electronConfig,
    },
    {
      label: 'Common oxidation states',
      value: el.oxidationStates,
      muted: el.oxidationStates === 'Not established',
    },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      {/* Top Utility & Navigation Bar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToTable}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm font-medium text-slate-700 transition-colors hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Periodic table
          </button>

          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">|</span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!prevEl}
              onClick={() => prevEl && onSelectElement(prevEl.number)}
              className="inline-flex h-9 cursor-pointer items-center gap-1 whitespace-nowrap rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {prevEl ? `${prevEl.number} ${prevEl.symbol}` : 'Start'}
            </button>
            <button
              type="button"
              disabled={!nextEl}
              onClick={() => nextEl && onSelectElement(nextEl.number)}
              className="inline-flex h-9 cursor-pointer items-center gap-1 whitespace-nowrap rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {nextEl ? `${nextEl.number} ${nextEl.symbol}` : 'End'}
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <ElementSearchInput
            onSelect={(picked) => onSelectElement(picked.number)}
            clearOnSelect
            placeholder="Jump to another element…"
            label="Jump to another element"
            className="w-full sm:w-64"
          />
          <button
            type="button"
            onClick={() => onToggleCompare(el.number)}
            aria-pressed={isCompared}
            className={`inline-flex h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border px-3.5 text-sm font-medium transition-colors ${
              isCompared
                ? 'border-blue-700 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/70 dark:text-blue-100'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {isCompared ? <Check className="h-4 w-4" aria-hidden="true" /> : <Scale className="h-4 w-4" aria-hidden="true" />}
            {isCompared ? 'In compare' : 'Compare'}
          </button>
          <button
            type="button"
            onClick={() => onOpenInSimulator(el.number)}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-700 px-3.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
            Simulator
          </button>
        </div>
      </div>

      {/* Hero Split: Profile & Two-Layer Explanation | Interactive Bohr Shell Model */}
      <section className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="flex items-start gap-5">
              <div
                className={`flex h-28 w-28 shrink-0 flex-col justify-between rounded-lg border p-3 sm:h-32 sm:w-32 ${cat.tileClass}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-medium tabular-nums">{el.number}</span>
                  <span className="text-sm opacity-80" aria-hidden="true">{cat.glyph}</span>
                </div>
                <span className="text-center font-sans text-4xl font-bold leading-none sm:text-5xl">
                  {el.symbol}
                </span>
                <span className="truncate text-center font-mono text-xs tabular-nums opacity-85">
                  {el.atomicMassDisplay}
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {cat.shortLabel}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {el.group ? `Group ${el.group}` : 'f-block'}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  Period {el.period}
                  {el.isRadioactive && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="font-medium text-orange-700 dark:text-orange-300">Radioactive</span>
                    </>
                  )}
                </p>
                <h1 className="mt-1 font-display text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
                  {el.name}
                </h1>
                <p className="mt-2 font-mono text-sm tabular-nums text-slate-600 dark:text-slate-300">
                  {el.atomicMassDisplay} u
                  <span className="mx-2 text-slate-300 dark:text-slate-600" aria-hidden="true">/</span>
                  {el.phase === 'Unknown' ? 'State unconfirmed in bulk' : `${el.phase} at 25 °C`}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {el.massQualifier}
                </p>
              </div>
            </div>

            {/* Two-Layer Explanation Toggle */}
            <div className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Explanation depth
                </span>
                <div
                  role="tablist"
                  aria-label="Explanation depth"
                  className="inline-flex items-center gap-0.5 rounded-md bg-slate-100 p-1 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={detailLevel === 'simple'}
                    onClick={() => setDetailLevel('simple')}
                    className={`cursor-pointer whitespace-nowrap rounded px-3.5 py-1.5 text-sm font-medium transition-colors ${
                      detailLevel === 'simple'
                        ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    Simple guide
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={detailLevel === 'scientific'}
                    onClick={() => setDetailLevel('scientific')}
                    className={`cursor-pointer whitespace-nowrap rounded px-3.5 py-1.5 text-sm font-medium transition-colors ${
                      detailLevel === 'scientific'
                        ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    Scientific detail
                  </button>
                </div>
              </div>

              {detailLevel === 'simple' ? (
                <div className="mt-5 max-w-2xl space-y-4 text-base leading-relaxed text-slate-700 dark:text-slate-200">
                  <p className="text-lg font-medium text-slate-900 dark:text-white">
                    {el.simpleSummary}
                  </p>
                  <div>
                    <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Why it matters
                    </h2>
                    <p className="mt-1">{el.simpleWhyItMatters}</p>
                  </div>
                  <div>
                    <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Inside a neutral {el.name.toLowerCase()} atom ({toSuperscript(el.referenceIsotopeMass)}{el.symbol})
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      Its nucleus contains{' '}
                      <strong className="font-semibold text-slate-900 dark:text-white">{protons} {protons === 1 ? 'proton' : 'protons'}</strong>{' '}
                      and{' '}
                      <strong className="font-semibold text-slate-900 dark:text-white">{neutrons} {neutrons === 1 ? 'neutron' : 'neutrons'}</strong>, surrounded by{' '}
                      <strong className="font-semibold text-slate-900 dark:text-white">{electrons} {electrons === 1 ? 'electron' : 'electrons'}</strong>{' '}
                      arranged across {el.shells.length} {el.shells.length === 1 ? 'shell' : 'shells'} ({outerShellCount} in the outermost shell).
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-5 max-w-2xl space-y-4 text-base leading-relaxed text-slate-700 dark:text-slate-200">
                  <p>{el.scientificSummary}</p>
                  <dl className="grid grid-cols-1 gap-3 pt-1 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">Ground-state configuration</dt>
                      <dd className="mt-0.5 font-mono font-medium text-slate-950 dark:text-white">
                        {el.electronConfig}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">Common oxidation states</dt>
                      <dd className="mt-0.5 font-mono font-medium text-slate-950 dark:text-white">
                        {el.oxidationStates}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-slate-500 dark:text-slate-400">Category context</dt>
                      <dd className="mt-0.5 text-slate-600 dark:text-slate-300">{cat.description}</dd>
                    </div>
                  </dl>
                </div>
              )}
            </div>
          </div>

          {/* Quick Numeric Strip (4 tabular figures) */}
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-4 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Protons</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-950 dark:text-white">
                {protons}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Neutrons ({toSuperscript(el.referenceIsotopeMass)}{el.symbol})</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-950 dark:text-white">
                {neutrons}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Electrons</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-950 dark:text-white">
                {electrons}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Outermost shell</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-950 dark:text-white">
                {outerShellCount} e⁻
              </p>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{el.isotopeNote}</p>
        </div>

        {/* Right Column: Interactive Atomic Structure Visualisation */}
        <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                Atomic structure
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Electron shells: <span className="font-mono">{el.shells.join(', ')}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAnimateOrbits((prev) => !prev)}
              aria-pressed={!animateOrbits}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {animateOrbits ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" /> Animate
                </>
              )}
            </button>
          </div>

          <div className="my-4 flex flex-1 items-center justify-center">
            <BohrAtomSvg
              symbol={el.symbol}
              protons={protons}
              neutrons={neutrons}
              shells={el.shells}
              size={290}
              animated={animateOrbits && !settings.reduceMotion}
              activeShell={activeShell}
              onShellSelect={setActiveShell}
            />
          </div>

          <div>
            {/* Interactive shell readout buttons */}
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Inspect electron shells">
              {el.shells.map((count, idx) => {
                const isSelected = activeShell === idx;
                const isOuter = idx === el.shells.length - 1;
                const maxCap = 2 * (idx + 1) * (idx + 1);
                return (
                  <button
                    key={SHELL_NAMES[idx] ?? idx}
                    type="button"
                    onClick={() => setActiveShell(isSelected ? null : idx)}
                    onMouseEnter={() => setActiveShell(idx)}
                    onMouseLeave={() => setActiveShell(null)}
                    className={`cursor-pointer rounded border px-2 py-1 font-mono text-xs tabular-nums transition-colors ${
                      isSelected
                        ? 'border-blue-700 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/70 dark:text-blue-100'
                        : isOuter
                          ? 'border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white'
                          : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {SHELL_NAMES[idx] ?? `n=${idx + 1}`}: {count}
                    <span className="sr-only"> of {maxCap} maximum capacity</span>
                  </button>
                );
              })}
            </div>

            <p className="mt-2.5 min-h-[1.25rem] text-xs text-slate-600 dark:text-slate-400">
              {activeShell !== null
                ? `Shell ${SHELL_NAMES[activeShell] ?? activeShell + 1} (n = ${activeShell + 1}): holds ${el.shells[activeShell]} of ${2 * (activeShell + 1) ** 2} theoretical maximum electrons.`
                : 'Blue dots mark the outermost occupied shell. Select any shell ring or label to inspect its count.'}
            </p>

            <p className="mt-3 border-t border-slate-200 pt-3 text-[11px] leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Simplified 2D Bohr model for counting electrons per shell (not drawn to scale). Actual electrons occupy 3D quantum-mechanical probability orbitals.
            </p>
          </div>
        </div>
      </section>

      {/* Physical & Atomic Properties Table */}
      <section className="mt-14">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
              Physical and atomic properties
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Reference values with units and measurement qualifiers. Missing entries indicate unestablished data.
            </p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 border-t border-slate-200 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800">
          {properties.map((prop) => (
            <div
              key={prop.label}
              className="border-b border-slate-200 py-4 sm:pr-6 dark:border-slate-800"
            >
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">{prop.label}</dt>
              <dd
                className={`mt-1 font-mono text-sm font-semibold tabular-nums ${
                  prop.muted
                    ? 'font-normal italic text-slate-500 dark:text-slate-400'
                    : 'text-slate-950 dark:text-white'
                }`}
              >
                {prop.value}
              </dd>
              {prop.note && (
                <p className="mt-1 text-xs leading-snug text-slate-500 dark:text-slate-400">
                  {prop.note}
                </p>
              )}
            </div>
          ))}
        </dl>
      </section>

      {/* Discovery, Occurrence, Applications & Safety */}
      <section className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div className="space-y-8">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Discovery and history
            </h2>
            <dl className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-200 pt-3 sm:grid-cols-2 dark:border-slate-800">
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Credited discovery</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {el.discoveredBy}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Year</dt>
                <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {el.yearDiscovered}
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Natural occurrence
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {el.occurrence}
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Common applications
            </h2>
            <ul className="mt-3 space-y-2 border-t border-slate-200 pt-3 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
              {el.uses.map((use) => (
                <li key={use} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-blue-700 dark:bg-blue-400" aria-hidden="true" />
                  <span>{use}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Safety Summary */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Safety considerations
            </h2>
            <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${getHazardTextClass(el.safety.level)}`}>
              <HazardGlyph level={el.safety.level} />
              {el.safety.level} hazard (elemental)
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {el.safety.summary}
          </p>

          <div className="mt-5">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              Key considerations
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
              {el.safety.keyHazards.map((hz) => (
                <li key={hz} className="flex items-start gap-2">
                  <span className="text-slate-400" aria-hidden="true">—</span>
                  <span>{hz}</span>
                </li>
              ))}
            </ul>
          </div>

          {el.safety.elementVsCompoundNote && (
            <div className="mt-5 rounded-md bg-slate-50 p-4 dark:bg-slate-950/70">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                Element vs. compound distinction
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {el.safety.elementVsCompoundNote}
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span>Always consult a substance-specific Safety Data Sheet (SDS) before handling chemicals.</span>
            <button
              type="button"
              onClick={onOpenSafety}
              className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
            >
              Safety Centre <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Related Applications & Reactions */}
      {(relatedApplications.length > 0 || relatedReactions.length > 0) && (
        <section className="mt-14 border-t border-slate-200 pt-10 dark:border-slate-800">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            Featured across Element Explorer
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {relatedApplications.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Real-world application spotlights
                </h3>
                <div className="mt-3 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {relatedApplications.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={onOpenApplications}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left transition-colors hover:text-blue-700 dark:hover:text-blue-400"
                    >
                      <span>
                        <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                          {app.title}
                        </span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400">
                          {sectorLabels[app.sector] ?? app.sector}
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {relatedReactions.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Example chemical reactions
                </h3>
                <div className="mt-3 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {relatedReactions.map((rx) => (
                    <button
                      key={rx.id}
                      type="button"
                      onClick={() => onOpenReaction(rx.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left transition-colors hover:text-blue-700 dark:hover:text-blue-400"
                    >
                      <span>
                        <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                          {rx.title}
                        </span>
                        <span className="block font-mono text-xs text-slate-500 dark:text-slate-400">
                          {rx.equation}
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Source Attribution */}
      <p className="mt-10 text-xs text-slate-500 dark:text-slate-400">
        Reference sources: {el.source}. Standard reference conditions: 298.15 K (25 °C), 100 kPa unless otherwise qualified.
      </p>
    </div>
  );
}
