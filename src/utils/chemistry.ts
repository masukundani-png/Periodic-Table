import { ELEMENT_SEARCH_ALIASES } from '../data/categories';
import type {
  ElementData,
  TemperatureUnit,
  TrendMetric,
  UserProgress,
  UserSettings,
} from '../types/chemistry';

const SETTINGS_KEY = 'element_explorer_settings_v1';
const PROGRESS_KEY = 'element_explorer_progress_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  temperatureUnit: 'C',
  defaultDetailLevel: 'simple',
  showCategoryGlyphs: false,
  reduceMotion: false,
};

export const DEFAULT_PROGRESS: UserProgress = {
  exploredElements: [],
  quizAttempts: [],
  lastElementNumber: 8, // Oxygen featured in Journey 1
};

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      temperatureUnit: parsed.temperatureUnit === 'K' || parsed.temperatureUnit === 'F' ? parsed.temperatureUnit : 'C',
      defaultDetailLevel: parsed.defaultDetailLevel === 'scientific' ? 'scientific' : 'simple',
      showCategoryGlyphs: Boolean(parsed.showCategoryGlyphs),
      reduceMotion: Boolean(parsed.reduceMotion),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      exploredElements: Array.isArray(parsed.exploredElements)
        ? parsed.exploredElements.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 118)
        : [],
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts.slice(0, 50) : [],
      lastElementNumber:
        typeof parsed.lastElementNumber === 'number' && parsed.lastElementNumber >= 1 && parsed.lastElementNumber <= 118
          ? parsed.lastElementNumber
          : 8,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function convertTemperature(kelvin: number, unit: TemperatureUnit): number {
  if (unit === 'K') return kelvin;
  if (unit === 'C') return kelvin - 273.15;
  return (kelvin - 273.15) * (9 / 5) + 32;
}

export function formatTemperature(kelvin: number | null, unit: TemperatureUnit, decimals = 1): string {
  if (kelvin === null) return 'Not established';
  const val = convertTemperature(kelvin, unit);
  const symbol = unit === 'K' ? 'K' : unit === 'C' ? '°C' : '°F';
  const formatted = Number.isInteger(Number(val.toFixed(decimals))) && decimals > 0
    ? val.toFixed(0)
    : val.toFixed(decimals);
  return `${formatted} ${symbol}`;
}

export function formatTemperatureCompact(kelvin: number | null, unit: TemperatureUnit): string {
  if (kelvin === null) return '—';
  const val = convertTemperature(kelvin, unit);
  return `${Math.round(val)}`;
}

export function temperatureUnitSymbol(unit: TemperatureUnit): string {
  return unit === 'K' ? 'K' : unit === 'C' ? '°C' : '°F';
}

export function formatDensity(el: ElementData): string {
  if (el.density === null) return 'Not established';
  return `${el.density} ${el.densityUnit}`;
}

export function toSuperscript(n: number | string): string {
  const map: Record<string, string> = {
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
    '+': '⁺',
    '-': '⁻',
    '−': '⁻',
  };
  return String(n)
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('');
}

export function getMetallicIndex(el: ElementData): number {
  if (el.category === 'noble-gas') return 1;
  if (el.category === 'nonmetal' || el.category === 'halogen') return 2;
  if (el.category === 'metalloid') return 3;
  return 4;
}

export function getTrendValue(el: ElementData, metric: TrendMetric): number | null {
  switch (metric) {
    case 'atomicRadius':
      return el.atomicRadius;
    case 'electronegativity':
      return el.electronegativity;
    case 'ionisationEnergy':
      return el.ionisationEnergy;
    case 'electronAffinity':
      return el.electronAffinity;
    case 'metallicCharacter':
      return getMetallicIndex(el);
    case 'meltingPointK':
      return el.meltingPointK;
    case 'density':
      // Exclude gases (g/L) so solid/liquid scale remains readable and unit-consistent
      return el.densityUnit === 'g/cm³' ? el.density : null;
  }
}

