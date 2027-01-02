import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { MoveEntry } from '../types/fakemon';
import { CATEGORY_ICONS } from '../data/types';
import { TypeBadge } from './TypeBadge';

export interface CatalogMove {
  name: string;
  slug: string;
  type: MoveEntry['type'];
  category: MoveEntry['category'];
  power: string;
  accuracy: string;
  pp: string;
}

interface IndexedMove {
  raw: CatalogMove;
  normName: string;
  normSlug: string;
}

let cachedMovesPromise: Promise<IndexedMove[]> | null = null;

function normalizeQuery(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’\-_\s]+/g, ' ')
    .trim();
}

function loadMoveCatalog(): Promise<IndexedMove[]> {
  if (!cachedMovesPromise) {
    cachedMovesPromise = import('../data/moves_fr.json').then((mod) => {
      const list = (mod.default || mod) as CatalogMove[];
      return list.map((raw) => ({
        raw,
        normName: normalizeQuery(raw.name),
        normSlug: normalizeQuery(raw.slug),
      }));
    });
  }
  return cachedMovesPromise;
}

interface MoveNameAutocompleteProps {
  value: string;
  onChangeText: (text: string) => void;
  onSelectMove: (move: Omit<MoveEntry, 'level'>) => void;
  placeholder?: string;
}

export const MoveNameAutocomplete: React.FC<MoveNameAutocompleteProps> = ({
  value,
  onChangeText,
  onSelectMove,
  placeholder = 'Nom de la capacité (auto-complétion 9G)',
}) => {
  const [catalog, setCatalog] = useState<IndexedMove[] | null>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    void loadMoveCatalog().then((items) => {
      if (active) setCatalog(items);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const suggestions = useMemo(() => {
    if (!catalog) return [];
    const q = normalizeQuery(value);
    if (!q) return catalog.slice(0, 10);

    const prefixMatches: IndexedMove[] = [];
    const containsMatches: IndexedMove[] = [];

    for (const item of catalog) {
      if (item.normName.startsWith(q) || item.normSlug.startsWith(q)) {
        prefixMatches.push(item);
      } else if (item.normName.includes(q) || item.normSlug.includes(q)) {
        containsMatches.push(item);
      }
      if (prefixMatches.length >= 10) break;
    }

    return [...prefixMatches, ...containsMatches].slice(0, 10);
  }, [catalog, value]);

  const applyMove = (item: IndexedMove) => {
    const { name, type, category, power, accuracy, pp } = item.raw;
    onSelectMove({ name, type, category, power, accuracy, pp });
    setOpen(false);
    setHighlight(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }
    if (!open || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = suggestions[highlight];
      if (target) applyMove(target);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="move-ac-wrap" ref={wrapRef}>
      <input
        className="form-input"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChangeText(e.target.value);
          setHighlight(0);
          setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          // Allow mouseDown selection to fire before closing
          setTimeout(() => setOpen(false), 120);
        }}
      />
      {open && suggestions.length > 0 && (
        <div className="move-ac-dropdown" role="listbox">
          {suggestions.map((item, idx) => (
            <button
              key={`${item.raw.slug}-${idx}`}
              type="button"
              role="option"
              aria-selected={idx === highlight}
              className={`move-ac-item ${idx === highlight ? 'highlighted' : ''}`}
              onMouseEnter={() => setHighlight(idx)}
              onMouseDown={(e) => {
                e.preventDefault();
                applyMove(item);
              }}
            >
              <span className="move-ac-name">{item.raw.name}</span>
              <span className="move-ac-meta">
                <TypeBadge type={item.raw.type} size="sm" />
                <img
                  src={CATEGORY_ICONS[item.raw.category]}
                  alt={item.raw.category}
                  title={item.raw.category}
                  className="pk-cat-img"
                />
                <span className="move-ac-stats">
                  {item.raw.power} / {item.raw.accuracy} / {item.raw.pp} PP
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
