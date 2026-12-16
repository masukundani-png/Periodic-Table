/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import ApplicationsView from './components/ApplicationsView';
import AssessmentView from './components/AssessmentView';
import CompareElementsView from './components/CompareElementsView';
import ElementExplorerView from './components/ElementExplorerView';
import Footer from './components/Footer';
import Header from './components/Header';
import PeriodicTableView from './components/PeriodicTableView';
import ReactionsBondingView from './components/ReactionsBondingView';
import SafetyCentreView from './components/SafetyCentreView';
import SettingsView from './components/SettingsView';
import SimulatorView, { type SimulatorMode } from './components/SimulatorView';
import TrendsView from './components/TrendsView';
import type {
  AppView,
  QuizAttempt,
  QuizTopic,
  TrendMetric,
  UserProgress,
  UserSettings,
} from './types/chemistry';
import {
  DEFAULT_PROGRESS,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
} from './utils/chemistry';

const DEFAULT_COMPARE_LIST = [11, 12, 14, 17];

export default function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  const [view, setView] = useState<AppView>('periodic-table');
  const [selectedElementNumber, setSelectedElementNumber] = useState<number>(
    () => loadProgress().lastElementNumber,
  );
  const [compareList, setCompareList] = useState<number[]>(DEFAULT_COMPARE_LIST);
  const [trendMetric, setTrendMetric] = useState<TrendMetric>('electronegativity');

  const [reactionsTab, setReactionsTab] = useState<'bonding' | 'reactions'>('bonding');
  const [reactionsId, setReactionsId] = useState<string | undefined>(undefined);
  const [reactionsLaunchKey, setReactionsLaunchKey] = useState<number>(0);

  const [simMode, setSimMode] = useState<SimulatorMode>('atom');
  const [simElementNumber, setSimElementNumber] = useState<number>(6);
  const [simLaunchKey, setSimLaunchKey] = useState<number>(0);

  const [quizTopic, setQuizTopic] = useState<QuizTopic | 'all'>('all');
  const [quizLaunchKey, setQuizLaunchKey] = useState<number>(0);

  // Sync theme and reduced-motion classes on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', settings.theme === 'dark');
    root.classList.toggle('reduce-motion', settings.reduceMotion);
    saveSettings(settings);
  }, [settings]);

  // Persist local learning progress
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Scroll to top on primary view or element change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [view, selectedElementNumber]);

  const recordExplored = useCallback((atomicNumber: number) => {
    if (atomicNumber < 1 || atomicNumber > 118) return;
    setProgress((prev) => {
      const already = prev.exploredElements.includes(atomicNumber);
      if (already && prev.lastElementNumber === atomicNumber) return prev;
      return {
        ...prev,
        exploredElements: already
          ? prev.exploredElements
          : [...prev.exploredElements, atomicNumber],
        lastElementNumber: atomicNumber,
      };
    });
  }, []);

  const handleOpenElement = useCallback(
    (atomicNumber: number) => {
      const clamped = Math.max(1, Math.min(118, Math.round(atomicNumber)));
      setSelectedElementNumber(clamped);
      recordExplored(clamped);
      setView('element-explorer');
    },
    [recordExplored],
  );

  const handleNavigate = useCallback(
    (nextView: AppView) => {
      if (nextView === 'element-explorer') {
        recordExplored(selectedElementNumber);
      }
      setView(nextView);
    },
    [recordExplored, selectedElementNumber],
  );

  const handleToggleCompare = useCallback((atomicNumber: number) => {
    setCompareList((prev) => {
      if (prev.includes(atomicNumber)) {
        return prev.filter((n) => n !== atomicNumber);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), atomicNumber];
      }
      return [...prev, atomicNumber];
    });
  }, []);

  const handleOpenTrend = useCallback((metric: TrendMetric) => {
    setTrendMetric(metric);
    setView('trends');
  }, []);

  const handleOpenReaction = useCallback((reactionId: string) => {
    setReactionsTab('reactions');
    setReactionsId(reactionId);
    setReactionsLaunchKey((k) => k + 1);
    setView('reactions');
  }, []);

  const handleOpenInSimulator = useCallback((atomicNumber: number) => {
    setSimMode('atom');
    setSimElementNumber(atomicNumber);
    setSimLaunchKey((k) => k + 1);
    setView('simulator');
  }, []);

  const handleOpenBondingSimulator = useCallback(() => {
    setSimMode('bonding');
    setSimLaunchKey((k) => k + 1);
    setView('simulator');
  }, []);

  const handleOpenQuiz = useCallback((topic: QuizTopic | 'all') => {
    setQuizTopic(topic);
    setQuizLaunchKey((k) => k + 1);
    setView('assessment');
  }, []);

  const handleSaveAttempt = useCallback((attempt: QuizAttempt) => {
    setProgress((prev) => ({
      ...prev,
      quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 50),
    }));
  }, []);

  const handleResetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <Header currentView={view} onNavigate={handleNavigate} />

      <main id="main-content" className="flex-1" tabIndex={-1}>
        {view === 'periodic-table' && (
          <PeriodicTableView
            settings={settings}
            progress={progress}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
            onOpenElement={handleOpenElement}
            onNavigate={handleNavigate}
            onOpenTrend={handleOpenTrend}
            onOpenReaction={handleOpenReaction}
            onOpenQuiz={handleOpenQuiz}
          />
        )}

        {view === 'element-explorer' && (
          <ElementExplorerView
            atomicNumber={selectedElementNumber}
            settings={settings}
            isCompared={compareList.includes(selectedElementNumber)}
            onSelectElement={handleOpenElement}
            onBackToTable={() => handleNavigate('periodic-table')}
            onToggleCompare={handleToggleCompare}
            onOpenInSimulator={handleOpenInSimulator}
            onOpenReaction={handleOpenReaction}
            onOpenSafety={() => handleNavigate('safety')}
            onOpenApplications={() => handleNavigate('applications')}
          />
        )}

        {view === 'compare' && (
          <CompareElementsView
            compareList={compareList}
            settings={settings}
            onSetCompareList={setCompareList}
            onOpenElement={handleOpenElement}
          />
        )}

        {view === 'trends' && (
          <TrendsView
            metric={trendMetric}
            settings={settings}
            onMetricChange={setTrendMetric}
            onOpenElement={handleOpenElement}
            onStartTrendsQuiz={() => handleOpenQuiz('periodic-trends')}
          />
        )}

        {view === 'applications' && (
          <ApplicationsView onOpenElement={handleOpenElement} />
        )}

        {view === 'reactions' && (
          <ReactionsBondingView
            key={`reactions-${reactionsLaunchKey}`}
            initialTab={reactionsTab}
            initialReactionId={reactionsId}
            onOpenElement={handleOpenElement}
            onOpenBondingSimulator={handleOpenBondingSimulator}
          />
        )}

        {view === 'simulator' && (
          <SimulatorView
            key={`sim-${simLaunchKey}`}
            initialMode={simMode}
            initialElementNumber={simElementNumber}
            settings={settings}
            onOpenElement={handleOpenElement}
          />
        )}

        {view === 'safety' && (
          <SafetyCentreView
            onOpenElement={handleOpenElement}
            onStartSafetyQuiz={() => handleOpenQuiz('safety')}
          />
        )}

        {view === 'assessment' && (
          <AssessmentView
            key={`quiz-${quizLaunchKey}`}
            initialTopic={quizTopic}
            progress={progress}
            settings={settings}
            onSaveAttempt={handleSaveAttempt}
            onOpenElement={handleOpenElement}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'settings' && (
          <SettingsView
            settings={settings}
            progress={progress}
            onUpdateSettings={setSettings}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
