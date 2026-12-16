import type { AppView } from '../types/chemistry';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

const LINKS: { view: AppView; label: string }[] = [
  { view: 'periodic-table', label: 'Periodic Table' },
  { view: 'element-explorer', label: 'Element Explorer' },
  { view: 'compare', label: 'Compare Elements' },
  { view: 'trends', label: 'Chemistry Trends' },
  { view: 'applications', label: 'Applications' },
  { view: 'reactions', label: 'Reactions & Bonding' },
  { view: 'simulator', label: 'Simulator' },
  { view: 'safety', label: 'Safety Centre' },
  { view: 'assessment', label: 'Assessments' },
  { view: 'settings', label: 'Settings & Sources' },
];

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-md">
            <p className="font-display text-base font-bold text-slate-950 dark:text-white">
              Element Explorer
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Understand chemistry — don&apos;t just memorise the periodic table. Reference data reflects IUPAC (CIAAW), NIST, Royal Society of Chemistry, PubChem, and UN GHS conventions at standard conditions (25 °C, 100 kPa).
            </p>
          </div>

          <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {LINKS.map((link) => (
              <button
                key={link.view}
                type="button"
                onClick={() => onNavigate(link.view)}
                className="cursor-pointer whitespace-nowrap py-1 text-left text-sm text-slate-600 transition-colors hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400"
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-8 border-t border-slate-200/80 pt-5 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
          For educational use. Interactive simulations use simplified models, and safety guidance is not a substitute for professional training, institutional procedures, or a substance-specific Safety Data Sheet (SDS).
        </div>
      </div>
    </footer>
  );
}
