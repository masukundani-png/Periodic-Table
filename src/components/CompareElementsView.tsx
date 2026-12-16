import { ArrowRight, X } from 'lucide-react';
import { useMemo } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import { getElement } from '../data/elements';
import type { ElementData, UserSettings } from '../types/chemistry';
import {
  buildComparisonInsights,
  formatDensity,
  formatTemperature,
  getHazardTextClass,
  toSuperscript,
} from '../utils/chemistry';
import BohrAtomSvg from './BohrAtomSvg';
import ElementSearchInput from './ElementSearchInput';

interface CompareElementsViewProps {
  compareList: number[];
  settings: UserSettings;
  onSetCompareList: (next: number[]) => void;
  onOpenElement: (atomicNumber: number) => void;
}

const PRESETS: { label: string; numbers: number[] }[] = [
  { label: 'Period 3 (Na, Mg, Si, Cl)', numbers: [11, 12, 14, 17] },
  { label: 'Alkali metals (Li, Na, K, Cs)', numbers: [3, 11, 19, 55] },
  { label: 'Halogens (F, Cl, Br, I)', numbers: [9, 17, 35, 53] },
  { label: 'Coinage metals (Cu, Ag, Au)', numbers: [29, 47, 79] },
  { label: 'Salt formers (Na, Cl)', numbers: [11, 17] },
  { label: 'Life essentials (C, N, O)', numbers: [6, 7, 8] },
];

const BAR_COLORS = [
  'fill-blue-700 dark:fill-blue-400',
  'fill-teal-700 dark:fill-teal-400',
  'fill-amber-600 dark:fill-amber-400',
  'fill-rose-700 dark:fill-rose-400',
];

