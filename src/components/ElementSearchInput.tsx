import { Search, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import { ELEMENTS } from '../data/elements';
import type { ElementData } from '../types/chemistry';
import { searchElements } from '../utils/chemistry';

interface ElementSearchInputProps {
  value?: string;
  onValueChange?: (val: string) => void;
  onSelect: (element: ElementData) => void;
  placeholder?: string;
  label?: string;
  excludeNumbers?: number[];
  clearOnSelect?: boolean;
  maxResults?: number;
  className?: string;
}

export default function ElementSearchInput({
  value,
  onValueChange,
  onSelect,
  placeholder = 'Search by name, symbol, or number (e.g. Oxygen, Fe, 79)…',
  label = 'Search elements',
  excludeNumbers = [],
  clearOnSelect = false,
  maxResults = 8,
  className = '',
}: ElementSearchInputProps) {
  const [internalQuery, setInternalQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputId = useId();
  const listId = useId();

  const query = value !== undefined ? value : internalQuery;

  function setQuery(next: string) {
    if (value === undefined) setInternalQuery(next);
    onValueChange?.(next);
  }

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];
    const excludeSet = new Set(excludeNumbers);
    return searchElements(ELEMENTS, trimmed)
      .filter((el) => !excludeSet.has(el.number))
      .slice(0, maxResults);
  }, [query, excludeNumbers, maxResults]);

  useEffect(() => {
    setHighlighted(0);
  }, [query]);

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  function commit(el: ElementData) {
    onSelect(el);
    if (clearOnSelect) setQuery('');
    setOpen(false);
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400 dark:text-slate-500"
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open && query.trim().length > 0}
          aria-controls={listId}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (!open || results.length === 0) {
              if (e.key === 'Escape') setQuery('');
              return;
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setHighlighted((prev) => (prev + 1) % results.length);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setHighlighted((prev) => (prev - 1 + results.length) % results.length);
            } else if (e.key === 'Enter') {
              e.preventDefault();
              commit(results[highlighted]);
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder={placeholder}
          autoComplete="off"
          className="h-11 w-full rounded-md border border-slate-300 bg-white pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {open && query.trim().length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-80 overflow-y-auto rounded-md border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          {results.length === 0 ? (
            <li className="px-3 py-4 text-center text-sm text-slate-500 dark:text-slate-400">
              No elements match &ldquo;{query.trim()}&rdquo;. Try a name, symbol (like Fe), or number (1–118).
            </li>
          ) : (
            results.map((el, idx) => {
              const cat = CATEGORY_MAP[el.category];
              return (
                <li key={el.number} role="option" aria-selected={idx === highlighted}>
                  <button
                    type="button"
                    onMouseEnter={() => setHighlighted(idx)}
                    onClick={() => commit(el)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded px-3 py-2 text-left transition-colors ${
                      idx === highlighted
                        ? 'bg-blue-50 text-slate-950 dark:bg-blue-950/70 dark:text-white'
                        : 'text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border text-xs font-bold ${cat.swatchClass}`}
                      >
                        {el.symbol}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{el.name}</span>
                        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                          {cat.shortLabel} · {el.phase}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {el.number}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
