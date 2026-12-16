import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORY_MAP, QUIZ_TOPIC_LABELS } from '../data/categories';
import { getElement } from '../data/elements';
import { QUIZ_QUESTIONS } from '../data/questions';
import type {
  AppView,
  QuizAttempt,
  QuizDifficulty,
  QuizFormat,
  QuizQuestion,
  QuizTopic,
  UserProgress,
  UserSettings,
} from '../types/chemistry';
import { formatDuration, formatShortDate } from '../utils/chemistry';
import BohrAtomSvg from './BohrAtomSvg';
import GhsPictogram from './GhsPictogram';

interface AssessmentViewProps {
  initialTopic?: QuizTopic | 'all';
  progress: UserProgress;
  settings: UserSettings;
  onSaveAttempt: (attempt: QuizAttempt) => void;
  onOpenElement: (atomicNumber: number) => void;
  onNavigate: (view: AppView) => void;
}

type QuizPhase = 'setup' | 'active' | 'summary';

interface AnswerRecord {
  question: QuizQuestion;
  chosenIndex: number | null; // null indicates timer expired
  isCorrect: boolean;
}

const TOPIC_OPTIONS: (QuizTopic | 'all')[] = [
  'all',
  'element-identification',
  'atomic-structure',
  'periodic-trends',
  'bonding-reactions',
  'applications',
  'safety',
];

