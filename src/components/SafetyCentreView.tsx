import {
  AlertTriangle,
  ArrowRight,
  Ban,
  BookOpen,
  CheckCircle2,
  Eye,
  Flame,
  Footprints,
  Hand,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  Shirt,
  Wind,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { APP_IMAGES, CATEGORY_MAP } from '../data/categories';
import { getElement } from '../data/elements';
import {
  ELEMENT_VS_COMPOUND_CASES,
  EMERGENCY_GUIDES,
  EXPOSURE_ROUTES,
  HAZARD_SYMBOLS,
  HAZARD_TOPICS,
  PPE_ITEMS,
  SAFETY_SCENARIOS,
  STORAGE_CLASSES,
} from '../data/safety';
import GhsPictogram from './GhsPictogram';
import ResilientImage from './ResilientImage';

interface SafetyCentreViewProps {
  onOpenElement: (atomicNumber: number) => void;
  onStartSafetyQuiz: () => void;
}

type SafetyTab = 'symbols' | 'hazards' | 'ppe-storage' | 'emergency' | 'scenarios';

const TABS: { id: SafetyTab; label: string }[] = [
  { id: 'symbols', label: 'Hazard symbols (GHS)' },
  { id: 'hazards', label: 'Hazard types' },
  { id: 'ppe-storage', label: 'PPE & storage' },
  { id: 'emergency', label: 'Emergency response' },
  { id: 'scenarios', label: 'Quick scenarios' },
];

function PpeIcon({ index }: { index: number }) {
  const cls = 'mt-0.5 h-5 w-5 shrink-0 text-blue-700 dark:text-blue-400';
  if (index === 0) return <Eye className={cls} aria-hidden="true" />;
  if (index === 1) return <Shirt className={cls} aria-hidden="true" />;
  if (index === 2) return <Hand className={cls} aria-hidden="true" />;
  if (index === 3) return <Footprints className={cls} aria-hidden="true" />;
  return <Wind className={cls} aria-hidden="true" />;
}

export default function SafetyCentreView({
  onOpenElement,
  onStartSafetyQuiz,
}: SafetyCentreViewProps) {
  const [activeTab, setActiveTab] = useState<SafetyTab>('symbols');
  const [selectedSymbolId, setSelectedSymbolId] = useState<string>(HAZARD_SYMBOLS[1].id);
  const [selectedHazardId, setSelectedHazardId] = useState<string>(HAZARD_TOPICS[0].id);
  const [selectedCaseId, setSelectedCaseId] = useState<string>(ELEMENT_VS_COMPOUND_CASES[0].id);
  const [selectedStorageId, setSelectedStorageId] = useState<string>(STORAGE_CLASSES[0].id);
  const [scenarioAnswers, setScenarioAnswers] = useState<Record<string, number>>({});

  const activeSymbol =
    HAZARD_SYMBOLS.find((item) => item.id === selectedSymbolId) ?? HAZARD_SYMBOLS[0];
  const activeHazard =
    HAZARD_TOPICS.find((item) => item.id === selectedHazardId) ?? HAZARD_TOPICS[0];
  const activeCase =
    ELEMENT_VS_COMPOUND_CASES.find((item) => item.id === selectedCaseId) ??
    ELEMENT_VS_COMPOUND_CASES[0];
  const activeStorage =
    STORAGE_CLASSES.find((item) => item.id === selectedStorageId) ?? STORAGE_CLASSES[0];

  const answeredCount = Object.keys(scenarioAnswers).length;
  const correctScenarioCount = SAFETY_SCENARIOS.filter(
    (scenario) => scenarioAnswers[scenario.id] === scenario.correctIndex,
  ).length;

  function handleSelectScenario(scenarioId: string, optionIndex: number) {
    setScenarioAnswers((prev) => {
      if (prev[scenarioId] !== undefined) return prev;
      return { ...prev, [scenarioId]: optionIndex };
    });
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      {/* Split editorial header */}
      <section className="grid grid-cols-1 gap-8 border-b border-slate-200 pb-8 lg:grid-cols-12 lg:items-stretch dark:border-slate-800">
        <div className="flex flex-col justify-between gap-6 lg:col-span-6">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
              Laboratory safety centre
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Learn how international hazard pictograms, chemical form, protective equipment, and sensible storage keep chemistry classrooms and laboratories safe.
            </p>
          </div>

          <div className="rounded-lg border border-amber-300/90 bg-amber-50/75 p-4 text-sm leading-relaxed text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/35 dark:text-amber-100">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
              <p>
                <span className="font-semibold">Educational reference only.</span> This guide supports general awareness and does not replace formal safety training, institutional procedures, qualified supervision, or a substance-specific Safety Data Sheet (SDS).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartSafetyQuiz}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              Take safety quiz
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('emergency')}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              Emergency guidance
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <ResilientImage
            src={APP_IMAGES.safetyBanner}
            alt="Chemical splash goggles, protective gloves, and a folded white laboratory coat neatly arranged on a clean bench"
            fallbackTitle="Laboratory protective equipment"
            className="aspect-[16/9] w-full object-cover lg:aspect-auto lg:h-full"
          />
        </div>
      </section>

      {/* Sub-section navigation */}
      <div
        role="tablist"
        aria-label="Safety topics"
        className="mt-6 flex flex-wrap gap-1.5 border-b border-slate-200 pb-4 dark:border-slate-800"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`safety-panel-${tab.id}`}
              id={`safety-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-10 cursor-pointer whitespace-nowrap rounded-md border px-3.5 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: GHS HAZARD SYMBOLS */}
      {activeTab === 'symbols' && (
        <section
          id="safety-panel-symbols"
          role="tabpanel"
          aria-labelledby="safety-tab-symbols"
          className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Standard hazard pictograms
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Select any of the nine UN GHS diamonds or the ISO 7010 ionising radiation trefoil to review its meaning and precautions.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
              {HAZARD_SYMBOLS.map((symbol) => {
                const isSelected = symbol.id === activeSymbol.id;
                return (
                  <button
                    key={symbol.id}
                    type="button"
                    onClick={() => setSelectedSymbolId(symbol.id)}
                    aria-pressed={isSelected}
                    className={`flex cursor-pointer flex-col items-center rounded-lg border p-3.5 text-center transition-colors ${
                      isSelected
                        ? 'border-blue-700 bg-blue-50/70 ring-1 ring-blue-700 dark:border-blue-400 dark:bg-blue-950/50 dark:ring-blue-400'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <GhsPictogram symbolId={symbol.id} size={58} />
                    <span className="mt-2 font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {symbol.code}
                    </span>
                    <span className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {symbol.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <article className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-center dark:border-slate-800">
                <div className="shrink-0 self-start rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
                  <GhsPictogram symbolId={activeSymbol.id} size={96} />
                </div>
                <div>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {activeSymbol.system} · {activeSymbol.code}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
                    {activeSymbol.name}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                    {activeSymbol.shortMeaning}
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {activeSymbol.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 md:grid-cols-2 dark:border-slate-800">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-200">
                    Primary risks
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    {activeSymbol.primaryRisks.map((risk) => (
                      <li key={risk} className="flex items-start gap-2">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                          aria-hidden="true"
                        />
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-200">
                    Key precautions
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    {activeSymbol.precautions.map((precaution) => (
                      <li key={precaution} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>{precaution}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-200">
                  Common examples
                </h4>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {activeSymbol.examples.join(' · ')}
                </p>
              </div>
            </article>
          </div>
        </section>
      )}

      {/* TAB 2: HAZARD TYPES & ELEMENT VS COMPOUND */}
      {activeTab === 'hazards' && (
        <section
          id="safety-panel-hazards"
          role="tabpanel"
          aria-labelledby="safety-tab-hazards"
          className="mt-8 space-y-12"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Core chemical hazard categories
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Understanding how a hazard behaves — not only its label — explains why concentration, ventilation, and physical form matter so much.
            </p>

            <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Select hazard category">
              {HAZARD_TOPICS.map((topic) => {
                const isSelected = topic.id === activeHazard.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setSelectedHazardId(topic.id)}
                    aria-pressed={isSelected}
                    className={`min-h-10 cursor-pointer whitespace-nowrap rounded-md border px-3.5 py-2 text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-blue-700 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-100'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {topic.shortLabel}
                  </button>
                );
              })}
            </div>

            <article className="mt-5 rounded-lg border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2.5">
                <Flame className="h-5 w-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <h3 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                  {activeHazard.title}
                </h3>
              </div>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {activeHazard.overview}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-8 border-t border-slate-200 pt-6 lg:grid-cols-12 dark:border-slate-800">
                <div className="lg:col-span-7">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-200">
                    Key factors to understand
                  </h4>
                  <ul className="mt-3 divide-y divide-slate-200 text-sm text-slate-600 dark:divide-slate-800 dark:text-slate-300">
                    {activeHazard.keyFactors.map((factor) => (
                      <li key={factor} className="py-3 leading-relaxed first:pt-0 last:pb-0">
                        {factor}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-6 lg:col-span-5">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-200">
                      Control measures
                    </h4>
                    <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                      {activeHazard.controlMeasures.map((measure) => (
                        <li key={measure} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                          <span>{measure}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-200">
                      Typical examples
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeHazard.examples}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </div>

          {/* Element vs compound comparison */}
          <div className="border-t border-slate-200 pt-10 dark:border-slate-800">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Same atoms, very different hazards
            </h2>
            <p className="mt-1.5 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
              A compound does not simply inherit the hazards of its pure elements. Compare how chemical bonding and solubility transform risk.
            </p>

            <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Select element versus compound case">
              {ELEMENT_VS_COMPOUND_CASES.map((item) => {
                const isSelected = item.id === activeCase.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedCaseId(item.id)}
                    aria-pressed={isSelected}
                    className={`min-h-10 cursor-pointer whitespace-nowrap rounded-md border px-3.5 py-2 text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.title}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-lg border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:divide-x md:divide-slate-200 dark:md:divide-slate-800">
                <div>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    Form A · {activeCase.elementSide.formula}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-slate-950 dark:text-white">
                    {activeCase.elementSide.label}
                  </h3>
                  <p
                    className={`mt-2 inline-flex items-center gap-1.5 text-xs font-semibold ${
                      /^(low|non-)/i.test(activeCase.elementSide.hazard)
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-orange-700 dark:text-orange-300'
                    }`}
                  >
                    {/^(low|non-)/i.test(activeCase.elementSide.hazard) ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    Hazard level: {activeCase.elementSide.hazard}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeCase.elementSide.detail}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {activeCase.elementSide.symbolNumbers.map((num) => {
                      const el = getElement(num);
                      const cat = CATEGORY_MAP[el.category];
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => onOpenElement(num)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition-opacity hover:opacity-80 ${cat.tileClass}`}
                        >
                          <span className="font-mono font-bold">{el.symbol}</span>
                          <span>Inspect {el.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-6 md:border-t-0 md:pl-8 md:pt-0 dark:border-slate-800">
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    Form B · {activeCase.compoundSide.formula}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-slate-950 dark:text-white">
                    {activeCase.compoundSide.label}
                  </h3>
                  <p
                    className={`mt-2 inline-flex items-center gap-1.5 text-xs font-semibold ${
                      /^(low|non-)/i.test(activeCase.compoundSide.hazard)
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-orange-700 dark:text-orange-300'
                    }`}
                  >
                    {/^(low|non-)/i.test(activeCase.compoundSide.hazard) ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    Hazard level: {activeCase.compoundSide.hazard}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeCase.compoundSide.detail}
                  </p>
                </div>
              </div>

              <p className="mt-6 border-t border-slate-200 pt-5 text-sm font-medium text-slate-800 dark:border-slate-800 dark:text-slate-200">
                Key takeaway: {activeCase.takeaway}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: PPE, EXPOSURE ROUTES & STORAGE */}
      {activeTab === 'ppe-storage' && (
        <section
          id="safety-panel-ppe-storage"
          role="tabpanel"
          aria-labelledby="safety-tab-ppe-storage"
          className="mt-8 space-y-12"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Protective equipment &amp; engineering controls
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                PPE is the final barrier after eliminating hazards and using engineering controls such as fume hoods.
              </p>
              <ul className="mt-5 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {PPE_ITEMS.map((item, idx) => (
                  <li key={item.title} className="flex items-start gap-4 py-5">
                    <PpeIcon index={idx} />
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                        {item.when}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Four routes of exposure
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Good laboratory habits block each pathway before a substance can enter the body.
              </p>
              <div className="mt-5 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
                {EXPOSURE_ROUTES.map((item, idx) => (
                  <div key={item.route} className="p-5">
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      Route 0{idx + 1}
                    </p>
                    <h3 className="mt-0.5 font-display text-base font-bold text-slate-950 dark:text-white">
                      {item.route}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">Prevention:</span>{' '}
                      {item.prevention}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Storage segregation */}
          <div className="border-t border-slate-200 pt-10 dark:border-slate-800">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Chemical storage &amp; segregation
            </h2>
            <p className="mt-1.5 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
              Always group chemicals by hazard compatibility first — never purely alphabetically. Select a storage class to check where it belongs and what it must be kept away from.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="flex flex-col gap-1.5 lg:col-span-4" role="group" aria-label="Select chemical storage class">
                {STORAGE_CLASSES.map((cls) => {
                  const isSelected = cls.id === activeStorage.id;
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => setSelectedStorageId(cls.id)}
                      aria-pressed={isSelected}
                      className={`min-h-11 cursor-pointer rounded-md border px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                        isSelected
                          ? 'border-blue-700 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-100'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {cls.name}
                    </button>
                  );
                })}
              </div>

              <article className="rounded-lg border border-slate-200 bg-white p-6 sm:p-7 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  {activeStorage.name}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Examples: {activeStorage.examples}
                </p>

                <dl className="mt-5 grid grid-cols-1 gap-6 border-t border-slate-200 pt-5 md:grid-cols-2 dark:border-slate-800">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-200">
                      Recommended storage
                    </dt>
                    <dd className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeStorage.containerAndPlace}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-200">
                      Keep strictly away from
                    </dt>
                    <dd className="mt-2">
                      <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                        {activeStorage.keepAwayFrom.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Ban
                              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                </dl>

                <p className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-white">Practical tip:</span>{' '}
                  {activeStorage.keyTip}
                </p>
              </article>
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: EMERGENCY RESPONSE */}
      {activeTab === 'emergency' && (
        <section
          id="safety-panel-emergency"
          role="tabpanel"
          aria-labelledby="safety-tab-emergency"
          className="mt-8"
        >
          <div className="max-w-3xl">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              General emergency response steps
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              In any real incident, alert nearby people, notify a supervisor or trained responder, and contact local emergency services immediately when there is injury, fire, or uncontrolled release.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {EMERGENCY_GUIDES.map((guide) => (
              <article
                key={guide.title}
                className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  {guide.title}
                </h3>
                <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {guide.steps.map((step, index) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 font-mono text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}

            <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-100/70 p-6 dark:border-slate-800 dark:bg-slate-900/60">
              <div>
                <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                  <BookOpen className="h-5 w-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold">
                    Before you begin any practical work
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Check the location of the nearest emergency eyewash, safety shower, fire alarm call point, spill kit, fire exits, and Safety Data Sheet (SDS) folder before opening any reagent bottle.
                </p>
              </div>
              <p className="mt-5 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
                Certain specialised substances (for example hydrofluoric acid or water-reactive alkali metals) require unique medical or firefighting steps — always follow the exact SDS and local institutional protocol.
              </p>
            </article>
          </div>
        </section>
      )}

      {/* TAB 5: QUICK SCENARIOS */}
      {activeTab === 'scenarios' && (
        <section
          id="safety-panel-scenarios"
          role="tabpanel"
          aria-labelledby="safety-tab-scenarios"
          className="mt-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Practice safety decisions
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Work through four everyday laboratory and household scenarios with immediate explanations.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                {answeredCount} / {SAFETY_SCENARIOS.length} answered · {correctScenarioCount} correct
              </span>
              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={() => setScenarioAnswers({})}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {SAFETY_SCENARIOS.map((scenario, sIdx) => {
              const chosen = scenarioAnswers[scenario.id];
              const isAnswered = chosen !== undefined;
              const isCorrect = chosen === scenario.correctIndex;

              return (
                <article key={scenario.id} className="py-7">
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    Scenario {sIdx + 1} of {SAFETY_SCENARIOS.length}
                  </p>
                  <h3 className="mt-1.5 max-w-3xl font-display text-lg font-bold text-slate-950 dark:text-white">
                    {scenario.prompt}
                  </h3>

                  <div className="mt-4 grid max-w-3xl grid-cols-1 gap-2.5">
                    {scenario.options.map((option, optIdx) => {
                      const isThisChosen = chosen === optIdx;
                      const isThisCorrect = optIdx === scenario.correctIndex;

                      let btnClass =
                        'border-slate-200 bg-white text-slate-800 hover:border-blue-500 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:bg-blue-950/30';
                      if (isAnswered) {
                        if (isThisCorrect) {
                          btnClass =
                            'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/45 dark:text-emerald-100';
                        } else if (isThisChosen) {
                          btnClass =
                            'border-rose-600 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/45 dark:text-rose-100';
                        } else {
                          btnClass =
                            'border-slate-200 bg-slate-50/70 text-slate-500 dark:border-slate-800/80 dark:bg-slate-900/50 dark:text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleSelectScenario(scenario.id, optIdx)}
                          className={`flex min-h-11 items-start justify-between gap-3 rounded-md border px-4 py-3 text-left text-sm transition-colors ${
                            isAnswered ? 'cursor-default' : 'cursor-pointer'
                          } ${btnClass}`}
                        >
                          <span>{option}</span>
                          {isAnswered && isThisCorrect && (
                            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              Best choice
                            </span>
                          )}
                          {isAnswered && isThisChosen && !isThisCorrect && (
                            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                              <XCircle className="h-4 w-4" aria-hidden="true" />
                              Unsafe
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      aria-live="polite"
                      className="mt-4 max-w-3xl rounded-md border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    >
                      <span
                        className={`font-semibold ${
                          isCorrect
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {isCorrect ? 'Correct.' : 'Not the safest option.'}
                      </span>{' '}
                      {scenario.explanation}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                Ready for the full Safety Awareness assessment?
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Test your knowledge across pictograms, chemical handling, storage, and emergency response.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartSafetyQuiz}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              Launch safety quiz
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
