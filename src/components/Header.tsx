import { ChevronDown, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AppView } from '../types/chemistry';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

const EXPLORE_ITEMS: { view: AppView; label: string; description: string }[] = [
  { view: 'element-explorer', label: 'Element Explorer', description: 'Detailed profiles for all 118 elements' },
  { view: 'compare', label: 'Compare Elements', description: 'Inspect up to four elements side by side' },
  { view: 'trends', label: 'Chemistry Trends', description: 'Visualise patterns across groups and periods' },
  { view: 'applications', label: 'Real-World Applications', description: 'How elements power everyday life and industry' },
  { view: 'settings', label: 'Settings', description: 'Units, theme, accessibility, and local progress' },
];

const ALL_MOBILE_ITEMS: { view: AppView; label: string }[] = [
  { view: 'periodic-table', label: 'Home & Periodic Table' },
  { view: 'element-explorer', label: 'Element Explorer' },
  { view: 'compare', label: 'Compare Elements' },
  { view: 'trends', label: 'Chemistry Trends' },
  { view: 'applications', label: 'Real-World Applications' },
  { view: 'reactions', label: 'Reactions & Bonding' },
  { view: 'simulator', label: 'Chemistry Simulator' },
  { view: 'safety', label: 'Safety Centre' },
  { view: 'assessment', label: 'Knowledge Assessment' },
  { view: 'settings', label: 'Settings' },
];

export default function Header({ currentView, onNavigate }: HeaderProps) {
  const [exploreOpen, setExploreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const isExploreActive =
    currentView === 'element-explorer' ||
    currentView === 'compare' ||
    currentView === 'trends' ||
    currentView === 'applications' ||
    currentView === 'settings';

  useEffect(() => {
    function handlePointerDown(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setExploreOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setExploreOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  function go(view: AppView) {
    onNavigate(view);
    setExploreOpen(false);
    setMobileOpen(false);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:h-16 lg:px-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => go('periodic-table')}
            className="font-display cursor-pointer whitespace-nowrap shrink-0 text-lg font-bold tracking-tight text-slate-950 transition-colors hover:text-blue-700 dark:text-white dark:hover:text-blue-400"
          >
            Element Explorer
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
            <button
              type="button"
              onClick={() => go('periodic-table')}
              aria-current={currentView === 'periodic-table' ? 'page' : undefined}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors ${
                currentView === 'periodic-table'
                  ? 'border-blue-700 text-slate-950 dark:border-blue-400 dark:text-white'
                  : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white'
              }`}
            >
              Periodic Table
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setExploreOpen((prev) => !prev)}
                aria-expanded={exploreOpen}
                aria-haspopup="menu"
                className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors ${
                  isExploreActive || exploreOpen
                    ? 'border-blue-700 text-slate-950 dark:border-blue-400 dark:text-white'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white'
                }`}
              >
                Explore
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${exploreOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {exploreOpen && (
                <div
                  role="menu"
                  aria-label="Explore modules"
                  className="absolute left-0 top-full mt-2 w-72 rounded-lg border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-slate-900"
                >
                  {EXPLORE_ITEMS.map((item) => (
                    <button
                      key={item.view}
                      type="button"
                      role="menuitem"
                      onClick={() => go(item.view)}
                      className={`block w-full cursor-pointer rounded-md px-3 py-2.5 text-left transition-colors ${
                        currentView === item.view
                          ? 'bg-blue-50 text-blue-900 dark:bg-blue-950/70 dark:text-blue-100'
                          : 'text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="block text-sm font-medium">{item.label}</span>
                      <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                        {item.description}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => go('reactions')}
              aria-current={currentView === 'reactions' ? 'page' : undefined}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors ${
                currentView === 'reactions'
                  ? 'border-blue-700 text-slate-950 dark:border-blue-400 dark:text-white'
                  : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white'
              }`}
            >
              Reactions
            </button>

            <button
              type="button"
              onClick={() => go('simulator')}
              aria-current={currentView === 'simulator' ? 'page' : undefined}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors ${
                currentView === 'simulator'
                  ? 'border-blue-700 text-slate-950 dark:border-blue-400 dark:text-white'
                  : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white'
              }`}
            >
              Simulator
            </button>

            <button
              type="button"
              onClick={() => go('safety')}
              aria-current={currentView === 'safety' ? 'page' : undefined}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors ${
                currentView === 'safety'
                  ? 'border-blue-700 text-slate-950 dark:border-blue-400 dark:text-white'
                  : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white'
              }`}
            >
              Safety
            </button>
          </nav>

          {/* Zone 3: 1 primary action (plus mobile menu toggle below lg) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => go('assessment')}
              className={`hidden cursor-pointer whitespace-nowrap shrink-0 rounded-md px-4 py-2 text-sm font-medium transition-colors lg:inline-flex ${
                currentView === 'assessment'
                  ? 'bg-slate-900 text-white dark:bg-blue-500 dark:text-slate-950'
                  : 'bg-blue-700 text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500'
              }`}
            >
              Assessments
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 lg:hidden dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Site navigation">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <nav className="fixed right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col border-l border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <span className="font-display text-base font-bold text-slate-950 dark:text-white">
                Element Explorer
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-3 flex flex-1 flex-col gap-1 overflow-y-auto">
              {ALL_MOBILE_ITEMS.map((item) => (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => go(item.view)}
                  aria-current={currentView === item.view ? 'page' : undefined}
                  className={`flex min-h-11 cursor-pointer items-center rounded-md px-3 text-left text-sm font-medium transition-colors ${
                    currentView === item.view
                      ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/80 dark:text-blue-200'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
