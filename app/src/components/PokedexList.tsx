import React, { useMemo, useState } from 'react';
import { LayoutGrid, List, Plus, Search } from 'lucide-react';
import type { Fakemon } from '../types/fakemon';
import { ALL_TYPES, getBst, getTypeTheme } from '../data/types';
import { TypeBadge } from './TypeBadge';
import { FakemonImg } from './FakemonImg';
import { CAN_EDIT } from '../utils/assets';

interface PokedexListProps {
  fakemons: Fakemon[];
  selectedType: string;
  onTypeChange: (type: string) => void;
  onSelect: (id: string) => void;
  onCreateNew: () => void;
}

export const PokedexList: React.FC<PokedexListProps> = ({
  fakemons,
  selectedType,
  onTypeChange,
  onSelect,
  onCreateNew,
}) => {
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'dex' | 'name' | 'bst'>('dex');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = fakemons.filter((fk) => {
      if (selectedType !== 'ALL' && !fk.types.includes(selectedType)) return false;
      if (q) {
        const hit =
          fk.name.toLowerCase().includes(q) ||
          fk.dexDisplay.includes(q) ||
          fk.types.some((t) => t.toLowerCase().includes(q)) ||
          fk.abilities.some((a) => a.name.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });

    if (sortBy === 'dex') {
      list = [...list].sort((a, b) => a.dexNumber - b.dexNumber || a.name.localeCompare(b.name, 'fr'));
    } else if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    } else if (sortBy === 'bst') {
      list = [...list].sort((a, b) => getBst(b.stats) - getBst(a.stats));
    }
    return list;
  }, [fakemons, selectedType, query, sortBy]);

  return (
    <div>
      <div className="wiki-article-title-row">
        <h1 className="wiki-h1">
          <span>Liste des Fakémons</span>
        </h1>
        {CAN_EDIT && (
          <button type="button" className="btn btn-primary" onClick={onCreateNew}>
            <Plus size={15} /> Nouveau Fakémon
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="dex-toolbar">
        <div className="wiki-search-input-box" style={{ flex: '1 1 200px', maxWidth: 280 }}>
          <Search size={14} color="#64748b" />
          <input
            type="text"
            className="wiki-search-input"
            placeholder="Filtrer par nom, N°, talent…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select
          className="form-select"
          style={{ width: 'auto' }}
          value={selectedType}
          onChange={(e) => onTypeChange(e.target.value)}
        >
          <option value="ALL">Tous les types</option>
          {ALL_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ width: 'auto' }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'dex' | 'name' | 'bst')}
        >
          <option value="dex">Par numéro</option>
          <option value="name">Alphabétique (A–Z)</option>
          <option value="bst">Par total de stats</option>
        </select>

        <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
          <button
            type="button"
            className={`btn btn-sm ${view === 'grid' ? 'btn-primary' : ''}`}
            onClick={() => setView('grid')}
            title="Vue grille"
          >
            <LayoutGrid size={14} /> Grille
          </button>
          <button
            type="button"
            className={`btn btn-sm ${view === 'table' ? 'btn-primary' : ''}`}
            onClick={() => setView('table')}
            title="Vue tableau Poképédia"
          >
            <List size={14} /> Tableau
          </button>
        </div>
      </div>

      {/* Results count */}
      <div style={{ fontSize: 12.5, color: '#54595d', marginBottom: 10 }}>
        {filtered.length} résultat{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
        {selectedType !== 'ALL' && (
          <>
            {' '}pour le type <strong>{selectedType}</strong>{' '}
            <button
              type="button"
              className="wiki-edit-link"
              onClick={() => onTypeChange('ALL')}
            >
              réinitialiser
            </button>
          </>
        )}
      </div>

      {/* Pokédex Table View (exact Poképédia tableaustandard) */}
      {view === 'grid' ? (
        <div className="dex-grid">
          {filtered.map((fk) => {
            const theme = getTypeTheme(fk.types[0]);
            const bst = getBst(fk.stats);
            return (
              <div
                key={fk.id}
                className="dex-card"
                style={{ borderTopColor: theme.color }}
                onClick={() => onSelect(fk.id)}
              >
                <div className="dex-card-top">
                  <span>№ {fk.dexDisplay.padStart(4, '0')}</span>
                </div>
                <div className="dex-card-img-wrap">
                  {fk.image ? (
                    <FakemonImg src={fk.image} alt={fk.name} className="dex-card-img" loading="lazy" />
                  ) : (
                    <span style={{ color: '#94a3b8', fontSize: 12 }}>?</span>
                  )}
                </div>
                <div className="dex-card-name">{fk.name}</div>
                <div className="pk-types-row" style={{ justifyContent: 'center' }}>
                  {fk.types.map((t) => (
                    <TypeBadge key={t} type={t} size="sm" />
                  ))}
                </div>
                <div className="dex-card-bst">
                  {bst > 0 ? `BST : ${bst}` : 'Stats non définies'}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="dex-table-wrap">
          <table className="tableaustandard centre dex-table">
            <thead>
              <tr>
                <th>№</th>
                <th>Image</th>
                <th>Nom</th>
                <th>Types</th>
                <th>Talents</th>
                <th>PV</th>
                <th>Atk</th>
                <th>Déf</th>
                <th>AtS</th>
                <th>DéS</th>
                <th>Vit</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((fk) => {
                const bst = getBst(fk.stats);
                return (
                  <tr key={fk.id} onClick={() => onSelect(fk.id)}>
                    <td><strong>{fk.dexDisplay.padStart(4, '0')}</strong></td>
                    <td>
                      {fk.image && <FakemonImg src={fk.image} alt={fk.name} className="dex-table-img" loading="lazy" />}
                    </td>
                    <td style={{ textAlign: 'left' }}><strong style={{ color: '#3366cc' }}>{fk.name}</strong></td>
                    <td>
                      <div className="pk-types-row" style={{ justifyContent: 'center' }}>
                        {fk.types.map((t) => <TypeBadge key={t} type={t} size="sm" />)}
                      </div>
                    </td>
                    <td style={{ fontSize: 12, textAlign: 'left' }}>
                      {fk.abilities.map((a) => (a.isHidden ? `${a.name} (C)` : a.name)).join(', ') || '—'}
                    </td>
                    <td>{fk.stats.hp || '—'}</td>
                    <td>{fk.stats.atk || '—'}</td>
                    <td>{fk.stats.def || '—'}</td>
                    <td>{fk.stats.spa || '—'}</td>
                    <td>{fk.stats.spd || '—'}</td>
                    <td>{fk.stats.spe || '—'}</td>
                    <td><strong>{bst || '—'}</strong></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