export default function CompareElementsView({
  compareList,
  settings,
  onSetCompareList,
  onOpenElement,
}: CompareElementsViewProps) {
  const elements = useMemo(
    () => compareList.slice(0, 4).map((n) => getElement(n)),
    [compareList],
  );

  const insights = useMemo(
    () => buildComparisonInsights(elements, settings.temperatureUnit),
    [elements, settings.temperatureUnit],
  );

  function addElement(el: ElementData) {
    if (compareList.includes(el.number) || compareList.length >= 4) return;
    onSetCompareList([...compareList, el.number]);
  }

  function removeElement(num: number) {
    onSetCompareList(compareList.filter((n) => n !== num));
  }

  const barMetrics: {
    label: string;
    unit: string;
    getVal: (e: ElementData) => number | null;
    format: (v: number) => string;
  }[] = [
    {
      label: 'Atomic mass',
      unit: 'u',
      getVal: (e) => e.atomicMass,
      format: (v) => `${v} u`,
    },
    {
      label: 'Atomic radius',
      unit: 'pm',
      getVal: (e) => e.atomicRadius,
      format: (v) => `${v} pm`,
    },
    {
      label: 'Electronegativity',
      unit: 'Pauling',
      getVal: (e) => e.electronegativity,
      format: (v) => v.toFixed(2),
    },
    {
      label: 'First ionisation energy',
      unit: 'kJ/mol',
      getVal: (e) => e.ionisationEnergy,
      format: (v) => `${Math.round(v)} kJ/mol`,
    },
    {
      label: 'Melting point',
      unit: 'K',
      getVal: (e) => e.meltingPointK,
      format: (v) => formatTemperature(v, settings.temperatureUnit, 0),
    },
    {
      label: 'Density (solids & liquids)',
      unit: 'g/cm³',
      getVal: (e) => (e.densityUnit === 'g/cm³' ? e.density : null),
      format: (v) => `${v} g/cm³`,
    },
  ];

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between dark:border-slate-800">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            Compare elements
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
            Examine up to four elements side by side to compare atomic size, electron shells, thermal properties, and chemical behaviour.
          </p>
        </div>

        <div className="w-full lg:w-80">
          <ElementSearchInput
            onSelect={addElement}
            excludeNumbers={compareList}
            clearOnSelect
            placeholder={
              compareList.length >= 4
                ? 'Maximum of 4 elements reached'
                : 'Add an element to compare…'
            }
            label="Add an element to compare"
          />
          <p className="mt-1.5 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {compareList.length} of 4 slots filled
            {compareList.length > 0 && (
              <>
                {' · '}
                <button
                  type="button"
                  onClick={() => onSetCompareList([])}
                  className="cursor-pointer font-sans font-medium text-blue-700 hover:underline dark:text-blue-400"
                >
                  Clear all
                </button>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Quick sets:</span>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => onSetCompareList(preset.numbers)}
            className="cursor-pointer whitespace-nowrap rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-400 hover:text-blue-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-blue-300"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {elements.length === 0 ? (
        <div className="mt-10 rounded-lg border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            No elements selected yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Use the search box above or choose one of the quick sets to compare elements side by side.
          </p>
        </div>
      ) : (
        <>
          {/* Selected Element Specimen & Miniature Bohr Strip */}
          <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {elements.map((el) => {
              const cat = CATEGORY_MAP[el.category];
              return (
                <div
                  key={el.number}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded border ${cat.tileClass}`}
                        >
                          <span className="font-mono text-[9px] leading-none tabular-nums opacity-80">
                            {el.number}
                          </span>
                          <span className="font-sans text-base font-bold leading-tight">
                            {el.symbol}
                          </span>
                        </span>
                        <div>
                          <h2 className="font-display text-lg font-bold leading-tight text-slate-950 dark:text-white">
                            {el.name}
                          </h2>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {cat.shortLabel}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeElement(el.number)}
                        aria-label={`Remove ${el.name} from comparison`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="my-4">
                      <BohrAtomSvg
                        symbol={el.symbol}
                        protons={el.number}
                        neutrons={el.referenceIsotopeMass - el.number}
                        shells={el.shells}
                        size={140}
                        animated={false}
                        compact
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
                    <span className="font-mono text-slate-600 dark:text-slate-400">
                      {el.shells.join(', ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenElement(el.number)}
                      className="inline-flex cursor-pointer items-center gap-1 font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400"
                    >
                      Profile <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </section>

          {elements.length === 1 && (
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
              Add at least one more element above to unlock proportional bar comparisons and side-by-side insights.
            </p>
          )}

          {/* Visual Proportional Bar Comparison */}
          {elements.length >= 2 && (
            <section className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Visual property comparison
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Each bar is scaled relative to the highest value among the selected elements. Dashed gaps indicate unestablished or non-comparable values (such as gas densities in g/L).
                </p>

                <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {barMetrics.map((metric) => {
                    const vals = elements.map((e) => metric.getVal(e));
                    const numeric = vals.filter((v): v is number => v !== null);
                    const max = numeric.length > 0 ? Math.max(...numeric) : 0;

                    return (
                      <div
                        key={metric.label}
                        className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                      >
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                          {metric.label}
                        </h3>
                        <div className="mt-3 space-y-2.5">
                          {elements.map((el, idx) => {
                            const val = vals[idx];
                            const pct = val !== null && max > 0 ? Math.max(4, (val / max) * 100) : 0;
                            return (
                              <div key={el.number}>
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-medium text-slate-700 dark:text-slate-300">
                                    {el.symbol}{' '}
                                    <span className="text-slate-400 dark:text-slate-500">
                                      ({el.name})
                                    </span>
                                  </span>
                                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                                    {val === null ? '—' : metric.format(val)}
                                  </span>
                                </div>
                                {val === null ? (
                                  <div className="mt-1 h-2.5 w-full rounded-sm border border-dashed border-slate-300 dark:border-slate-700" />
                                ) : (
                                  <svg
                                    viewBox="0 0 100 6"
                                    preserveAspectRatio="none"
                                    className="mt-1 h-2.5 w-full overflow-hidden rounded-sm"
                                    aria-hidden="true"
                                  >
                                    <rect
                                      x="0"
                                      y="0"
                                      width="100"
                                      height="6"
                                      className="fill-slate-100 dark:fill-slate-800"
                                    />
                                    <rect
                                      x="0"
                                      y="0"
                                      width={pct}
                                      height="6"
                                      className={BAR_COLORS[idx % BAR_COLORS.length]}
                                    />
                                  </svg>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Deterministic Insights */}
              <div className="lg:col-span-4">
                <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                    Key takeaways
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Computed directly from the selected elements&apos; reference values.
                  </p>
                  <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {insights.length === 0 ? (
                      <li className="text-slate-500 dark:text-slate-400">
                        Several compared properties are not established for the chosen superheavy elements.
                      </li>
                    ) : (
                      insights.map((text) => (
                        <li
                          key={text}
                          className="border-t border-slate-200 pt-3 first:border-t-0 first:pt-0 dark:border-slate-800"
                        >
                          {text}
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* Complete Side-by-Side Table */}
          <section className="mt-12">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Detailed property table
            </h2>
            <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60">
                    <th className="w-52 px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Property
                    </th>
                    {elements.map((el) => (
                      <th
                        key={el.number}
                        className="px-4 py-3 font-display text-sm font-bold text-slate-950 dark:text-white"
                      >
                        {el.name}{' '}
                        <span className="font-mono text-xs font-normal text-slate-500 dark:text-slate-400">
                          ({el.symbol})
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {[
                    { label: 'Atomic number', render: (e: ElementData) => String(e.number), mono: true },
                    { label: 'Standard atomic weight', render: (e: ElementData) => `${e.atomicMassDisplay} u`, mono: true },
                    { label: 'Category', render: (e: ElementData) => CATEGORY_MAP[e.category].shortLabel },
                    {
                      label: 'Group / Period / Block',
                      render: (e: ElementData) => `${e.group ?? 'f-block'} / ${e.period} / ${e.block}`,
                      mono: true,
                    },
                    { label: 'Physical state (25 °C)', render: (e: ElementData) => e.phase },
                    {
                      label: 'Melting point',
                      render: (e: ElementData) => formatTemperature(e.meltingPointK, settings.temperatureUnit, 1),
                      mono: true,
                    },
                    {
                      label: 'Boiling point',
                      render: (e: ElementData) => formatTemperature(e.boilingPointK, settings.temperatureUnit, 1),
                      mono: true,
                    },
                    { label: 'Density', render: (e: ElementData) => formatDensity(e), mono: true },
                    {
                      label: 'Electronegativity',
                      render: (e: ElementData) => (e.electronegativity === null ? 'Not established' : `${e.electronegativity.toFixed(2)}`),
                      mono: true,
                    },
                    {
                      label: 'First ionisation energy',
                      render: (e: ElementData) => (e.ionisationEnergy === null ? 'Not established' : `${e.ionisationEnergy} kJ/mol`),
                      mono: true,
                    },
                    {
                      label: 'Electron affinity',
                      render: (e: ElementData) => (e.electronAffinity === null ? 'Not established / ≤ 0' : `${e.electronAffinity} kJ/mol`),
                      mono: true,
                    },
                    {
                      label: 'Atomic radius',
                      render: (e: ElementData) => (e.atomicRadius === null ? 'Not established' : `${e.atomicRadius} pm`),
                      mono: true,
                    },
                    { label: 'Electron shells', render: (e: ElementData) => e.shells.join(', '), mono: true },
                    { label: 'Electron configuration', render: (e: ElementData) => e.electronConfig, mono: true },
                    {
                      label: 'Reference isotope',
                      render: (e: ElementData) =>
                        `${toSuperscript(e.referenceIsotopeMass)}${e.symbol} (${e.number}p, ${e.referenceIsotopeMass - e.number}n)`,
                      mono: true,
                    },
                    { label: 'Oxidation states', render: (e: ElementData) => e.oxidationStates, mono: true },
                    { label: 'Discovery year', render: (e: ElementData) => e.yearDiscovered, mono: true },
                  ].map((row) => (
                    <tr key={row.label}>
                      <th scope="row" className="px-4 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                        {row.label}
                      </th>
                      {elements.map((el) => (
                        <td
                          key={el.number}
                          className={`px-4 py-2.5 text-slate-900 dark:text-slate-100 ${
                            row.mono ? 'font-mono text-xs tabular-nums' : 'text-sm'
                          }`}
                        >
                          {row.render(el)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row" className="px-4 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                      Elemental hazard level
                    </th>
                    {elements.map((el) => (
                      <td
                        key={el.number}
                        className={`px-4 py-2.5 text-xs font-semibold ${getHazardTextClass(el.safety.level)}`}
                      >
                        {el.safety.level}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
