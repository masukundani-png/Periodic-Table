import { Car, Factory, Search, Sun, Utensils, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { APPLICATIONS } from '../data/applications';
import { APPLICATION_SECTORS, CATEGORY_MAP } from '../data/categories';
import { getElement } from '../data/elements';
import type { ApplicationSector } from '../types/chemistry';
import ResilientImage from './ResilientImage';

interface ApplicationsViewProps {
  onOpenElement: (atomicNumber: number) => void;
}

function SectorIcon({ id }: { id: ApplicationSector['id'] }) {
  const cls = 'h-6 w-6 text-blue-700 dark:text-blue-400';
  if (id === 'transport') return <Car className={cls} aria-hidden="true" />;
  if (id === 'manufacturing') return <Factory className={cls} aria-hidden="true" />;
  if (id === 'food') return <Utensils className={cls} aria-hidden="true" />;
  return <Sun className={cls} aria-hidden="true" />;
}

export default function ApplicationsView({ onOpenElement }: ApplicationsViewProps) {
  const [activeSector, setActiveSector] = useState<ApplicationSector['id'] | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return APPLICATIONS.filter((entry) => {
      if (activeSector !== 'all' && entry.sector !== activeSector) return false;
      if (!q) return true;
      const elemMatch = entry.elements.some((n) => {
        const el = getElement(n);
        return (
          el.name.toLowerCase().includes(q) ||
          el.symbol.toLowerCase() === q ||
          String(el.number) === q
        );
      });
      return (
        elemMatch ||
        entry.title.toLowerCase().includes(q) ||
        entry.roleSummary.toLowerCase().includes(q) ||
        entry.whySuitable.toLowerCase().includes(q) ||
        entry.whereFound.toLowerCase().includes(q)
      );
    });
  }, [activeSector, query]);

  const groupedBySector = useMemo(() => {
    const sectors =
      activeSector === 'all'
        ? APPLICATION_SECTORS
        : APPLICATION_SECTORS.filter((s) => s.id === activeSector);
    return sectors
      .map((sector) => ({
        sector,
        items: filtered.filter((item) => item.sector === sector.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [activeSector, filtered]);

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between dark:border-slate-800">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            Real-world applications
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
            See how specific atomic properties put elements to work across nine everyday and industrial sectors. Select any element to inspect its full profile.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <label htmlFor="app-search" className="sr-only">
            Search applications or elements
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="app-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by element or use (e.g. MRI, Li)…"
            className="h-11 w-full rounded-md border border-slate-300 bg-white pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Sector Filter Buttons */}
      <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Filter by industry sector">
        <button
          type="button"
          onClick={() => setActiveSector('all')}
          aria-pressed={activeSector === 'all'}
          className={`cursor-pointer whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
            activeSector === 'all'
              ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          All sectors ({APPLICATIONS.length})
        </button>
        {APPLICATION_SECTORS.map((sector) => (
          <button
            key={sector.id}
            type="button"
            onClick={() => setActiveSector(sector.id)}
            aria-pressed={activeSector === sector.id}
            className={`cursor-pointer whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              activeSector === sector.id
                ? 'border-blue-700 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/70 dark:text-blue-100'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {sector.label}
          </button>
        ))}
      </div>

      {/* Grouped Sector Showcases */}
      {groupedBySector.length === 0 ? (
        <div className="mt-10 rounded-lg border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            No applications match &ldquo;{query.trim()}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveSector('all');
            }}
            className="mt-3 cursor-pointer rounded border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="mt-10 space-y-14">
          {groupedBySector.map(({ sector, items }) => (
            <section key={sector.id} className="border-t border-slate-200 pt-8 dark:border-slate-800">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Sector Lead Column */}
                <div className="lg:col-span-4">
                  {sector.image ? (
                    <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                      <ResilientImage
                        src={sector.image}
                        alt={sector.imageAlt ?? sector.label}
                        fallbackTitle={sector.label}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                      <SectorIcon id={sector.id} />
                      <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {items.length} curated {items.length === 1 ? 'example' : 'examples'}
                      </span>
                    </div>
                  )}
                  <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                    {sector.label}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {sector.summary}
                  </p>
                </div>

                {/* Application Cards Column */}
                <div className="divide-y divide-slate-200 border-y border-slate-200 lg:col-span-8 dark:divide-slate-800 dark:border-slate-800">
                  {items.map((item) => (
                    <article key={item.id} className="py-6 first:pt-0 lg:first:pt-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                          {item.title}
                        </h3>
                      </div>

                      {/* Interactive element reference links (clean rectangular tags) */}
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {item.elements.map((num) => {
                          const el = getElement(num);
                          const cat = CATEGORY_MAP[el.category];
                          return (
                            <button
                              key={num}
                              type="button"
                              onClick={() => onOpenElement(num)}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium transition-opacity hover:opacity-80 ${cat.tileClass}`}
                            >
                              <span className="font-mono text-[11px] font-bold">{el.symbol}</span>
                              <span>{el.name}</span>
                            </button>
                          );
                        })}
                      </div>

                      <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
                        <div>
                          <dt className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                            What it does
                          </dt>
                          <dd className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                            {item.roleSummary}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                            Why it fits
                          </dt>
                          <dd className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                            {item.whySuitable}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                            Where found
                          </dt>
                          <dd className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                            {item.whereFound}
                          </dd>
                        </div>
                      </dl>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
