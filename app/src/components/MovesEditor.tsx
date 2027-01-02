import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import type { MoveEntry } from '../types/fakemon';
import { ALL_TYPES } from '../data/types';
import { MoveNameAutocomplete } from './MoveNameAutocomplete';

interface MovesEditorProps {
  moves: MoveEntry[];
  defaultType: string;
  onChange: (next: MoveEntry[]) => void;
}

function parseLevelOrder(level: string): { group: number; num: number; text: string } {
  const clean = level.trim().toLowerCase();
  if (!clean || clean === '—' || clean === '-' || clean === 'départ' || clean === 'depart' || clean === 'base') {
    return { group: 0, num: 0, text: clean };
  }
  const m = clean.match(/^(?:niv\.?\s*|lv\.?\s*)?(\d+)$/);
  if (m) {
    return { group: 1, num: parseInt(m[1], 10), text: clean };
  }
  return { group: 2, num: 0, text: clean };
}

export const MovesEditor: React.FC<MovesEditorProps> = ({ moves, defaultType, onChange }) => {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  const updateMove = (idx: number, patch: Partial<MoveEntry>) => {
    const next = [...moves];
    next[idx] = { ...next[idx], ...patch };
    onChange(next);
  };

  const removeMove = (idx: number) => {
    onChange(moves.filter((_, i) => i !== idx));
  };

  const moveItem = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0 || from >= moves.length || to >= moves.length) {
      return;
    }
    const next = [...moves];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  const sortByLevel = () => {
    const next = [...moves].sort((a, b) => {
      const pa = parseLevelOrder(a.level);
      const pb = parseLevelOrder(b.level);
      if (pa.group !== pb.group) return pa.group - pb.group;
      if (pa.num !== pb.num) return pa.num - pb.num;
      return pa.text.localeCompare(pb.text, 'fr') || a.name.localeCompare(b.name, 'fr');
    });
    onChange(next);
  };

  const addMove = () => {
    onChange([
      ...moves,
      {
        level: '1',
        name: '',
        type: defaultType || 'Normal',
        category: 'Physique',
        power: '40',
        accuracy: '100',
        pp: '35',
      },
    ]);
  };

  const handleDragStart = (e: React.DragEvent, idx: number) => {
    setDragIdx(idx);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(idx));
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    if (dragIdx === null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (overIdx !== idx) setOverIdx(idx);
  };

  const handleDrop = (e: React.DragEvent, targetIdx: number) => {
    e.preventDefault();
    const from = dragIdx ?? parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (!Number.isNaN(from)) {
      moveItem(from, targetIdx);
    }
    setDragIdx(null);
    setOverIdx(null);
  };

  const handleDragEnd = () => {
    setDragIdx(null);
    setOverIdx(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {moves.length > 0 && (
        <div className="move-editor-row move-editor-header">
          <span />
          <span />
          <span>Niv.</span>
          <span>Capacité</span>
          <span>Type</span>
          <span>Catégorie</span>
          <span>Puiss.</span>
          <span>Préc.</span>
          <span>PP</span>
          <span />
        </div>
      )}

      {moves.map((mv, idx) => {
        const isDragging = dragIdx === idx;
        const isOver = overIdx === idx && dragIdx !== null && dragIdx !== idx;
        const overClass = isOver
          ? dragIdx < idx
            ? ' move-row-dragover-bottom'
            : ' move-row-dragover-top'
          : '';
        return (
          <div
            key={idx}
            className={`move-editor-row${isDragging ? ' move-row-dragging' : ''}${overClass}`}
            onDragOver={(e) => handleDragOver(e, idx)}
            onDrop={(e) => handleDrop(e, idx)}
          >
            <button
              type="button"
              className="move-drag-handle"
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragEnd={handleDragEnd}
              title="Glisser pour réordonner"
              aria-label="Glisser pour réordonner"
            >
              <GripVertical size={15} />
            </button>

            <div className="move-reorder-btns">
              <button
                type="button"
                className="move-arrow-btn"
                disabled={idx === 0}
                onClick={() => moveItem(idx, idx - 1)}
                title="Monter"
                aria-label="Monter la capacité"
              >
                <ArrowUp size={12} />
              </button>
              <button
                type="button"
                className="move-arrow-btn"
                disabled={idx === moves.length - 1}
                onClick={() => moveItem(idx, idx + 1)}
                title="Descendre"
                aria-label="Descendre la capacité"
              >
                <ArrowDown size={12} />
              </button>
            </div>

            <input
              className="form-input"
              value={mv.level}
              placeholder="Niv."
              onChange={(e) => updateMove(idx, { level: e.target.value })}
            />

            <MoveNameAutocomplete
              value={mv.name}
              placeholder="Capacité (auto-complétion 9G)"
              onChangeText={(text) => updateMove(idx, { name: text })}
              onSelectMove={(selected) => updateMove(idx, selected)}
            />

            <select
              className="form-select"
              value={mv.type}
              onChange={(e) => updateMove(idx, { type: e.target.value })}
            >
              {ALL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              value={mv.category}
              onChange={(e) =>
                updateMove(idx, { category: e.target.value as MoveEntry['category'] })
              }
            >
              <option value="Physique">Physique</option>
              <option value="Spécial">Spécial</option>
              <option value="Statut">Statut</option>
            </select>

            <input
              className="form-input"
              value={mv.power}
              placeholder="Puiss."
              onChange={(e) => updateMove(idx, { power: e.target.value })}
            />

            <input
              className="form-input"
              value={mv.accuracy}
              placeholder="Préc."
              onChange={(e) => updateMove(idx, { accuracy: e.target.value })}
            />

            <input
              className="form-input"
              value={mv.pp}
              placeholder="PP"
              onChange={(e) => updateMove(idx, { pp: e.target.value })}
            />

            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => removeMove(idx)}
              title="Supprimer cette capacité"
            >
              <Trash2 size={12} />
            </button>
          </div>
        );
      })}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
        <button type="button" className="btn btn-sm" onClick={addMove}>
          <Plus size={12} /> Ajouter une capacité
        </button>
        {moves.length > 1 && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={sortByLevel}
            title="Trier automatiquement par niveau d'apprentissage croissant"
          >
            <ArrowUpDown size={12} /> Trier par niveau
          </button>
        )}
      </div>
    </div>
  );
};