export function formatTrendValue(
  value: number | null,
  metric: TrendMetric,
  unit: TemperatureUnit,
  compact = false,
): string {
  if (value === null) return compact ? '—' : 'Not established';
  switch (metric) {
    case 'atomicRadius':
      return compact ? `${Math.round(value)}` : `${value} pm`;
    case 'electronegativity':
      return compact ? value.toFixed(2) : `${value.toFixed(2)} Pauling`;
    case 'ionisationEnergy':
      return compact ? `${Math.round(value)}` : `${Math.round(value)} kJ/mol`;
    case 'electronAffinity':
      return compact ? `${Math.round(value)}` : `${Math.round(value)} kJ/mol`;
    case 'metallicCharacter': {
      const labels = ['', 'Noble gas', 'Non-metal', 'Metalloid', 'Metal'];
      const short = ['', 'NG', 'NM', 'MD', 'M'];
      return compact ? short[value] ?? '—' : labels[value] ?? '—';
    }
    case 'meltingPointK':
      return compact ? formatTemperatureCompact(value, unit) : formatTemperature(value, unit, 1);
    case 'density':
      return compact ? (value >= 10 ? value.toFixed(1) : value.toFixed(2)) : `${value} g/cm³`;
  }
}

/** Sequential, colour-blind-friendly 7-step cobalt-to-amber/navy Tailwind ramp */
export function getHeatmapClass(t: number | null): string {
  if (t === null || Number.isNaN(t)) {
    return 'trend-missing-cell bg-slate-100/80 border-slate-200 text-slate-400 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-500';
  }
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped < 0.14) {
    return 'bg-sky-50 border-sky-200 text-slate-900 dark:bg-sky-950/60 dark:border-sky-900 dark:text-sky-100';
  }
  if (clamped < 0.28) {
    return 'bg-sky-100 border-sky-300 text-slate-900 dark:bg-sky-900/70 dark:border-sky-800 dark:text-sky-50';
  }
  if (clamped < 0.42) {
    return 'bg-sky-200 border-sky-400 text-slate-950 dark:bg-sky-800/80 dark:border-sky-700 dark:text-white';
  }
  if (clamped < 0.57) {
    return 'bg-blue-400/80 border-blue-500 text-slate-950 dark:bg-blue-700 dark:border-blue-600 dark:text-white';
  }
  if (clamped < 0.72) {
    return 'bg-blue-600 border-blue-700 text-white dark:bg-blue-600 dark:border-blue-500 dark:text-white';
  }
  if (clamped < 0.86) {
    return 'bg-blue-800 border-blue-900 text-white dark:bg-indigo-500 dark:border-indigo-400 dark:text-white';
  }
  return 'bg-slate-900 border-slate-950 text-white dark:bg-amber-400 dark:border-amber-300 dark:text-slate-950';
}

export function getMetallicClass(index: number): string {
  switch (index) {
    case 1:
      return 'bg-violet-100 border-violet-300 text-violet-950 dark:bg-violet-950/70 dark:border-violet-700 dark:text-violet-100';
    case 2:
      return 'bg-sky-100 border-sky-300 text-sky-950 dark:bg-sky-950/70 dark:border-sky-700 dark:text-sky-100';
    case 3:
      return 'bg-emerald-200 border-emerald-400 text-emerald-950 dark:bg-emerald-800/70 dark:border-emerald-600 dark:text-emerald-50';
    default:
      return 'bg-blue-700 border-blue-800 text-white dark:bg-blue-600 dark:border-blue-400 dark:text-white';
  }
}

export function searchElements(elements: ElementData[], query: string): ElementData[] {
  const q = query.trim().toLowerCase();
  if (!q) return elements;

  const scored: { el: ElementData; score: number }[] = [];
  for (const el of elements) {
    const numStr = String(el.number);
    const sym = el.symbol.toLowerCase();
    const name = el.name.toLowerCase();
    const aliases = ELEMENT_SEARCH_ALIASES[el.number] ?? [];

    let score = 0;
    if (numStr === q || sym === q || name === q || aliases.includes(q)) {
      score = 100;
    } else if (sym.startsWith(q)) {
      score = 90;
    } else if (name.startsWith(q) || aliases.some((a) => a.startsWith(q))) {
      score = 80;
    } else if (numStr.startsWith(q) && /^\d+$/.test(q)) {
      score = 70;
    } else if (name.includes(q) || aliases.some((a) => a.includes(q))) {
      score = 50;
    } else if (sym.includes(q)) {
      score = 40;
    }

    if (score > 0) scored.push({ el, score });
  }

  return scored.sort((a, b) => b.score - a.score || a.el.number - b.el.number).map((s) => s.el);
}

