import {
  AlertTriangle,
  ArrowRight,
  Atom,
  Check,
  CheckCircle2,
  FlaskConical,
  Globe,
  Layers,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { ELEMENTS, getElement } from '../data/elements';
import type {
  AppView,
  ElementCategory,
  ElementData,
  PhysicalState,
  QuizTopic,
  TrendMetric,
  UserProgress,
  UserSettings,
} from '../types/chemistry';
import { formatTemperature, searchElements } from '../utils/chemistry';
import ElementSearchInput from './ElementSearchInput';

interface PeriodicTableViewProps {
  settings: UserSettings;
  progress: UserProgress;
  compareList: number[];
  onToggleCompare: (atomicNumber: number) => void;
  onOpenElement: (atomicNumber: number) => void;
  onNavigate: (view: AppView) => void;
  onOpenTrend: (metric: TrendMetric) => void;
  onOpenReaction: (reactionId: string) => void;
  onOpenQuiz: (topic: QuizTopic | 'all') => void;
}

const COL_START_CLASS: Record<number, string> = {
  1: 'col-start-2',
  2: 'col-start-3',
  3: 'col-start-4',
  4: 'col-start-5',
  5: 'col-start-6',
  6: 'col-start-7',
  7: 'col-start-8',
  8: 'col-start-9',
  9: 'col-start-10',
  10: 'col-start-11',
  11: 'col-start-12',
  12: 'col-start-13',
  13: 'col-start-14',
  14: 'col-start-15',
  15: 'col-start-16',
  16: 'col-start-17',
  17: 'col-start-18',
  18: 'col-start-19',
};

const ROW_START_CLASS: Record<number, string> = {
  1: 'row-start-2',
  2: 'row-start-3',
  3: 'row-start-4',
  4: 'row-start-5',
  5: 'row-start-6',
  6: 'row-start-7',
  7: 'row-start-8',
  9: 'row-start-10',
  10: 'row-start-11',
};

const STATE_OPTIONS: { value: PhysicalState | 'All'; label: string }[] = [
  { value: 'All', label: 'All states' },
  { value: 'Solid', label: 'Solid' },
  { value: 'Liquid', label: 'Liquid' },
  { value: 'Gas', label: 'Gas' },
  { value: 'Unknown', label: 'Unknown' },
];

export default function PeriodicTableView({
  settings,
  progress,
  compareList,
  onToggleCompare,
  onOpenElement,
  onNavigate,
  onOpenTrend,
  onOpenReaction,
  onOpenQuiz,
}: PeriodicTableViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ElementCategory | 'all'>('all');
  const [activeState, setActiveState] = useState<PhysicalState | 'All'>('All');
  const [compareMode, setCompareMode] = useState(false);
  const [mobileLayout, setMobileLayout] = useState<'table' | 'list'>('table');
  const [listSort, setListSort] = useState<'number' | 'name' | 'mass'>('number');
  const [spotlightNumber, setSpotlightNumber] = useState<number>(progress.lastElementNumber || 8);

  const matchingNumbers = useMemo(() => {
    const queryHits = searchQuery.trim()
      ? new Set(searchElements(ELEMENTS, searchQuery).map((e) => e.number))
      : null;

    const set = new Set<number>();
    for (const el of ELEMENTS) {
      if (queryHits && !queryHits.has(el.number)) continue;
      if (activeCategory !== 'all' && el.category !== activeCategory) continue;
      if (activeState !== 'All' && el.phase !== activeState) continue;
      set.add(el.number);
    }
    return set;
  }, [searchQuery, activeCategory, activeState]);

  const hasActiveFilter =
    searchQuery.trim().length > 0 || activeCategory !== 'all' || activeState !== 'All';

  const categoryCounts = useMemo(() => {
    const counts = {} as Record<ElementCategory, number>;
    for (const cat of CATEGORIES) counts[cat.id] = 0;
    for (const el of ELEMENTS) counts[el.category] += 1;
    return counts;
  }, []);

  const filteredList = useMemo(() => {
    const base = ELEMENTS.filter((el) => matchingNumbers.has(el.number));
    if (listSort === 'name') return [...base].sort((a, b) => a.name.localeCompare(b.name));
    if (listSort === 'mass') return [...base].sort((a, b) => a.atomicMass - b.atomicMass);
    return base;
  }, [matchingNumbers, listSort]);

  const spotlightEl = getElement(spotlightNumber);
  const spotlightCat = CATEGORY_MAP[spotlightEl.category];
  const compareSet = useMemo(() => new Set(compareList), [compareList]);

  const lastElement = getElement(progress.lastElementNumber || 8);
  const averageScore = useMemo(() => {
    if (progress.quizAttempts.length === 0) return null;
    const sum = progress.quizAttempts.reduce((acc, a) => acc + (a.score / a.total) * 100, 0);
    return Math.round(sum / progress.quizAttempts.length);
  }, [progress.quizAttempts]);

  function handleTileClick(el: ElementData) {
    if (compareMode) {
      onToggleCompare(el.number);
      setSpotlightNumber(el.number);
    } else {
      onOpenElement(el.number);
    }
  }

  function clearFilters() {
    setSearchQuery('');
    setActiveCategory('all');
    setActiveState('All');
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      {/* Compact Home Hero + Instant Search */}
      <section className="flex flex-col gap-5 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            Understand chemistry, element by element.
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
            Select any of the 118 elements to inspect plain-language guides, scientific properties, atomic structure, and everyday uses.
          </p>
        </div>

        <ElementSearchInput
          value={searchQuery}
          onValueChange={setSearchQuery}
          onSelect={(el) => {
            setSpotlightNumber(el.number);
            if (compareMode) {
              onToggleCompare(el.number);
            } else {
              onOpenElement(el.number);
            }
          }}
          className="w-full lg:w-[26rem]"
          label="Search the periodic table by element name, symbol, or atomic number"
        />
      </section>

      {/* Periodic Table Workspace Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-3 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          {/* State filter segmented control */}
          <div
            role="group"
            aria-label="Filter by physical state at 25 °C"
            className="inline-flex flex-wrap items-center gap-0.5 rounded-md bg-slate-100 p-1 dark:bg-slate-900"
          >
            {STATE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setActiveState(opt.value)}
                aria-pressed={activeState === opt.value}
                className={`cursor-pointer whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeState === opt.value
                    ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {hasActiveFilter && (
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-mono tabular-nums">
                {matchingNumbers.size} of 118 shown
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={clearFilters}
                className="cursor-pointer font-medium text-blue-700 underline underline-offset-2 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              >
                Reset
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mobile/tablet Table vs List toggle */}
          <div
            role="group"
            aria-label="Layout view"
            className="inline-flex items-center gap-0.5 rounded-md bg-slate-100 p-1 lg:hidden dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => setMobileLayout('table')}
              aria-pressed={mobileLayout === 'table'}
              className={`cursor-pointer whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                mobileLayout === 'table'
                  ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Table
            </button>
            <button
              type="button"
              onClick={() => setMobileLayout('list')}
              aria-pressed={mobileLayout === 'list'}
              className={`cursor-pointer whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                mobileLayout === 'list'
                  ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              List
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCompareMode((prev) => !prev)}
            aria-pressed={compareMode}
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border px-3 text-xs font-medium transition-colors ${
              compareMode
                ? 'border-blue-700 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/70 dark:text-blue-100'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            {compareMode ? `Select to compare (${compareList.length}/4)` : 'Compare mode'}
          </button>

          {compareList.length >= 2 && (
            <button
              type="button"
              onClick={() => onNavigate('compare')}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-700 px-3 text-xs font-medium text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              Compare {compareList.length}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('trends')}
            className="hidden h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:inline-flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            Trend map
          </button>
        </div>
      </div>

      {compareMode && (
        <p className="mt-2.5 text-xs text-blue-800 dark:text-blue-300">
          Compare mode is active. Click any two to four element tiles to add or remove them, then choose &ldquo;Compare&rdquo;.
        </p>
      )}

      {/* Full 18-Column Interactive Periodic Table */}
      <section
        aria-label="Interactive periodic table of the elements"
        className={`mt-4 ${mobileLayout === 'list' ? 'hidden lg:block' : 'block'}`}
      >
        <div className="overflow-x-auto pb-2">
          <div className="periodic-grid min-w-[1060px]">
            {/* Group numbers 1..18 */}
            {Array.from({ length: 18 }, (_, i) => i + 1).map((g) => (
              <div
                key={`group-${g}`}
                className={`${COL_START_CLASS[g]} row-start-1 pb-1 text-center font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500`}
                aria-hidden="true"
              >
                {g}
              </div>
            ))}

            {/* Period labels 1..7 */}
            {Array.from({ length: 7 }, (_, i) => i + 1).map((p) => (
              <div
                key={`period-${p}`}
                className={`col-start-1 ${ROW_START_CLASS[p]} flex items-center justify-center font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500`}
                aria-hidden="true"
              >
                {p}
              </div>
            ))}

            {/* Central Specimen Spotlight (rows 1–3, cols 3–12) */}
            <div className="col-start-4 col-end-14 row-start-2 row-end-5 flex items-center px-3 py-1">
              <div className="flex h-full w-full items-center gap-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
                <div
                  className={`flex h-24 w-24 shrink-0 flex-col justify-between rounded-md border p-2.5 xl:h-28 xl:w-28 ${spotlightCat.tileClass}`}
                >
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-xs font-medium tabular-nums">
                      {spotlightEl.number}
                    </span>
                    <span className="text-xs opacity-75" aria-hidden="true">
                      {spotlightCat.glyph}
                    </span>
                  </div>
                  <div className="text-center font-sans text-3xl font-bold leading-none xl:text-4xl">
                    {spotlightEl.symbol}
                  </div>
                  <div className="truncate text-center font-mono text-[10px] tabular-nums opacity-85">
                    {spotlightEl.atomicMassDisplay}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display truncate text-xl font-bold text-slate-950 dark:text-white">
                      {spotlightEl.name}
                    </h2>
                    <button
                      type="button"
                      onClick={() => onOpenElement(spotlightEl.number)}
                      className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      Open profile
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {spotlightCat.shortLabel}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {spotlightEl.group ? `Group ${spotlightEl.group}` : 'f-block'}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    Period {spotlightEl.period}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {spotlightEl.phase}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-mono">{spotlightEl.shells.join(', ')}</span>
                  </p>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-700 xl:text-sm dark:text-slate-300">
                    {spotlightEl.simpleSummary}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
                    <span>
                      Melt:{' '}
                      <strong className="font-medium text-slate-900 dark:text-slate-200">
                        {spotlightEl.meltingPointK === null
                          ? '—'
                          : formatTemperature(spotlightEl.meltingPointK, settings.temperatureUnit, 0)}
                      </strong>
                    </span>
                    <span>
                      Boil:{' '}
                      <strong className="font-medium text-slate-900 dark:text-slate-200">
                        {spotlightEl.boilingPointK === null
                          ? '—'
                          : formatTemperature(spotlightEl.boilingPointK, settings.temperatureUnit, 0)}
                      </strong>
                    </span>
                    <span>
                      Config:{' '}
                      <strong className="font-medium text-slate-900 dark:text-slate-200">
                        {spotlightEl.electronConfig.replace(' (predicted)', '')}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* f-block range indicators in Group 3 */}
            <button
              type="button"
              onClick={() =>
                setActiveCategory((prev) => (prev === 'lanthanide' ? 'all' : 'lanthanide'))
              }
              className="col-start-4 row-start-7 flex min-h-[56px] cursor-pointer flex-col items-center justify-center rounded border border-dashed border-cyan-400/90 bg-cyan-50/50 px-1 text-center text-cyan-900 transition-colors hover:bg-cyan-100/70 xl:min-h-[62px] dark:border-cyan-700 dark:bg-cyan-950/30 dark:text-cyan-200"
              aria-label="Filter lanthanides, atomic numbers 57 to 71"
            >
              <span className="font-mono text-[10px] font-medium tabular-nums">57–71</span>
              <span className="mt-0.5 text-[9.5px] leading-tight">La–Lu</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setActiveCategory((prev) => (prev === 'actinide' ? 'all' : 'actinide'))
              }
              className="col-start-4 row-start-8 flex min-h-[56px] cursor-pointer flex-col items-center justify-center rounded border border-dashed border-orange-400/90 bg-orange-50/50 px-1 text-center text-orange-900 transition-colors hover:bg-orange-100/70 xl:min-h-[62px] dark:border-orange-700 dark:bg-orange-950/30 dark:text-orange-200"
              aria-label="Filter actinides, atomic numbers 89 to 103"
            >
              <span className="font-mono text-[10px] font-medium tabular-nums">89–103</span>
              <span className="mt-0.5 text-[9.5px] leading-tight">Ac–Lr</span>
            </button>

            {/* Spacer gap between main table and f-block */}
            <div className="col-span-full row-start-9 h-3" aria-hidden="true" />

            {/* f-block row labels */}
            <div className="col-start-2 col-end-5 row-start-10 flex items-center justify-end pr-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Lanthanides
            </div>
            <div className="col-start-2 col-end-5 row-start-11 flex items-center justify-end pr-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Actinides
            </div>

            {/* All 118 Element Tiles */}
            {ELEMENTS.map((el) => {
              const cat = CATEGORY_MAP[el.category];
              const isMatch = matchingNumbers.has(el.number);
              const isCompared = compareSet.has(el.number);
              const isSpotlight = spotlightNumber === el.number;

              return (
                <button
                  key={el.number}
                  type="button"
                  onMouseEnter={() => setSpotlightNumber(el.number)}
                  onFocus={() => setSpotlightNumber(el.number)}
                  onClick={() => handleTileClick(el)}
                  aria-label={`${el.name}, atomic number ${el.number}, symbol ${el.symbol}, ${cat.shortLabel}, ${el.phase} at 25 °C${isCompared ? ', selected for comparison' : ''}`}
                  className={`${COL_START_CLASS[el.gridCol]} ${ROW_START_CLASS[el.gridRow]} group relative flex min-h-[56px] cursor-pointer flex-col justify-between rounded border px-1 py-1 text-left transition-all duration-150 xl:min-h-[62px] xl:px-1.5 ${cat.tileClass} ${
                    !isMatch && hasActiveFilter ? 'opacity-20' : 'opacity-100'
                  } ${isCompared ? 'ring-2 ring-blue-700 ring-offset-1 ring-offset-slate-50 dark:ring-blue-400 dark:ring-offset-slate-950' : ''} ${
                    isSpotlight && !isCompared ? 'z-10 shadow-sm' : ''
                  }`}
                >
                  <div className="flex w-full items-start justify-between leading-none">
                    <span className="font-mono text-[9.5px] tabular-nums opacity-80 xl:text-[10px]">
                      {el.number}
                    </span>
                    {isCompared ? (
                      <Check className="h-3 w-3 text-blue-700 dark:text-blue-300" aria-hidden="true" />
                    ) : settings.showCategoryGlyphs ? (
                      <span className="text-[9px] leading-none opacity-75" aria-hidden="true">
                        {cat.glyph}
                      </span>
                    ) : null}
                  </div>
                  <span className="block w-full text-center font-sans text-sm font-bold leading-none tracking-tight xl:text-base">
                    {el.symbol}
                  </span>
                  <span className="block w-full truncate text-center text-[8.5px] leading-tight opacity-85 xl:text-[9.5px]">
                    {el.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <p className="mt-1 text-xs text-slate-500 lg:hidden dark:text-slate-400">
          Scroll horizontally to view all 18 groups, or switch to List view above.
        </p>
      </section>

      {/* Mobile / Tablet Accessible List View */}
      <section
        aria-label="Element list"
        className={`mt-4 lg:hidden ${mobileLayout === 'list' ? 'block' : 'hidden'}`}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {filteredList.length} elements
          </span>
          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            Sort by
            <select
              value={listSort}
              onChange={(e) => setListSort(e.target.value as 'number' | 'name' | 'mass')}
              className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="number">Atomic number</option>
              <option value="name">Name (A–Z)</option>
              <option value="mass">Atomic mass</option>
            </select>
          </label>
        </div>

        {filteredList.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No elements match your current filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 cursor-pointer rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {filteredList.map((el) => {
              const cat = CATEGORY_MAP[el.category];
              const isCompared = compareSet.has(el.number);
              return (
                <button
                  key={el.number}
                  type="button"
                  onClick={() => handleTileClick(el)}
                  className="flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded border ${cat.tileClass}`}
                    >
                      <span className="font-mono text-[9px] leading-none tabular-nums opacity-75">
                        {el.number}
                      </span>
                      <span className="font-sans text-sm font-bold leading-tight">{el.symbol}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                        {el.name}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {cat.shortLabel} · {el.phase}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                      {el.atomicMassDisplay}
                    </span>
                    {isCompared && (
                      <Check className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive Category Legend */}
      <section aria-label="Element categories legend" className="mt-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            aria-pressed={activeCategory === 'all'}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded border px-2.5 text-xs font-medium transition-colors ${
              activeCategory === 'all'
                ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            All <span className="font-mono tabular-nums opacity-80">118</span>
          </button>

          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory((prev) => (prev === cat.id ? 'all' : cat.id))}
                aria-pressed={active}
                title={cat.description}
                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded border px-2.5 text-xs font-medium transition-colors ${
                  active
                    ? `${cat.tileClass} ring-2 ring-slate-900/80 dark:ring-white/80`
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-[3px] border text-[10px] leading-none ${cat.swatchClass}`}
                  aria-hidden="true"
                >
                  {cat.glyph}
                </span>
                <span>{cat.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-65">
                  {categoryCounts[cat.id]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Local Learning Progress Strip */}
      <section
        aria-label="Your study progress"
        className="mt-12 grid grid-cols-1 gap-6 border-y border-slate-200 py-6 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800"
      >
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Elements explored</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">
            {progress.exploredElements.length}
            <span className="ml-1 text-sm font-normal text-slate-500 dark:text-slate-400">/ 118</span>
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Quizzes completed</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">
            {progress.quizAttempts.length}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Average assessment score</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">
            {averageScore === null ? '—' : `${averageScore}%`}
          </p>
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Continue exploring</p>
          <button
            type="button"
            onClick={() => onOpenElement(lastElement.number)}
            className="mt-1 inline-flex w-fit cursor-pointer items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
          >
            {lastElement.number}. {lastElement.name} ({lastElement.symbol})
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Guided Journeys */}
      <section className="mt-12">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
              Guided starting points
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Four short paths linking the periodic table to everyday chemistry and safety.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onOpenElement(8)}
            className="group flex cursor-pointer flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
          >
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Element profile · O</p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-950 dark:text-white">
                01. Discover oxygen
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Inspect its shell model, switch between simple and scientific views, and trace its uses.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-blue-700 group-hover:translate-x-0.5 transition-transform dark:text-blue-400">
              View oxygen <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenTrend('electronegativity')}
            className="group flex cursor-pointer flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
          >
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Periodic trends</p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-950 dark:text-white">
                02. Trace electronegativity
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                See why fluorine pulls electrons most strongly while caesium lets them go easily.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-blue-700 group-hover:translate-x-0.5 transition-transform dark:text-blue-400">
              Open trend map <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenReaction('water-synthesis')}
            className="group flex cursor-pointer flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
          >
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Reactions · 2H₂ + O₂</p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-950 dark:text-white">
                03. Watch water form
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Step through reactants, bond rearrangement, and balanced products with live atom counts.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-blue-700 group-hover:translate-x-0.5 transition-transform dark:text-blue-400">
              Explore reaction <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('safety')}
            className="group flex cursor-pointer flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
          >
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Safety Centre · UN GHS</p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-950 dark:text-white">
                04. Read hazard symbols
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Learn core GHS pictograms, why compounds differ from elements, and safe lab habits.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-blue-700 group-hover:translate-x-0.5 transition-transform dark:text-blue-400">
              Open safety guide <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>

      {/* Complete Learning Modules Directory */}
      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
          Explore the platform
        </h2>
        <div className="mt-5 grid grid-cols-1 divide-y divide-slate-200 border-y border-slate-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 dark:divide-slate-800 dark:border-slate-800">
          {[
            {
              icon: Atom,
              title: 'Element Explorer',
              desc: 'Complete 118-element profiles with simple and scientific explanations.',
              action: () => onNavigate('element-explorer'),
            },
            {
              icon: Scale,
              title: 'Compare Elements',
              desc: 'Place up to four elements side by side with visual bars and insights.',
              action: () => onNavigate('compare'),
            },
            {
              icon: TrendingUp,
              title: 'Chemistry Trends',
              desc: 'Heatmap and period/group charts for radius, electronegativity, and more.',
              action: () => onNavigate('trends'),
            },
            {
              icon: Globe,
              title: 'Real-World Applications',
              desc: 'Twenty-six practical examples across nine everyday and industrial sectors.',
              action: () => onNavigate('applications'),
            },
            {
              icon: Layers,
              title: 'Reactions & Bonding',
              desc: 'Ionic, covalent, and metallic bonding, molecule shapes, and balanced equations.',
              action: () => onNavigate('reactions'),
            },
            {
              icon: FlaskConical,
              title: 'Chemistry Simulator',
              desc: 'Build atoms and ions, animate bonds, test stoichiometry, and scrub phases.',
              action: () => onNavigate('simulator'),
            },
            {
              icon: ShieldCheck,
              title: 'Safety Centre',
              desc: 'GHS pictograms, hazard types, PPE, storage separation, and emergency guides.',
              action: () => onNavigate('safety'),
            },
            {
              icon: CheckCircle2,
              title: 'Knowledge Assessment',
              desc: 'Timed or untimed quizzes with immediate feedback across six topics.',
              action: () => onOpenQuiz('all'),
            },
          ].map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.title}
                type="button"
                onClick={mod.action}
                className="group flex cursor-pointer flex-col items-start gap-2 p-5 text-left transition-colors hover:bg-white sm:border-b sm:border-r sm:border-slate-200 dark:hover:bg-slate-900 dark:sm:border-slate-800"
              >
                <Icon className="h-5 w-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <span className="mt-1 font-display text-base font-semibold text-slate-950 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-400">
                  {mod.title}
                </span>
                <span className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {mod.desc}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Values without established experimental measurements (such as bulk constants for elements 104–118) are shown honestly as not established.
          </span>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-700 hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Units &amp; preferences
          </button>
        </div>
      </section>
    </div>
  );
}
