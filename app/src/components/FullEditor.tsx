import React, { useState } from 'react';
import { Check, Copy, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import type { Fakemon, MoveEntry } from '../types/fakemon';
import { ALL_TYPES, STAT_COLORS, getBst } from '../data/types';
import { TypePicker } from './TypeBadge';
import { FakemonImg } from './FakemonImg';

interface FullEditorProps {
  fakemon: Fakemon;
  allFakemons: Fakemon[];
  initialTab?: string;
  onSave: (updated: Fakemon) => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
  onDuplicate: (fk: Fakemon) => void;
  onUploadImage: (file: File) => Promise<string>;
}

const STAT_META = [
  { key: 'hp', label: 'PV' },
  { key: 'atk', label: 'Attaque' },
  { key: 'def', label: 'Défense' },
  { key: 'spa', label: 'Attaque Spéciale' },
  { key: 'spd', label: 'Défense Spéciale' },
  { key: 'spe', label: 'Vitesse' },
] as const;

const SUBTABS = [
  { id: 'general', label: 'Général' },
  { id: 'types', label: 'Types & Talents' },
  { id: 'stats', label: 'Statistiques' },
  { id: 'evolutions', label: 'Évolutions' },
  { id: 'lore', label: 'Description & Étymologie' },
  { id: 'moves', label: 'Capacités' },
  { id: 'images', label: 'Images & Notes' },
];

export const FullEditor: React.FC<FullEditorProps> = ({
  fakemon,
  allFakemons,
  initialTab = 'general',
  onSave,
  onCancel,
  onDelete,
  onDuplicate,
  onUploadImage,
}) => {
  const [tab, setTab] = useState(initialTab);
  const [draft, setDraft] = useState<Fakemon>(() => JSON.parse(JSON.stringify(fakemon)) as Fakemon);

  const handleMainImage = async (file: File) => {
    const url = await onUploadImage(file);
    setDraft((prev) => ({ ...prev, image: url }));
  };

  const handleAltImage = async (file: File) => {
    const url = await onUploadImage(file);
    setDraft((prev) => ({ ...prev, altImages: [...(prev.altImages || []), url] }));
  };

  const setGenderPreset = (preset: '50-50' | '875-125' | '125-875' | '100-0' | '0-100' | 'none') => {
    if (preset === 'none') {
      setDraft({ ...draft, gender: { male: 0, female: 0, genderless: true, raw: 'Asexué' } });
    } else if (preset === '50-50') {
      setDraft({ ...draft, gender: { male: 50, female: 50, genderless: false, raw: '50 % mâle ; 50 % femelle' } });
    } else if (preset === '875-125') {
      setDraft({ ...draft, gender: { male: 87.5, female: 12.5, genderless: false, raw: '87,5 % mâle ; 12,5 % femelle' } });
    } else if (preset === '125-875') {
      setDraft({ ...draft, gender: { male: 12.5, female: 87.5, genderless: false, raw: '12,5 % mâle ; 87,5 % femelle' } });
    } else if (preset === '100-0') {
      setDraft({ ...draft, gender: { male: 100, female: 0, genderless: false, raw: '100 % mâle' } });
    } else if (preset === '0-100') {
      setDraft({ ...draft, gender: { male: 0, female: 100, genderless: false, raw: '100 % femelle' } });
    }
  };

  return (
    <div>
      <div className="wiki-article-title-row">
        <h1 className="wiki-h1">
          <span>Modification : {draft.name || 'Sans nom'}</span>
          <span className="wiki-h1-dex">N°{draft.dexDisplay}</span>
        </h1>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm" onClick={() => onDuplicate(draft)}>
            <Copy size={13} /> Dupliquer
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => {
              if (window.confirm(`Supprimer définitivement « ${fakemon.name} » ?`)) {
                onDelete(fakemon.id);
              }
            }}
          >
            <Trash2 size={13} /> Supprimer
          </button>
        </div>
      </div>

      <p className="wiki-subtitle">
        Modifiez librement chaque élément de la fiche. Les changements sont enregistrés automatiquement sur disque dès validation.
      </p>

      {/* Sub-tabs */}
      <div className="editor-subtabs">
        {SUBTABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`editor-subtab ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* GENERAL */}
      {tab === 'general' && (
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label">Nom français</label>
            <input
              className="form-input"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Numéro Pokédex</label>
            <input
              className="form-input"
              value={draft.dexDisplay}
              onChange={(e) => {
                const v = e.target.value;
                const n = parseInt(v, 10);
                setDraft({ ...draft, dexDisplay: v, dexNumber: isNaN(n) ? draft.dexNumber : n });
              }}
              placeholder="001"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Objet tenu (Peut tenir)</label>
            <input
              className="form-input"
              value={draft.heldItem}
              onChange={(e) => setDraft({ ...draft, heldItem: e.target.value })}
              placeholder="Ex. : Baie Oran"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Taille</label>
            <input
              className="form-input"
              value={draft.height}
              onChange={(e) => setDraft({ ...draft, height: e.target.value })}
              placeholder="Ex. : 0,7 m"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Poids</label>
            <input
              className="form-input"
              value={draft.weight}
              onChange={(e) => setDraft({ ...draft, weight: e.target.value })}
              placeholder="Ex. : 6,9 kg"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Groupes d'Œuf (séparés par des virgules)</label>
            <input
              className="form-input"
              value={draft.eggGroups.join(', ')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  eggGroups: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              placeholder="Ex. : Monstrueux, Végétal"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Cycles d'éclosion</label>
            <input
              className="form-input"
              value={draft.eggCycles || ''}
              onChange={(e) => setDraft({ ...draft, eggCycles: e.target.value })}
              placeholder="Ex. : 20"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Points effort (EV)</label>
            <input
              className="form-input"
              value={draft.evYield || ''}
              onChange={(e) => setDraft({ ...draft, evYield: e.target.value })}
              placeholder="Ex. : +1 Att. Spé"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Expérience de base</label>
            <input
              className="form-input"
              value={draft.expYield || ''}
              onChange={(e) => setDraft({ ...draft, expYield: e.target.value })}
              placeholder="Ex. : 64"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Expérience au niveau 100</label>
            <input
              className="form-input"
              value={draft.expMax || ''}
              onChange={(e) => setDraft({ ...draft, expMax: e.target.value })}
              placeholder="Ex. : 1 059 860"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Taux de capture</label>
            <input
              className="form-input"
              value={draft.captureRate || ''}
              onChange={(e) => setDraft({ ...draft, captureRate: e.target.value })}
              placeholder="Ex. : 45"
            />
          </div>
        </div>
      )}

      {/* TYPES & TALENTS */}
      {tab === 'types' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="form-field">
            <label className="form-label">Types (1 ou 2 maximum)</label>
            <TypePicker
              selected={draft.types}
              onChange={(types) => setDraft({ ...draft, types })}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Talents</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {draft.abilities.map((ab, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    className="form-input"
                    value={ab.name}
                    placeholder="Nom du talent"
                    onChange={(e) => {
                      const next = [...draft.abilities];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setDraft({ ...draft, abilities: next });
                    }}
                  />
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5, whiteSpace: 'nowrap', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={ab.isHidden}
                      onChange={(e) => {
                        const next = [...draft.abilities];
                        next[idx] = { ...next[idx], isHidden: e.target.checked };
                        setDraft({ ...draft, abilities: next });
                      }}
                    />
                    Talent caché
                  </label>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        abilities: draft.abilities.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <div>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      abilities: [...draft.abilities, { name: '', isHidden: false }],
                    })
                  }
                >
                  <Plus size={13} /> Ajouter un talent
                </button>
              </div>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Répartition des sexes</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              <button type="button" className="btn btn-sm" onClick={() => setGenderPreset('50-50')}>50 / 50</button>
              <button type="button" className="btn btn-sm" onClick={() => setGenderPreset('875-125')}>87,5 % ♂ / 12,5 % ♀</button>
              <button type="button" className="btn btn-sm" onClick={() => setGenderPreset('125-875')}>12,5 % ♂ / 87,5 % ♀</button>
              <button type="button" className="btn btn-sm" onClick={() => setGenderPreset('100-0')}>100 % ♂</button>
              <button type="button" className="btn btn-sm" onClick={() => setGenderPreset('0-100')}>100 % ♀</button>
              <button type="button" className="btn btn-sm" onClick={() => setGenderPreset('none')}>Asexué</button>
            </div>
            <input
              className="form-input"
              value={draft.gender.raw}
              onChange={(e) => setDraft({ ...draft, gender: { ...draft.gender, raw: e.target.value } })}
              placeholder="Texte personnalisé (ex. : 50 % mâle ; 50 % femelle)"
            />
          </div>
        </div>
      )}

      {/* STATS */}
      {tab === 'stats' && (
        <div style={{ maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {STAT_META.map(({ key, label }) => {
            const val = draft.stats[key] || 0;
            const pct = Math.min(100, (val / 255) * 100);
            return (
              <div key={key} style={{ display: 'grid', gridTemplateColumns: '150px 1fr 72px', gap: 12, alignItems: 'center' }}>
                <label style={{ fontWeight: 700, fontSize: 13 }}>{label}</label>
                <div>
                  <input
                    type="range"
                    min={0}
                    max={255}
                    value={val}
                    style={{ width: '100%' }}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        stats: { ...draft.stats, [key]: Number(e.target.value) },
                      })
                    }
                  />
                  <div className="pk-stats-bar-track" style={{ height: 10 }}>
                    <div
                      className="pk-stats-bar-fill"
                      style={{ width: `${pct}%`, backgroundColor: STAT_COLORS[key], height: 10, border: '1px solid #000' }}
                    />
                  </div>
                </div>
                <input
                  type="number"
                  min={0}
                  max={255}
                  className="form-input"
                  style={{ textAlign: 'right', fontWeight: 700 }}
                  value={val}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      stats: {
                        ...draft.stats,
                        [key]: Math.max(0, Math.min(255, Number(e.target.value) || 0)),
                      },
                    })
                  }
                />
              </div>
            );
          })}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#eef3f8', borderRadius: 6, fontWeight: 800 }}>
            <span>Somme des statistiques de base</span>
            <span>{getBst(draft.stats)}</span>
          </div>
        </div>
      )}

      {/* EVOLUTIONS */}
      {tab === 'evolutions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <datalist id="editor-fakemon-names">
            {allFakemons.map((f) => <option key={f.id} value={f.name} />)}
          </datalist>
          {draft.evolutions.map((ev, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <strong style={{ width: 65, fontSize: 12.5 }}>Stade {idx + 1}</strong>
              <input
                className="form-input"
                style={{ flex: 1, minWidth: 160 }}
                list="editor-fakemon-names"
                value={ev.species}
                placeholder="Nom du Pokémon"
                onChange={(e) => {
                  const next = [...draft.evolutions];
                  next[idx] = { ...next[idx], species: e.target.value };
                  setDraft({ ...draft, evolutions: next });
                }}
              />
              {idx > 0 && (
                <input
                  className="form-input"
                  style={{ flex: 1, minWidth: 160 }}
                  value={ev.condition}
                  placeholder="Condition (ex: Niveau 16)"
                  onChange={(e) => {
                    const next = [...draft.evolutions];
                    next[idx] = { ...next[idx], condition: e.target.value };
                    setDraft({ ...draft, evolutions: next });
                  }}
                />
              )}
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() =>
                  setDraft({
                    ...draft,
                    evolutions: draft.evolutions.filter((_, i) => i !== idx),
                  })
                }
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
          <div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                setDraft({
                  ...draft,
                  evolutions: [...draft.evolutions, { species: '', condition: 'Niveau ' }],
                })
              }
            >
              <Plus size={13} /> Ajouter une étape
            </button>
          </div>
          <div className="form-field">
            <label className="form-label">Note d'évolution</label>
            <input
              className="form-input"
              value={draft.evolutionNote}
              onChange={(e) => setDraft({ ...draft, evolutionNote: e.target.value })}
              placeholder="Ex. : LV16, Pierre Eau, Bonheur…"
            />
          </div>
        </div>
      )}

      {/* LORE */}
      {tab === 'lore' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-field">
            <label className="form-label">Physionomie et attitudes</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: 90 }}
              value={draft.physionomy || ''}
              onChange={(e) => setDraft({ ...draft, physionomy: e.target.value })}
              placeholder="Description physique, apparence, comportement…"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Description du Pokédex</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: 110 }}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="Description officielle du Pokédex…"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Étymologie</label>
            <textarea
              className="form-textarea"
              value={draft.etymology}
              onChange={(e) => setDraft({ ...draft, etymology: e.target.value })}
              placeholder="Ex. : Vegetus vient de végétal et du suffixe -us."
            />
          </div>
          <div className="form-field">
            <label className="form-label">Localisations / Habitat</label>
            <input
              className="form-input"
              value={draft.locations}
              onChange={(e) => setDraft({ ...draft, locations: e.target.value })}
              placeholder="Ex. : Route 1, Plaines verdoyantes…"
            />
          </div>
        </div>
      )}

      {/* MOVES */}
      {tab === 'moves' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {draft.moves.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: '64px 1.6fr 120px 100px 64px 64px 56px 34px', gap: 6, fontSize: 11.5, fontWeight: 700, color: '#475569' }}>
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
          {draft.moves.map((mv, idx) => (
            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '64px 1.6fr 120px 100px 64px 64px 56px 34px', gap: 6, alignItems: 'center' }}>
              <input className="form-input" value={mv.level} onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], level: e.target.value }; setDraft({ ...draft, moves: n }); }} />
              <input className="form-input" value={mv.name} onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], name: e.target.value }; setDraft({ ...draft, moves: n }); }} />
              <select className="form-select" value={mv.type} onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], type: e.target.value }; setDraft({ ...draft, moves: n }); }}>
                {ALL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select className="form-select" value={mv.category} onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], category: e.target.value as MoveEntry['category'] }; setDraft({ ...draft, moves: n }); }}>
                <option value="Physique">Physique</option>
                <option value="Spécial">Spécial</option>
                <option value="Statut">Statut</option>
              </select>
              <input className="form-input" value={mv.power} onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], power: e.target.value }; setDraft({ ...draft, moves: n }); }} />
              <input className="form-input" value={mv.accuracy} onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], accuracy: e.target.value }; setDraft({ ...draft, moves: n }); }} />
              <input className="form-input" value={mv.pp} onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], pp: e.target.value }; setDraft({ ...draft, moves: n }); }} />
              <button type="button" className="btn btn-danger btn-sm" onClick={() => setDraft({ ...draft, moves: draft.moves.filter((_, i) => i !== idx) })}>
                <Trash2 size={12} />
              </button>
            </div>
          ))}
          <div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                setDraft({
                  ...draft,
                  moves: [
                    ...draft.moves,
                    { level: '1', name: '', type: draft.types[0] || 'Normal', category: 'Physique', power: '40', accuracy: '100', pp: '35' },
                  ],
                })
              }
            >
              <Plus size={13} /> Ajouter une capacité
            </button>
          </div>
        </div>
      )}

      {/* IMAGES & NOTES */}
      {tab === 'images' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: 12, background: '#fff', textAlign: 'center', width: 170 }}>
              {draft.image ? (
                <FakemonImg src={draft.image} alt={draft.name} style={{ width: 130, height: 130, objectFit: 'contain' }} />
              ) : (
                <div style={{ width: 130, height: 130, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', borderRadius: 6, color: '#64748b' }}>
                  Aucune image
                </div>
              )}
              <label className="btn btn-sm" style={{ marginTop: 8, width: '100%' }}>
                <ImagePlus size={13} /> Remplacer
                <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) handleMainImage(f); e.target.value = ''; }} />
              </label>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              {(draft.altImages || []).map((src, i) => (
                <div key={i} style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: 8, background: '#fff', textAlign: 'center' }}>
                  <FakemonImg src={src} alt="" style={{ width: 96, height: 96, objectFit: 'contain' }} />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    style={{ marginTop: 6, width: '100%' }}
                    onClick={() => setDraft({ ...draft, altImages: draft.altImages.filter((_, idx) => idx !== i) })}
                  >
                    Retirer
                  </button>
                </div>
              ))}
              <label className="dropzone" style={{ minWidth: 160 }}>
                <ImagePlus size={18} style={{ display: 'block', margin: '0 auto 4px' }} />
                <span>Ajouter une variante</span>
                <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) handleAltImage(f); e.target.value = ''; }} />
              </label>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Notes de développement</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: 110 }}
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              placeholder="Notes internes, inspirations, équilibrage…"
            />
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid #cbd5e1', marginTop: 22, paddingTop: 14 }}>
        <button type="button" className="btn" onClick={onCancel}>
          <X size={14} /> Annuler
        </button>
        <button type="button" className="btn btn-success" onClick={() => onSave(draft)}>
          <Check size={14} /> Enregistrer les modifications
        </button>
      </div>
    </div>
  );
};
