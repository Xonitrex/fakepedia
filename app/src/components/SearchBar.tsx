import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { Fakemon } from '../types/fakemon';
import { TypeBadge } from './TypeBadge';
import { assetUrl } from '../utils/assets';

interface SearchBarProps {
  fakemons: Fakemon[];
  onSelect: (id: string) => void;
  placeholder?: string;
  showButton?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  fakemons,
  onSelect,
  placeholder = 'Rechercher sur Faképédia',
  showButton = true,
}) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return fakemons.slice(0, 8);
    return fakemons
      .filter((fk) => {
        if (fk.name.toLowerCase().includes(q)) return true;
        if (fk.dexDisplay.includes(q) || String(fk.dexNumber) === q) return true;
        if (fk.types.some((t) => t.toLowerCase().includes(q))) return true;
        if (fk.abilities.some((a) => a.name.toLowerCase().includes(q))) return true;
        return false;
      })
      .slice(0, 12);
  }, [fakemons, query]);

  const handleSelect = (id: string) => {
    onSelect(id);
    setOpen(false);
    setQuery('');
    setHighlight(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results[highlight]) {
      handleSelect(results[highlight].id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => Math.min(h + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter' && results[highlight]) {
      e.preventDefault();
      handleSelect(results[highlight].id);
    } else if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div className="wiki-search-wrap" ref={wrapRef}>
      <form className="cdx-search-input" onSubmit={handleSubmit}>
        <div className="cdx-text-input">
          <Search size={15} color="#72777d" />
          <input
            ref={inputRef}
            type="text"
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlight(0);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            aria-label={placeholder}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, display: 'flex' }}
              aria-label="Effacer"
            >
              <X size={14} color="#72777d" />
            </button>
          )}
        </div>
        {showButton && (
          <button type="submit" className="cdx-search-btn">
            Rechercher
          </button>
        )}
      </form>

      {open && (
        <div className="wiki-search-dropdown">
          {results.length === 0 ? (
            <div style={{ padding: '10px 12px', color: '#54595d', fontSize: 12.5 }}>
              Aucun résultat pour « {query} »
            </div>
          ) : (
            results.map((fk, idx) => (
              <button
                key={fk.id}
                type="button"
                className={`wiki-search-result ${idx === highlight ? 'highlighted' : ''}`}
                onMouseEnter={() => setHighlight(idx)}
                onClick={() => handleSelect(fk.id)}
              >
                {fk.image ? (
                  <img src={assetUrl(fk.image)} alt={fk.name} className="wiki-search-thumb" />
                ) : (
                  <div className="wiki-search-thumb" style={{ background: '#eaecf0', borderRadius: 3 }} />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#202122' }}>
                    <span style={{ color: '#54595d', fontWeight: 400, marginRight: 6 }}>№ {fk.dexDisplay.padStart(4, '0')}</span>
                    {fk.name}
                  </div>
                  <div style={{ display: 'flex', gap: 4, marginTop: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                    {fk.types.map((t) => (
                      <TypeBadge key={t} type={t} size="sm" />
                    ))}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