export function getPhaseAtTemperature(el: ElementData, tempK: number): 'Solid' | 'Liquid' | 'Gas' | 'Unknown' {
  if (el.meltingPointK === null && el.boilingPointK === null) return 'Unknown';
  if (el.boilingPointK !== null && tempK >= el.boilingPointK) return 'Gas';
  if (el.meltingPointK !== null && tempK < el.meltingPointK) return 'Solid';
  if (el.meltingPointK !== null && tempK >= el.meltingPointK) {
    if (el.boilingPointK === null) return 'Unknown';
    return 'Liquid';
  }
  return 'Unknown';
}

export function buildComparisonInsights(selected: ElementData[], unit: TemperatureUnit): string[] {
  if (selected.length < 2) return [];
  const insights: string[] = [];

  const withRadius = selected.filter((e) => e.atomicRadius !== null);
  if (withRadius.length >= 2) {
    const sorted = [...withRadius].sort((a, b) => (b.atomicRadius ?? 0) - (a.atomicRadius ?? 0));
    const largest = sorted[0];
    const smallest = sorted[sorted.length - 1];
    if (largest.atomicRadius !== smallest.atomicRadius) {
      insights.push(
        `Atomic size: ${largest.name} (${largest.atomicRadius} pm) is larger than ${smallest.name} (${smallest.atomicRadius} pm), a difference of ${(largest.atomicRadius ?? 0) - (smallest.atomicRadius ?? 0)} pm.`,
      );
    }
  }

  const withEn = selected.filter((e) => e.electronegativity !== null);
  if (withEn.length >= 2) {
    const sorted = [...withEn].sort((a, b) => (b.electronegativity ?? 0) - (a.electronegativity ?? 0));
    const hi = sorted[0];
    const lo = sorted[sorted.length - 1];
    const diff = Number(((hi.electronegativity ?? 0) - (lo.electronegativity ?? 0)).toFixed(2));
    let bondHint = 'comparable attraction for bonding electrons';
    if (diff >= 1.7) {
      bondHint = 'a large gap commonly associated with ionic bonding between a metal and non-metal';
    } else if (diff >= 0.4) {
      bondHint = 'a moderate gap typically consistent with polar covalent sharing';
    }
    insights.push(
      `Electronegativity: ${hi.name} (${hi.electronegativity?.toFixed(2)}) exceeds ${lo.name} (${lo.electronegativity?.toFixed(2)}) by ${diff} on the Pauling scale — ${bondHint}.`,
    );
  }

  const withMp = selected.filter((e) => e.meltingPointK !== null);
  if (withMp.length >= 2) {
    const sorted = [...withMp].sort((a, b) => (b.meltingPointK ?? 0) - (a.meltingPointK ?? 0));
    insights.push(
      `Melting point: ${sorted[0].name} melts highest at ${formatTemperature(sorted[0].meltingPointK, unit, 0)}, while ${sorted[sorted.length - 1].name} melts lowest at ${formatTemperature(sorted[sorted.length - 1].meltingPointK, unit, 0)}.`,
    );
  }

  const periods = new Set(selected.map((e) => e.period));
  const groups = new Set(selected.map((e) => e.group).filter((g) => g !== null));
  if (periods.size === 1) {
    insights.push(`Periodic placement: All selected elements lie in Period ${selected[0].period}, so they share the same number of occupied electron shells (${selected[0].shells.length}).`);
  } else if (groups.size === 1 && selected.every((e) => e.group !== null)) {
    insights.push(`Periodic placement: All selected elements belong to Group ${selected[0].group}, giving them related outer-shell valence chemistry.`);
  }

  return insights;
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function getHazardTextClass(level: ElementData['safety']['level']): string {
  switch (level) {
    case 'Low':
      return 'text-emerald-700 dark:text-emerald-300';
    case 'Moderate':
      return 'text-amber-700 dark:text-amber-300';
    case 'High':
      return 'text-orange-700 dark:text-orange-300';
    case 'Extreme':
      return 'text-rose-700 dark:text-rose-300';
  }
}
