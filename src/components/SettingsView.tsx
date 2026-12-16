import { Moon, Sun, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SOURCES_LIST } from '../data/categories';
import type { DetailLevel, TemperatureUnit, UserProgress, UserSettings } from '../types/chemistry';

interface SettingsViewProps {
  settings: UserSettings;
  progress: UserProgress;
  onUpdateSettings: (next: UserSettings) => void;
  onResetProgress: () => void;
}

const TEMP_OPTIONS: { id: TemperatureUnit; label: string }[] = [
  { id: 'C', label: 'Celsius (°C)' },
  { id: 'K', label: 'Kelvin (K)' },
  { id: 'F', label: 'Fahrenheit (°F)' },
];

const DEPTH_OPTIONS: { id: DetailLevel; label: string }[] = [
  { id: 'simple', label: 'Simple guide' },
  { id: 'scientific', label: 'Scientific detail' },
];

export default function SettingsView({
  settings,
  progress,
  onUpdateSettings,
  onResetProgress,
}: SettingsViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const exploredCount = progress.exploredElements.length;
  const exploredPct = Math.round((exploredCount / 118) * 100);
  const attemptsCount = progress.quizAttempts.length;

  const averageScore = useMemo(() => {
    if (progress.quizAttempts.length === 0) return null;
    const sum = progress.quizAttempts.reduce(
      (acc, a) => acc + (a.total > 0 ? (a.score / a.total) * 100 : 0),
      0,
    );
    return Math.round(sum / progress.quizAttempts.length);
  }, [progress.quizAttempts]);

  function update<K extends keyof UserSettings>(key: K, value: UserSettings[K]) {
    onUpdateSettings({ ...settings, [key]: value });
  }

  function handleConfirmReset() {
    onResetProgress();
    setConfirmingReset(false);
  }

  return (
    <div className="mx-auto max-w-[1040px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <div className="max-w-2xl border-b border-slate-200 pb-6 dark:border-slate-800">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
          Settings &amp; sources
        </h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
          Adjust display units, reading depth, and accessibility preferences, manage your browser-saved progress, and review scientific data references.
        </p>
      </div>

      <div className="mt-8 space-y-10">
        {/* Display & units */}
        <section>
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            Display &amp; units
          </h2>
          <div className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white px-5 sm:px-6 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Appearance</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Switch between the daylight atlas theme and dark mode.
                </p>
              </div>
              <div className="flex gap-1.5" role="group" aria-label="Appearance theme">
                <button
                  type="button"
                  onClick={() => update('theme', 'light')}
                  aria-pressed={settings.theme === 'light'}
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors ${
                    settings.theme === 'light'
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => update('theme', 'dark')}
                  aria-pressed={settings.theme === 'dark'}
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors ${
                    settings.theme === 'dark'
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  Dark
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Temperature unit
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Applies across element profiles, comparisons, trend charts, and the phase simulator.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Temperature unit">
                {TEMP_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update('temperatureUnit', opt.id)}
                    aria-pressed={settings.temperatureUnit === opt.id}
                    className={`min-h-10 cursor-pointer whitespace-nowrap rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                      settings.temperatureUnit === opt.id
                        ? 'border-blue-700 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-100'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Default explanation depth
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose whether Element Explorer opens in Simple guide or Scientific detail first.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Default explanation depth">
                {DEPTH_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update('defaultDetailLevel', opt.id)}
                    aria-pressed={settings.defaultDetailLevel === opt.id}
                    className={`min-h-10 cursor-pointer whitespace-nowrap rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                      settings.defaultDetailLevel === opt.id
                        ? 'border-blue-700 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-100'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Accessibility & motion */}
        <section>
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            Accessibility &amp; motion
          </h2>
          <div className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white px-5 sm:px-6 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-4 py-5">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Show category symbols on periodic tiles
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Adds a distinct geometric marker alongside colour so element groups can be distinguished without relying on hue alone.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showCategoryGlyphs}
                onClick={() => update('showCategoryGlyphs', !settings.showCategoryGlyphs)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                  settings.showCategoryGlyphs
                    ? 'border-blue-700 bg-blue-700 dark:border-blue-500 dark:bg-blue-500'
                    : 'border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                <span className="sr-only">Show category symbols on periodic tiles</span>
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                    settings.showCategoryGlyphs ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-5">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Reduce diagram animations
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pauses orbiting electron shells and particle motion. Operating-system reduced-motion preferences are also respected automatically.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.reduceMotion}
                onClick={() => update('reduceMotion', !settings.reduceMotion)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                  settings.reduceMotion
                    ? 'border-blue-700 bg-blue-700 dark:border-blue-500 dark:bg-blue-500'
                    : 'border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                <span className="sr-only">Reduce diagram animations</span>
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                    settings.reduceMotion ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Local progress */}
        <section>
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            Local learning progress
          </h2>
          <div className="mt-4 rounded-lg border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Elements explored</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">
                  {exploredCount} <span className="text-sm font-normal text-slate-500">/ 118</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Assessments completed</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">
                  {attemptsCount}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Average quiz score</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">
                  {averageScore !== null ? `${averageScore}%` : '—'}
                </dd>
              </div>
            </dl>

            <div className="mt-5" aria-hidden="true">
              <svg
                viewBox="0 0 1180 8"
                preserveAspectRatio="none"
                className="h-2 w-full overflow-hidden rounded-full"
              >
                <rect x="0" y="0" width="1180" height="8" className="fill-slate-200 dark:fill-slate-800" />
                <rect
                  x="0"
                  y="0"
                  width={Math.min(1180, exploredCount * 10)}
                  height="8"
                  className="fill-blue-700 dark:fill-blue-500"
                />
              </svg>
              <p className="mt-1.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                {exploredPct}% of the periodic table opened
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
              <p className="max-w-xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Progress and preferences are saved only in this browser&apos;s local storage. No account is required and no learning history is uploaded.
              </p>

              {!confirmingReset ? (
                <button
                  type="button"
                  disabled={exploredCount === 0 && attemptsCount === 0}
                  onClick={() => setConfirmingReset(true)}
                  className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-rose-700 transition-colors hover:border-rose-300 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-950 dark:text-rose-400 dark:hover:border-rose-800 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset progress
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Clear all saved progress?
                  </span>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="min-h-9 cursor-pointer rounded-md bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-800 dark:bg-rose-600 dark:hover:bg-rose-500"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="min-h-9 cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Scientific sources */}
        <section>
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            Scientific sources &amp; data standards
          </h2>
          <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {SOURCES_LIST.map((source) => (
              <div key={source.name} className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12">
                <p className="text-sm font-semibold text-slate-950 sm:col-span-4 dark:text-white">
                  {source.name}
                </p>
                <p className="text-sm leading-relaxed text-slate-600 sm:col-span-8 dark:text-slate-300">
                  {source.detail}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Physical states are listed at standard reference conditions (25 °C, 100 kPa). Radioactive elements without stable terrestrial isotopes display the mass number of a longest-lived isotope in brackets, except thorium, protactinium, and uranium which carry CIAAW standard atomic weights. Unmeasured properties — notably for superheavy elements (104–118) — are marked honestly as &ldquo;Not established&rdquo; rather than interpolated.
          </p>
        </section>
      </div>
    </div>
  );
}