const DIFFICULTY_OPTIONS: { id: QuizDifficulty | 'all'; label: string }[] = [
  { id: 'all', label: 'All levels' },
  { id: 'foundation', label: 'Foundation' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

const DIFFICULTY_LABELS: Record<QuizDifficulty | 'all', string> = {
  all: 'All levels',
  foundation: 'Foundation',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

const FORMAT_LABELS: Record<QuizFormat, string> = {
  'multiple-choice': 'Multiple choice',
  'true-false': 'True or false',
  identification: 'Identification',
};

const COUNT_OPTIONS = [5, 10, 15] as const;
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const QUESTION_TIME_LIMIT_SEC = 60;

function shuffleQuestions(items: QuizQuestion[]): QuizQuestion[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getScoreGuidance(pct: number): string {
  if (pct >= 90) return 'Strong command of the material covered in this set.';
  if (pct >= 70) return 'Solid understanding — review the missed explanations below to sharpen fine details.';
  if (pct >= 50) return 'Good progress. Revisiting the linked element profiles will help reinforce key concepts.';
  return 'A helpful diagnostic baseline. Try exploring the Periodic Table, Trends, or Safety guides and retake when ready.';
}

export default function AssessmentView({
  initialTopic = 'all',
  progress,
  settings,
  onSaveAttempt,
  onOpenElement,
  onNavigate,
}: AssessmentViewProps) {
  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [selectedTopic, setSelectedTopic] = useState<QuizTopic | 'all'>(initialTopic);
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuizDifficulty | 'all'>('all');
  const [requestedCount, setRequestedCount] = useState<number>(10);
  const [randomise, setRandomise] = useState<boolean>(true);
  const [timedMode, setTimedMode] = useState<boolean>(false);

  const [deck, setDeck] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(QUESTION_TIME_LIMIT_SEC);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);

  const startedAtRef = useRef<number>(Date.now());

  const matchingPool = useMemo(
    () =>
      QUIZ_QUESTIONS.filter((q) => {
        if (selectedTopic !== 'all' && q.topic !== selectedTopic) return false;
        if (selectedDifficulty !== 'all' && q.difficulty !== selectedDifficulty) return false;
        return true;
      }),
    [selectedTopic, selectedDifficulty],
  );

  const effectiveCount = Math.min(requestedCount, matchingPool.length);
  const currentQuestion = deck[currentIndex];
  const isQuestionAnswered = selectedOption !== null || timedOut;

  // Countdown timer for optional timed mode
  useEffect(() => {
    if (phase !== 'active' || !timedMode || isQuestionAnswered || !currentQuestion) {
      return;
    }
    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [phase, timedMode, isQuestionAnswered, currentQuestion, currentIndex]);

  // Record timeout cleanly when timer reaches zero
  useEffect(() => {
    if (phase !== 'active' || !timedMode || !currentQuestion) return;
    if (secondsLeft === 0 && !isQuestionAnswered) {
      setTimedOut(true);
      setRecords((prev) => [
        ...prev,
        { question: currentQuestion, chosenIndex: null, isCorrect: false },
      ]);
    }
  }, [phase, timedMode, secondsLeft, isQuestionAnswered, currentQuestion]);

  const historyStats = useMemo(() => {
    const attempts = progress.quizAttempts;
    if (attempts.length === 0) return null;
    const percentages = attempts.map((a) => (a.total > 0 ? Math.round((a.score / a.total) * 100) : 0));
    const avg = Math.round(percentages.reduce((sum, p) => sum + p, 0) / percentages.length);
    const best = Math.max(...percentages);
    return { count: attempts.length, avg, best };
  }, [progress.quizAttempts]);

  const summaryBreakdown = useMemo(() => {
    const map = new Map<QuizTopic, { correct: number; total: number }>();
    for (const rec of records) {
      const entry = map.get(rec.question.topic) ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (rec.isCorrect) entry.correct += 1;
      map.set(rec.question.topic, entry);
    }
    return Array.from(map.entries()).map(([topic, stats]) => ({
      topic,
      label: QUIZ_TOPIC_LABELS[topic],
      ...stats,
    }));
  }, [records]);

  function startQuiz() {
    if (matchingPool.length === 0) return;
    const ordered = randomise ? shuffleQuestions(matchingPool) : [...matchingPool];
    const chosenDeck = ordered.slice(0, effectiveCount);
    setDeck(chosenDeck);
    setCurrentIndex(0);
    setSelectedOption(null);
    setTimedOut(false);
    setSecondsLeft(QUESTION_TIME_LIMIT_SEC);
    setRecords([]);
    setLastAttempt(null);
    startedAtRef.current = Date.now();
    setPhase('active');
    window.scrollTo({ top: 0, behavior: settings.reduceMotion ? 'auto' : 'smooth' });
  }

  function handleSelectOption(optionIndex: number) {
    if (!currentQuestion || isQuestionAnswered) return;
    const isCorrect = optionIndex === currentQuestion.correctIndex;
    setSelectedOption(optionIndex);
    setRecords((prev) => [
      ...prev,
      { question: currentQuestion, chosenIndex: optionIndex, isCorrect },
    ]);
  }

  function handleNextQuestion() {
    if (currentIndex + 1 < deck.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setTimedOut(false);
      setSecondsLeft(QUESTION_TIME_LIMIT_SEC);
      return;
    }

    const score = records.filter((r) => r.isCorrect).length;
    const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    const attempt: QuizAttempt = {
      id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      completedAt: new Date().toISOString(),
      topic: selectedTopic,
      difficulty: selectedDifficulty,
      score,
      total: deck.length,
      durationSec,
    };
    setLastAttempt(attempt);
    onSaveAttempt(attempt);
    setPhase('summary');
    window.scrollTo({ top: 0, behavior: settings.reduceMotion ? 'auto' : 'smooth' });
  }

  // ==================== SETUP PHASE ====================
  if (phase === 'setup') {
    return (
      <div className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="max-w-2xl border-b border-slate-200 pb-6 dark:border-slate-800">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            Knowledge assessment
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
            Check your understanding across {QUIZ_QUESTIONS.length} curated questions covering symbols, atomic structure, periodic trends, bonding, applications, and laboratory safety.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Configuration panel */}
          <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Configure a practice quiz
            </h2>

            {/* Topic selection */}
            <fieldset className="mt-6">
              <legend className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-200">
                Topic
              </legend>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {TOPIC_OPTIONS.map((topic) => {
                  const isSelected = selectedTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setSelectedTopic(topic)}
                      aria-pressed={isSelected}
                      className={`min-h-10 cursor-pointer whitespace-nowrap rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                        isSelected
                          ? 'border-blue-700 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-100'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {QUIZ_TOPIC_LABELS[topic]}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Difficulty selection */}
            <fieldset className="mt-6 border-t border-slate-200 pt-6 dark:border-slate-800">
              <legend className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-200">
                Difficulty level
              </legend>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {DIFFICULTY_OPTIONS.map((diff) => {
                  const isSelected = selectedDifficulty === diff.id;
                  return (
                    <button
                      key={diff.id}
                      type="button"
                      onClick={() => setSelectedDifficulty(diff.id)}
                      aria-pressed={isSelected}
                      className={`min-h-10 cursor-pointer whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-medium transition-colors ${
                        isSelected
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {diff.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Question count */}
            <fieldset className="mt-6 border-t border-slate-200 pt-6 dark:border-slate-800">
              <div className="flex items-baseline justify-between gap-2">
                <legend className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-200">
                  Number of questions
                </legend>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {matchingPool.length} matching
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {COUNT_OPTIONS.map((count) => {
                  const isSelected = requestedCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setRequestedCount(count)}
                      aria-pressed={isSelected}
                      className={`min-h-10 min-w-16 cursor-pointer rounded-md border px-3.5 py-2 font-mono text-xs font-medium tabular-nums transition-colors ${
                        isSelected
                          ? 'border-blue-700 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-100'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Toggles */}
            <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              <div className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    Randomise question order
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Shuffle the selection each time you start an assessment.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={randomise}
                  onClick={() => setRandomise((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                    randomise
                      ? 'border-blue-700 bg-blue-700 dark:border-blue-500 dark:bg-blue-500'
                      : 'border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  <span className="sr-only">Randomise question order</span>
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                      randomise ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    Timed mode ({QUESTION_TIME_LIMIT_SEC}s per question)
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Optional countdown per question for exam-style practice.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={timedMode}
                  onClick={() => setTimedMode((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                    timedMode
                      ? 'border-blue-700 bg-blue-700 dark:border-blue-500 dark:bg-blue-500'
                      : 'border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  <span className="sr-only">Enable timed mode</span>
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                      timedMode ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>

            {matchingPool.length === 0 ? (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
                <span>No questions match that exact topic and difficulty filter.</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTopic('all');
                    setSelectedDifficulty('all');
                  }}
                  className="cursor-pointer rounded border border-amber-400 px-3 py-1 text-xs font-semibold hover:bg-amber-100 dark:border-amber-700 dark:hover:bg-amber-900/60"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {effectiveCount < requestedCount
                    ? `Only ${effectiveCount} ${effectiveCount === 1 ? 'question matches' : 'questions match'} this filter — all will be included.`
                    : `Immediate feedback and explanations follow each question.`}
                </p>
                <button
                  type="button"
                  onClick={startQuiz}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  Start {effectiveCount}-question quiz
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </section>

          {/* Local attempt history */}
          <aside className="lg:col-span-5">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Recent local attempts
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Scores stay saved in this browser so you can track improvement over time.
            </p>

            {historyStats ? (
              <>
                <dl className="mt-5 grid grid-cols-3 gap-4 border-y border-slate-200 py-4 dark:border-slate-800">
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">Completed</dt>
                    <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-950 dark:text-white">
                      {historyStats.count}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">Average</dt>
                    <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-950 dark:text-white">
                      {historyStats.avg}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">Best</dt>
                    <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-950 dark:text-white">
                      {historyStats.best}%
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <tr>
                        <th scope="col" className="px-3.5 py-2.5 font-medium">Topic</th>
                        <th scope="col" className="px-3.5 py-2.5 font-medium">Score</th>
                        <th scope="col" className="px-3.5 py-2.5 font-medium">Time</th>
                        <th scope="col" className="px-3.5 py-2.5 font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {progress.quizAttempts.slice(0, 8).map((attempt) => {
                        const pct =
                          attempt.total > 0 ? Math.round((attempt.score / attempt.total) * 100) : 0;
                        return (
                          <tr key={attempt.id}>
                            <td className="px-3.5 py-2.5 text-slate-800 dark:text-slate-200">
                              <span className="block font-medium">
                                {QUIZ_TOPIC_LABELS[attempt.topic]}
                              </span>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                {DIFFICULTY_LABELS[attempt.difficulty]}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-2.5 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                              {attempt.score}/{attempt.total} ({pct}%)
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-2.5 font-mono tabular-nums text-slate-600 dark:text-slate-400">
                              {formatDuration(attempt.durationSec)}
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-2.5 text-slate-500 dark:text-slate-400">
                              {formatShortDate(attempt.completedAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="mt-5 rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                No completed assessments yet. Choose a topic on the left and start your first quiz.
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // ==================== ACTIVE QUIZ PHASE ====================
  if (phase === 'active' && currentQuestion) {
    const progressPct = ((currentIndex + (isQuestionAnswered ? 1 : 0)) / deck.length) * 100;
    const isCorrect = selectedOption === currentQuestion.correctIndex;
    const relatedEl = currentQuestion.relatedElement
      ? getElement(currentQuestion.relatedElement)
      : null;

    return (
      <div className="mx-auto max-w-[820px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Change quiz settings
          </button>

          <div className="flex items-center gap-4 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
            <span>
              Question {currentIndex + 1} of {deck.length}
            </span>
            {timedMode && (
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  secondsLeft <= 10 && !isQuestionAnswered
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {secondsLeft}s
              </span>
            )}
          </div>
        </div>

        {/* SVG progress bar (zero inline styles) */}
        <div className="mt-3" aria-hidden="true">
          <svg
            viewBox="0 0 1000 8"
            preserveAspectRatio="none"
            className="h-2 w-full overflow-hidden rounded-full"
          >
            <rect
              x="0"
              y="0"
              width="1000"
              height="8"
              className="fill-slate-200 dark:fill-slate-800"
            />
            <rect
              x="0"
              y="0"
              width={Math.max(0, Math.min(1000, Math.round(progressPct * 10)))}
              height="8"
              className="fill-blue-700 transition-all duration-300 dark:fill-blue-500"
            />
          </svg>
        </div>

        <article className="mt-6 rounded-lg border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {QUIZ_TOPIC_LABELS[currentQuestion.topic]} · {DIFFICULTY_LABELS[currentQuestion.difficulty]} · {FORMAT_LABELS[currentQuestion.format]}
          </p>

          <h1 className="mt-2 font-display text-xl font-bold leading-snug text-slate-950 sm:text-2xl dark:text-white">
            {currentQuestion.prompt}
          </h1>

          {/* Optional visual stimulus */}
          {currentQuestion.stimulus && (
            <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50/80 p-5 sm:flex-row sm:gap-6 dark:border-slate-800 dark:bg-slate-950/60">
              {currentQuestion.stimulus.type === 'atom-mystery' && (
                <>
                  <BohrAtomSvg
                    symbol="?"
                    protons={currentQuestion.stimulus.protons}
                    neutrons={currentQuestion.stimulus.neutrons}
                    shells={currentQuestion.stimulus.shells}
                    size={210}
                    animated={!settings.reduceMotion}
                    mystery
                    title={`Mystery atom with electron shells ${currentQuestion.stimulus.shells.join(', ')}`}
                  />
                  <div className="mt-3 text-center sm:mt-0 sm:text-left">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Electron shell counts
                    </p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-950 dark:text-white">
                      {currentQuestion.stimulus.shells.join(' · ')}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Simplified Bohr diagram (not to scale)
                    </p>
                  </div>
                </>
              )}

              {currentQuestion.stimulus.type === 'tile-clue' && (
                <>
                  <div
                    className={`flex h-32 w-28 shrink-0 flex-col justify-between rounded-md border p-2.5 ${CATEGORY_MAP[currentQuestion.stimulus.category].tileClass}`}
                  >
                    <span className="font-mono text-xs font-semibold tabular-nums">
                      {currentQuestion.stimulus.atomicNumber}
                    </span>
                    <span className="text-center font-sans text-4xl font-bold">?</span>
                    <span className="text-center font-mono text-[11px] tabular-nums">
                      {currentQuestion.stimulus.massDisplay}
                    </span>
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:text-left">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {CATEGORY_MAP[currentQuestion.stimulus.category].shortLabel}
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {currentQuestion.stimulus.hint}
                    </p>
                  </div>
                </>
              )}

              {currentQuestion.stimulus.type === 'ghs' && (
                <GhsPictogram symbolId={currentQuestion.stimulus.symbolId} size={116} mystery />
              )}
            </div>
          )}

          {/* Answer choices */}
          <div className="mt-6 grid grid-cols-1 gap-2.5">
            {currentQuestion.options.map((option, idx) => {
              const isChosen = selectedOption === idx;
              const isRightOption = idx === currentQuestion.correctIndex;
              const showLetter = currentQuestion.format !== 'true-false';

              let cls =
                'border-slate-200 bg-white text-slate-900 hover:border-blue-600 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-blue-400 dark:hover:bg-blue-950/30';
              if (isQuestionAnswered) {
                if (isRightOption) {
                  cls =
                    'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/45 dark:text-emerald-100';
                } else if (isChosen) {
                  cls =
                    'border-rose-600 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/45 dark:text-rose-100';
                } else {
                  cls =
                    'border-slate-200 bg-slate-50/60 text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-500';
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-opt-${idx}`}
                  type="button"
                  disabled={isQuestionAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex min-h-12 items-center justify-between gap-3 rounded-md border px-4 py-3 text-left text-sm transition-colors ${
                    isQuestionAnswered ? 'cursor-default' : 'cursor-pointer'
                  } ${cls}`}
                >
                  <span className="flex items-start gap-3">
                    {showLetter && (
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-current/25 font-mono text-[11px] font-semibold">
                        {OPTION_LETTERS[idx] ?? idx + 1}
                      </span>
                    )}
                    <span className="font-medium">{option}</span>
                  </span>

                  {isQuestionAnswered && isRightOption && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Correct
                    </span>
                  )}
                  {isQuestionAnswered && isChosen && !isRightOption && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      Your answer
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Immediate explanation */}
          {isQuestionAnswered && (
            <div
              aria-live="polite"
              className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800"
            >
              <p
                className={`text-sm font-semibold ${
                  isCorrect
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-rose-700 dark:text-rose-300'
                }`}
              >
                {isCorrect
                  ? 'Correct.'
                  : timedOut
                    ? 'Time expired — no answer recorded.'
                    : 'Incorrect.'}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {currentQuestion.explanation}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                {relatedEl ? (
                  <button
                    type="button"
                    onClick={() => onOpenElement(relatedEl.number)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                  >
                    Inspect {relatedEl.name} ({relatedEl.symbol})
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {currentIndex + 1 < deck.length ? 'Next question' : 'View summary'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </article>
      </div>
    );
  }

  // ==================== SUMMARY PHASE ====================
  const score = lastAttempt?.score ?? records.filter((r) => r.isCorrect).length;
  const total = lastAttempt?.total ?? deck.length;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-[920px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {QUIZ_TOPIC_LABELS[selectedTopic]} · {DIFFICULTY_LABELS[selectedDifficulty]}
          {lastAttempt ? ` · ${formatDuration(lastAttempt.durationSec)}` : ''}
        </p>

        <div className="mt-2 flex flex-wrap items-baseline gap-4">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            {score} of {total} correct
          </h1>
          <span className="font-mono text-2xl font-semibold tabular-nums text-blue-700 dark:text-blue-400">
            {pct}%
          </span>
        </div>

        <div className="mt-4" aria-hidden="true">
          <svg
            viewBox="0 0 1000 10"
            preserveAspectRatio="none"
            className="h-2.5 w-full overflow-hidden rounded-full"
          >
            <rect x="0" y="0" width="1000" height="10" className="fill-slate-200 dark:fill-slate-800" />
            <rect
              x="0"
              y="0"
              width={pct * 10}
              height="10"
              className={
                pct >= 70
                  ? 'fill-emerald-600 dark:fill-emerald-500'
                  : pct >= 50
                    ? 'fill-blue-700 dark:fill-blue-500'
                    : 'fill-amber-600 dark:fill-amber-500'
              }
            />
          </svg>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {getScoreGuidance(pct)}
        </p>

        {summaryBreakdown.length > 1 && (
          <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-200">
              By topic
            </h2>
            <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {summaryBreakdown.map((item) => (
                <div key={item.topic}>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">{item.label}</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-950 dark:text-white">
                    {item.correct} / {item.total}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-6 dark:border-slate-800">
          <button
            type="button"
            onClick={startQuiz}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retry quiz
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Change settings
          </button>
          <button
            type="button"
            onClick={() => onNavigate('periodic-table')}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Return to periodic table
          </button>
        </div>
      </section>

      {/* Question-by-question review */}
      <section className="mt-10">
        <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
          Question review
        </h2>
        <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {records.map((rec, idx) => {
            const relEl = rec.question.relatedElement
              ? getElement(rec.question.relatedElement)
              : null;
            return (
              <article key={`${rec.question.id}-${idx}`} className="py-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    Q{idx + 1} · {QUIZ_TOPIC_LABELS[rec.question.topic]}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      rec.isCorrect
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {rec.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        {rec.chosenIndex === null ? 'Time expired' : 'Incorrect'}
                      </>
                    )}
                  </span>
                </div>

                <h3 className="mt-1.5 text-base font-semibold text-slate-950 dark:text-white">
                  {rec.question.prompt}
                </h3>

                <div className="mt-2 space-y-1 text-sm">
                  <p className="text-slate-700 dark:text-slate-300">
                    <span className="font-medium text-slate-900 dark:text-white">Your answer:</span>{' '}
                    {rec.chosenIndex === null
                      ? 'No answer submitted'
                      : rec.question.options[rec.chosenIndex]}
                  </p>
                  {!rec.isCorrect && (
                    <p className="text-emerald-800 dark:text-emerald-300">
                      <span className="font-medium">Correct answer:</span>{' '}
                      {rec.question.options[rec.question.correctIndex]}
                    </p>
                  )}
                </div>

                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {rec.question.explanation}
                </p>

                {relEl && (
                  <button
                    type="button"
                    onClick={() => onOpenElement(relEl.number)}
                    className="mt-2.5 inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                  >
                    Inspect {relEl.name} ({relEl.symbol})
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
