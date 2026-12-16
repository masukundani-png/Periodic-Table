import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TREND_META } from '../data/categories';
import { ELEMENTS, getElement } from '../data/elements';
import type { ElementData, TrendMetric, UserSettings } from '../types/chemistry';
import {
  convertTemperature,
  formatTrendValue,
  getHeatmapClass,
  getMetallicClass,
  getMetallicIndex,
  getTrendValue,
  temperatureUnitSymbol,
} from '../utils/chemistry';

interface TrendsViewProps {
  metric: TrendMetric;
  settings: UserSettings;
  onMetricChange: (metric: TrendMetric) => void;
  onOpenElement: (atomicNumber: number) => void;
  onStartTrendsQuiz: () => void;
}

const METRIC_ORDER: TrendMetric[] = [
  'atomicRadius',
  'electronegativity',
  'ionisationEnergy',
  'electronAffinity',
  'metallicCharacter',
  'meltingPointK',
  'density',
];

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

type SliceMode = 'period' | 'group' | 'all';

export default function TrendsView({
  metric,
  settings,
  onMetricChange,
  onOpenElement,
  onStartTrendsQuiz,
}: TrendsViewProps) {
  const meta = TREND_META[metric];
  const [pairA, setPairA] = useState<number>(3); // Lithium
  const [pairB, setPairB] = useState<number>(9); // Fluorine
  const [nextSlot, setNextSlot] = useState<'A' | 'B'>('B');
  const [hoveredNumber, setHoveredNumber] = useState<number | null>(null);

  const [sliceMode, setSliceMode] = useState<SliceMode>('period');
  const [selectedPeriod, setSelectedPeriod] = useState<number>(2);
  const [selectedGroup, setSelectedGroup] = useState<number>(17);
  const [chartHover, setChartHover] = useState<ElementData | null>(null);

  const { minVal, maxVal, midVal } = useMemo(() => {
    const vals = ELEMENTS.map((e) => getTrendValue(e, metric)).filter(
      (v): v is number => v !== null,
    );
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    return { minVal: min, maxVal: max, midVal: (min + max) / 2 };
  }, [metric]);

  const unitLabel =
    metric === 'meltingPointK' ? temperatureUnitSymbol(settings.temperatureUnit) : meta.unit;

  const elA = getElement(pairA);
  const elB = getElement(pairB);
  const valA = getTrendValue(elA, metric);
  const valB = getTrendValue(elB, metric);
  const hoveredEl = hoveredNumber ? getElement(hoveredNumber) : null;

  function handleTileClick(num: number) {
    if (nextSlot === 'A') {
      setPairA(num);
      setNextSlot('B');
    } else {
      setPairB(num);
      setNextSlot('A');
    }
  }

  // Pair delta explanation
  const pairExplanation = useMemo(() => {
    if (valA === null || valB === null) {
      return `At least one of ${elA.name} or ${elB.name} does not have an established ${meta.label.toLowerCase()} value on this scale.`;
    }
    if (valA === valB) {
      return `${elA.name} and ${elB.name} share the same ${meta.label.toLowerCase()} value (${formatTrendValue(valA, metric, settings.temperatureUnit)}).`;
    }
    const higher = valA > valB ? elA : elB;
    const lower = valA > valB ? elB : elA;
    const hiVal = Math.max(valA, valB);
    const loVal = Math.min(valA, valB);
    const diff =
      metric === 'meltingPointK'
        ? Math.abs(
            convertTemperature(hiVal, settings.temperatureUnit) -
              convertTemperature(loVal, settings.temperatureUnit),
          )
        : hiVal - loVal;

    const diffStr =
      metric === 'metallicCharacter'
        ? `${diff} band${diff > 1 ? 's' : ''}`
        : `${metric === 'electronegativity' || metric === 'density' ? diff.toFixed(2) : Math.round(diff)} ${unitLabel}`;

    let reason = '';
    if (higher.period === lower.period) {
      reason = ` Both sit in Period ${higher.period} (same shell count), so the difference reflects rising nuclear charge from left to right (Z = ${Math.min(higher.number, lower.number)} → ${Math.max(higher.number, lower.number)}).`;
    } else if (higher.group !== null && higher.group === lower.group) {
      reason = ` Both sit in Group ${higher.group}, so the heavier element adds extra occupied shells (${lower.shells.length} vs ${higher.shells.length}), altering shielding and distance from the nucleus.`;
    }

    return `${higher.name} is higher than ${lower.name} by ${diffStr} (${formatTrendValue(hiVal, metric, settings.temperatureUnit)} vs ${formatTrendValue(loVal, metric, settings.temperatureUnit)}).${reason}`;
  }, [elA, elB, valA, valB, meta.label, metric, settings.temperatureUnit, unitLabel]);

  // Chart data points
  const chartPoints = useMemo(() => {
    let subset: ElementData[] = ELEMENTS;
    if (sliceMode === 'period') {
      subset = ELEMENTS.filter((e) => e.period === selectedPeriod && e.gridRow <= 7);
    } else if (sliceMode === 'group') {
      subset = ELEMENTS.filter((e) => e.group === selectedGroup);
    }
    return subset
      .map((el) => ({ el, raw: getTrendValue(el, metric) }))
      .filter((item): item is { el: ElementData; raw: number } => item.raw !== null);
  }, [sliceMode, selectedPeriod, selectedGroup, metric]);

  const chartBounds = useMemo(() => {
    if (chartPoints.length === 0) return { min: 0, max: 1 };
    const vals = chartPoints.map((p) => p.raw);
    const min = metric === 'metallicCharacter' ? 1 : Math.min(0, Math.min(...vals));
    const max = metric === 'metallicCharacter' ? 4 : Math.max(...vals);
    return { min, max: max === min ? min + 1 : max };
  }, [chartPoints, metric]);

  const svgW = 860;
  const svgH = 260;
  const pad = { top: 20, right: 24, bottom: 38, left: 56 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const polylinePoints = chartPoints
    .map((pt, i) => {
      const x =
        chartPoints.length === 1
          ? pad.left + plotW / 2
          : pad.left + (i / (chartPoints.length - 1)) * plotW;
      const y =
        pad.top +
        plotH -
        ((pt.raw - chartBounds.min) / (chartBounds.max - chartBounds.min)) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between dark:border-slate-800">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            Chemistry patterns and trends
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
            Select a property to watch how atomic structure shapes periodic patterns across rows (periods) and columns (groups).
          </p>
        </div>

        <button
          type="button"
          onClick={onStartTrendsQuiz}
          className="inline-flex h-10 w-fit cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:border-blue-500 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-blue-300"
        >
          Quiz yourself on trends
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Trend Metric Selector */}
      <div
        role="tablist"
        aria-label="Select periodic trend property"
        className="mt-5 flex flex-wrap gap-1.5"
      >
        {METRIC_ORDER.map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={metric === m}
            onClick={() => onMetricChange(m)}
            className={`cursor-pointer whitespace-nowrap rounded-md border px-3.5 py-2 text-sm font-medium transition-colors ${
              metric === m
                ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {TREND_META[m].label}
          </button>
        ))}
      </div>

      {/* Calibrated Scale Legend + Hover Readout */}
      <div className="mt-5 flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        {metric === 'metallicCharacter' ? (
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
            {[
              { idx: 4, label: 'Metal (4)' },
              { idx: 3, label: 'Metalloid (3)' },
              { idx: 2, label: 'Non-metal / Halogen (2)' },
              { idx: 1, label: 'Noble gas (1)' },
            ].map((item) => (
              <span key={item.idx} className="inline-flex items-center gap-1.5">
                <span className={`h-3.5 w-3.5 rounded-xs border ${getMetallicClass(item.idx)}`} aria-hidden="true" />
                {item.label}
              </span>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {meta.label} ({unitLabel}):
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                {formatTrendValue(minVal, metric, settings.temperatureUnit, true)}
              </span>
              <div className="flex h-3.5 w-36 overflow-hidden rounded-xs border border-slate-300 dark:border-slate-700" aria-hidden="true">
                <span className="flex-1 bg-sky-50 dark:bg-sky-950" />
                <span className="flex-1 bg-sky-100 dark:bg-sky-900" />
                <span className="flex-1 bg-sky-200 dark:bg-sky-800" />
                <span className="flex-1 bg-blue-400 dark:bg-blue-700" />
                <span className="flex-1 bg-blue-600 dark:bg-blue-600" />
                <span className="flex-1 bg-blue-800 dark:bg-indigo-500" />
                <span className="flex-1 bg-slate-900 dark:bg-amber-400" />
              </div>
              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                {formatTrendValue(maxVal, metric, settings.temperatureUnit, true)}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <span className="trend-missing-cell h-3.5 w-3.5 rounded-xs border border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-900" aria-hidden="true" />
              Not established
            </span>
          </div>
        )}

        <div className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-200">
          {hoveredEl ? (
            <span>
              {hoveredEl.number} {hoveredEl.name} ({hoveredEl.symbol}):{' '}
              <strong>{formatTrendValue(getTrendValue(hoveredEl, metric), metric, settings.temperatureUnit)}</strong>
            </span>
          ) : (
            <span className="font-sans text-slate-500 dark:text-slate-400">
              Click any two tiles below to compare Element {nextSlot}.
            </span>
          )}
        </div>
      </div>

      {/* Periodic Table Heatmap */}
      <section aria-label={`${meta.label} periodic table heatmap`} className="mt-4 overflow-x-auto pb-2">
        <div className="periodic-grid min-w-[1020px]">
          {Array.from({ length: 18 }, (_, i) => i + 1).map((g) => (
            <div
              key={`hg-${g}`}
              className={`${COL_START_CLASS[g]} row-start-1 pb-1 text-center font-mono text-[10px] tabular-nums text-slate-400`}
              aria-hidden="true"
            >
              {g}
            </div>
          ))}
          {Array.from({ length: 7 }, (_, i) => i + 1).map((p) => (
            <div
              key={`hp-${p}`}
              className={`col-start-1 ${ROW_START_CLASS[p]} flex items-center justify-center font-mono text-[10px] tabular-nums text-slate-400`}
              aria-hidden="true"
            >
              {p}
            </div>
          ))}

          {/* Directional Trend Cue inside gap */}
          <div className="col-start-4 col-end-14 row-start-2 row-end-5 flex items-center px-3 py-1">
            <div className="w-full rounded-lg border border-slate-200 bg-white/90 p-4 dark:border-slate-800 dark:bg-slate-900/90">
              <p className="font-display text-base font-bold text-slate-950 dark:text-white">
                {meta.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {meta.simpleSummary}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-4 border-t border-slate-200 pt-2.5 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-400">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-200">Across a period →</span>
                  <p className="mt-0.5 line-clamp-2">{meta.acrossPeriod}</p>
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-200">Down a group ↓</span>
                  <p className="mt-0.5 line-clamp-2">{meta.downGroup}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-start-4 row-start-7 flex min-h-[50px] items-center justify-center rounded border border-dashed border-slate-300 font-mono text-[9.5px] text-slate-400 dark:border-slate-700">
            57–71
          </div>
          <div className="col-start-4 row-start-8 flex min-h-[50px] items-center justify-center rounded border border-dashed border-slate-300 font-mono text-[9.5px] text-slate-400 dark:border-slate-700">
            89–103
          </div>
          <div className="col-span-full row-start-9 h-2.5" aria-hidden="true" />
          <div className="col-start-2 col-end-5 row-start-10 flex items-center justify-end pr-2 text-[10.5px] text-slate-500">
            57–71
          </div>
          <div className="col-start-2 col-end-5 row-start-11 flex items-center justify-end pr-2 text-[10.5px] text-slate-500">
            89–103
          </div>

          {ELEMENTS.map((el) => {
            const val = getTrendValue(el, metric);
            const tileStyle =
              metric === 'metallicCharacter'
                ? getMetallicClass(getMetallicIndex(el))
                : getHeatmapClass(val === null || maxVal === minVal ? null : (val - minVal) / (maxVal - minVal));
            const isA = el.number === pairA;
            const isB = el.number === pairB;

            return (
              <button
                key={el.number}
                type="button"
                onMouseEnter={() => setHoveredNumber(el.number)}
                onMouseLeave={() => setHoveredNumber(null)}
                onFocus={() => setHoveredNumber(el.number)}
                onClick={() => handleTileClick(el.number)}
                aria-label={`${el.name} (${el.symbol}): ${formatTrendValue(val, metric, settings.temperatureUnit)}`}
                className={`${COL_START_CLASS[el.gridCol]} ${ROW_START_CLASS[el.gridRow]} relative flex min-h-[50px] cursor-pointer flex-col justify-between rounded border px-1 py-1 text-left transition-transform duration-150 hover:z-10 hover:scale-[1.03] xl:min-h-[56px] ${tileStyle} ${
                  isA ? 'z-20 ring-2 ring-rose-600 ring-offset-1 ring-offset-slate-50 dark:ring-rose-400 dark:ring-offset-slate-950' : ''
                } ${
                  isB ? 'z-20 ring-2 ring-emerald-600 ring-offset-1 ring-offset-slate-50 dark:ring-emerald-400 dark:ring-offset-slate-950' : ''
                }`}
              >
                <span className="flex w-full items-center justify-between font-mono text-[8.5px] leading-none tabular-nums opacity-80">
                  <span>{el.number}</span>
                  {(isA || isB) && (
                    <span className="font-bold">{isA && isB ? 'AB' : isA ? 'A' : 'B'}</span>
                  )}
                </span>
                <span className="block w-full text-center font-sans text-xs font-bold leading-none xl:text-sm">
                  {el.symbol}
                </span>
                <span className="block w-full truncate text-center font-mono text-[8.5px] leading-tight tabular-nums opacity-95">
                  {formatTrendValue(val, metric, settings.temperatureUnit, true)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-Element Direct Trend Difference */}
      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setNextSlot('A')}
              className={`cursor-pointer rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                nextSlot === 'A'
                  ? 'border-rose-600 bg-rose-50 dark:border-rose-400 dark:bg-rose-950/50'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <span className="block font-medium text-rose-700 dark:text-rose-300">
                Element A {nextSlot === 'A' ? '(click a tile)' : ''}
              </span>
              <span className="mt-0.5 block font-display text-sm font-bold text-slate-950 dark:text-white">
                {elA.name} ({elA.symbol}) —{' '}
                <span className="font-mono font-medium tabular-nums">
                  {formatTrendValue(valA, metric, settings.temperatureUnit)}
                </span>
              </span>
            </button>

            <span className="text-xs text-slate-400">vs.</span>

            <button
              type="button"
              onClick={() => setNextSlot('B')}
              className={`cursor-pointer rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                nextSlot === 'B'
                  ? 'border-emerald-600 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-950/50'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <span className="block font-medium text-emerald-700 dark:text-emerald-300">
                Element B {nextSlot === 'B' ? '(click a tile)' : ''}
              </span>
              <span className="mt-0.5 block font-display text-sm font-bold text-slate-950 dark:text-white">
                {elB.name} ({elB.symbol}) —{' '}
                <span className="font-mono font-medium tabular-nums">
                  {formatTrendValue(valB, metric, settings.temperatureUnit)}
                </span>
              </span>
            </button>
          </div>

          <div className="flex flex-wrap gap-3 text-xs">
            <button
              type="button"
              onClick={() => onOpenElement(elA.number)}
              className="cursor-pointer font-medium text-blue-700 hover:underline dark:text-blue-400"
            >
              Inspect {elA.symbol}
            </button>
            <button
              type="button"
              onClick={() => onOpenElement(elB.number)}
              className="cursor-pointer font-medium text-blue-700 hover:underline dark:text-blue-400"
            >
              Inspect {elB.symbol}
            </button>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {pairExplanation}
        </p>
      </section>

      {/* Interactive Cross-Section SVG Line Chart */}
      <section className="mt-10 rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Cross-section plot
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {chartHover
                ? `${chartHover.number} ${chartHover.name} (${chartHover.symbol}): ${formatTrendValue(getTrendValue(chartHover, metric), metric, settings.temperatureUnit)}`
                : `Hover or focus a point to inspect exact values (${meta.label.toLowerCase()}, ${unitLabel}).`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-md bg-slate-100 p-1 dark:bg-slate-800">
              {([
                { id: 'period', label: 'Period' },
                { id: 'group', label: 'Group' },
                { id: 'all', label: 'All (1–118)' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSliceMode(tab.id)}
                  className={`cursor-pointer whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    sliceMode === tab.id
                      ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {sliceMode === 'period' && (
              <label className="text-xs text-slate-600 dark:text-slate-300">
                <span className="sr-only">Choose period</span>
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(Number(e.target.value))}
                  className="h-8 rounded border border-slate-300 bg-white px-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {[2, 3, 4, 5, 6].map((p) => (
                    <option key={p} value={p}>
                      Period {p}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {sliceMode === 'group' && (
              <label className="text-xs text-slate-600 dark:text-slate-300">
                <span className="sr-only">Choose group</span>
                <select
                  value={selectedGroup}
                  onChange={(e) => setSelectedGroup(Number(e.target.value))}
                  className="h-8 rounded border border-slate-300 bg-white px-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {[1, 2, 11, 13, 14, 15, 16, 17, 18].map((g) => (
                    <option key={g} value={g}>
                      Group {g}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          {chartPoints.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              No established values for {meta.label.toLowerCase()} in this slice. Try another group or period.
            </p>
          ) : (
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-auto w-full min-w-[600px]"
              role="img"
              aria-label={`Line chart of ${meta.label} for ${sliceMode === 'all' ? 'all elements' : sliceMode === 'period' ? `Period ${selectedPeriod}` : `Group ${selectedGroup}`}`}
            >
              {/* Horizontal gridlines */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const y = pad.top + plotH - frac * plotH;
                const val = chartBounds.min + frac * (chartBounds.max - chartBounds.min);
                return (
                  <g key={frac}>
                    <line
                      x1={pad.left}
                      y1={y}
                      x2={svgW - pad.right}
                      y2={y}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeWidth="1"
                    />
                    <text
                      x={pad.left - 8}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
                    >
                      {metric === 'meltingPointK'
                        ? Math.round(convertTemperature(val, settings.temperatureUnit))
                        : metric === 'electronegativity'
                          ? val.toFixed(1)
                          : Math.round(val)}
                    </text>
                  </g>
                );
              })}

              {/* Line */}
              <polyline
                fill="none"
                className="stroke-blue-700 dark:stroke-blue-400"
                strokeWidth={sliceMode === 'all' ? '1.8' : '2.4'}
                strokeLinejoin="round"
                points={polylinePoints}
              />

              {/* Points & X labels */}
              {chartPoints.map((pt, i) => {
                const x =
                  chartPoints.length === 1
                    ? pad.left + plotW / 2
                    : pad.left + (i / (chartPoints.length - 1)) * plotW;
                const y =
                  pad.top +
                  plotH -
                  ((pt.raw - chartBounds.min) / (chartBounds.max - chartBounds.min)) * plotH;
                const isHovered = chartHover?.number === pt.el.number;
                const showLabel = sliceMode !== 'all' || pt.el.number === 1 || pt.el.number % 10 === 0;

                return (
                  <g key={pt.el.number}>
                    {isHovered && (
                      <line
                        x1={x}
                        y1={pad.top}
                        x2={x}
                        y2={pad.top + plotH}
                        className="stroke-slate-400 dark:stroke-slate-500"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r={isHovered ? 6 : sliceMode === 'all' ? 2.6 : 4.2}
                      tabIndex={0}
                      onMouseEnter={() => setChartHover(pt.el)}
                      onMouseLeave={() => setChartHover(null)}
                      onFocus={() => setChartHover(pt.el)}
                      onClick={() => onOpenElement(pt.el.number)}
                      className="cursor-pointer fill-blue-700 stroke-white transition-all dark:fill-blue-400 dark:stroke-slate-900"
                      strokeWidth="1.5"
                    />
                    {showLabel && (
                      <text
                        x={x}
                        y={svgH - 14}
                        textAnchor="middle"
                        className="fill-slate-600 font-mono text-[10px] dark:fill-slate-400"
                      >
                        {sliceMode === 'all' ? pt.el.number : pt.el.symbol}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </section>

      {/* Deep-Dive Explanation & Groups vs Periods */}
      <section className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
          <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
            Across a period (left to right)
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {meta.acrossPeriod}
          </p>
        </div>
        <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
          <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
            Down a group (top to bottom)
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {meta.downGroup}
          </p>
        </div>
        <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
          <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
            Notable exceptions
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {meta.exceptions}
          </p>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-6 rounded-lg border border-slate-200 bg-white p-6 md:grid-cols-2 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
            What are groups? (18 vertical columns)
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Main-group elements in the same vertical column share the same number of outer valence electrons (for example, Group 17 halogens all have 7). That gives them similar chemical reactivity and bonding ratios.
          </p>
        </div>
        <div>
          <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
            What are periods? (7 horizontal rows)
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Elements in the same horizontal row occupy the same highest principal electron shell (Period 3 elements fill the 3rd shell). Moving right adds one proton and one electron at a time, steadily shifting properties from metallic to non-metallic.
          </p>
        </div>
      </section>

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        {meta.methodNote} Midpoint of plotted scale:{' '}
        <span className="font-mono tabular-nums">
          {formatTrendValue(midVal, metric, settings.temperatureUnit)}
        </span>
        .
      </p>
    </div>
  );
}
