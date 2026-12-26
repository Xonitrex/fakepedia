import React, { useMemo, useState } from 'react';
import {
  Check,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { EditableSection, Fakemon, MoveEntry } from '../types/fakemon';
import {
  ALL_TYPES,
  CATEGORY_ICONS,
  STAT_COLORS,
  calcStatRange,
  getBst,
  getTypeMultiplier,
  getTypeTheme,
} from '../data/types';
import { Infobox } from './Infobox';
import { TypePicker } from './TypeBadge';
import { FakemonImg } from './FakemonImg';
import { RichText } from './RichText';
import { CAN_EDIT } from '../utils/assets';

interface PokemonPageProps {
  fakemon: Fakemon;
  allFakemons: Fakemon[];
  onNavigate: (id: string) => void;
  onUpdate: (updated: Fakemon) => void;
  onOpenFullEditor: (tab?: string) => void;
  onUploadImage: (file: File) => Promise<string>;
  onSelectTypeFilter: (type: string) => void;
}

const STAT_META = [
  { key: 'hp', label: 'PV', isHp: true },
  { key: 'atk', label: 'Attaque', isHp: false },
  { key: 'def', label: 'Défense', isHp: false },
  { key: 'spa', label: 'Attaque Spéciale', isHp: false },
  { key: 'spd', label: 'Défense Spéciale', isHp: false },
  { key: 'spe', label: 'Vitesse', isHp: false },
] as const;

export const PokemonPage: React.FC<PokemonPageProps> = ({
  fakemon,
  allFakemons,
  onNavigate,
  onUpdate,
  onOpenFullEditor,
  onUploadImage,
  onSelectTypeFilter,
}) => {
  const [editing, setEditing] = useState<EditableSection | null>(null);
  const [draft, setDraft] = useState<Fakemon>(fakemon);

  const startEdit = (section: EditableSection) => {
    if (!CAN_EDIT) return;
    setDraft(JSON.parse(JSON.stringify(fakemon)) as Fakemon);
    setEditing(section);
  };

  const cancelEdit = () => setEditing(null);

  const saveEdit = () => {
    onUpdate(draft);
    setEditing(null);
  };

  const theme = getTypeTheme(fakemon.types[0]);
  const bst = getBst(fakemon.stats);
  const avgStat = bst > 0 ? Math.round((bst / 6) * 10) / 10 : 0;

  const sortedFakemons = useMemo(
    () =>
      [...allFakemons].sort(
        (a, b) => a.dexNumber - b.dexNumber || a.name.localeCompare(b.name, 'fr')
      ),
    [allFakemons]
  );

  const currentIdx = sortedFakemons.findIndex((f) => f.id === fakemon.id);
  const prevFk = currentIdx > 0 ? sortedFakemons[currentIdx - 1] : null;
  const nextFk = currentIdx >= 0 && currentIdx < sortedFakemons.length - 1 ? sortedFakemons[currentIdx + 1] : null;

  const findByName = (species: string): Fakemon | undefined => {
    const clean = species.trim().toLowerCase();
    return allFakemons.find((f) => f.name.trim().toLowerCase() === clean);
  };

  const handleInfoboxImageUpload = async (file: File) => {
    const url = await onUploadImage(file);
    onUpdate({ ...fakemon, image: url });
  };

  const handleAltImageUpload = async (file: File) => {
    const url = await onUploadImage(file);
    onUpdate({ ...fakemon, altImages: [...(fakemon.altImages || []), url] });
  };

  const renderEditLink = (section: EditableSection, label = 'modifier') =>
    CAN_EDIT ? (
      <span className="mw-editsection">
        [
        <button type="button" className="mw-editsection-btn" onClick={() => startEdit(section)}>
          {label}
        </button>
        ]
      </span>
    ) : null;

  const formatMultiplier = (m: number): { cls: string; text: string } => {
    if (m === 0) return { cls: 'immunité', text: '× 0' };
    if (m === 0.25) return { cls: 'doublerésistance', text: '× ¼' };
    if (m === 0.5) return { cls: 'résistance', text: '× ½' };
    if (m === 2) return { cls: 'faiblesse', text: '× 2' };
    if (m >= 4) return { cls: 'doublefaiblesse', text: '× 4' };
    return { cls: 'standard', text: '' };
  };

  // Exact 7-column Poképédia ruban bar (top & bottom)
  const renderRubanNav = () => (
    <table className="tableaustandard ruban centre">
      <tbody>
        <tr>
          <td style={{ width: '7%' }}>
            {prevFk && (
              <button type="button" className="ruban-arrow" onClick={() => onNavigate(prevFk.id)} title={prevFk.name}>
                ◄
              </button>
            )}
          </td>
          <td style={{ width: '10%' }}>
            {prevFk?.image && (
              <button type="button" className="ruban-link-btn" onClick={() => onNavigate(prevFk.id)} title={prevFk.name}>
                <FakemonImg src={prevFk.image} alt={prevFk.name} className="ruban-mini-img" />
              </button>
            )}
          </td>
          <td style={{ width: '16%', textAlign: 'left' }}>
            {prevFk && (
              <button type="button" className="ruban-link-btn" style={{ textAlign: 'left' }} onClick={() => onNavigate(prevFk.id)}>
                {prevFk.name}
                <br />
                {prevFk.dexDisplay.padStart(4, '0')}
              </button>
            )}
          </td>
          <td>
            <b>{fakemon.name}</b>
            <br />
            {fakemon.dexDisplay.padStart(4, '0')}
          </td>
          <td style={{ width: '16%', textAlign: 'right' }}>
            {nextFk && (
              <button type="button" className="ruban-link-btn" style={{ textAlign: 'right' }} onClick={() => onNavigate(nextFk.id)}>
                {nextFk.name}
                <br />
                {nextFk.dexDisplay.padStart(4, '0')}
              </button>
            )}
          </td>
          <td style={{ width: '10%' }}>
            {nextFk?.image && (
              <button type="button" className="ruban-link-btn" onClick={() => onNavigate(nextFk.id)} title={nextFk.name}>
                <FakemonImg src={nextFk.image} alt={nextFk.name} className="ruban-mini-img" />
              </button>
            )}
          </td>
          <td style={{ width: '7%' }}>
            {nextFk && (
              <button type="button" className="ruban-arrow" onClick={() => onNavigate(nextFk.id)} title={nextFk.name}>
                ►
              </button>
            )}
          </td>
        </tr>
      </tbody>
    </table>
  );

  return (
    <div className="mw-body-content">
      {/* Top Exact Poképédia Ruban Navigation */}
      {renderRubanNav()}

      {/* Right-hand Exact Poképédia Infobox */}
      <Infobox
        fakemon={fakemon}
        onEditInfobox={() => onOpenFullEditor('general')}
        onUploadImage={handleInfoboxImageUpload}
        onSelectTypeFilter={onSelectTypeFilter}
      />

      {/* ===== H2: À PROPOS DU POKÉMON ===== */}
      <div className="mw-heading mw-heading2">
        <h2 id="sec-apropos">À propos du Pokémon</h2>
      </div>

      {/* H3: Physionomie et attitudes */}
      <div className="mw-heading mw-heading3">
        <h3 id="sec-physionomie">Physionomie et attitudes</h3>
        {renderEditLink('physionomy')}
      </div>
      {editing === 'physionomy' ? (
        <div className="inline-editor-box">
          <textarea
            className="form-textarea"
            value={draft.physionomy || ''}
            onChange={(e) => setDraft({ ...draft, physionomy: e.target.value })}
            placeholder="Décrivez l'apparence, le comportement et les attitudes du Pokémon…"
          />
          <div className="inline-editor-actions">
            <button type="button" className="btn btn-sm" onClick={cancelEdit}><X size={13} /> Annuler</button>
            <button type="button" className="btn btn-success btn-sm" onClick={saveEdit}><Check size={13} /> Enregistrer</button>
          </div>
        </div>
      ) : (
        <p>
          {fakemon.physionomy ? (
            <RichText text={fakemon.physionomy} />
          ) : (
            <span style={{ color: '#72777d', fontStyle: 'italic' }}>
              {CAN_EDIT
                ? `Section à rédiger — cliquez sur [modifier] pour décrire l'apparence et le caractère de ${fakemon.name}.`
                : 'Non renseigné.'}
            </span>
          )}
        </p>
      )}

      {/* H3: Évolution (exact vertical table.tableaustandard) */}
      <div className="mw-heading mw-heading3">
        <h3 id="sec-evolution">Évolution</h3>
        {renderEditLink('evolutions')}
      </div>

      {editing === 'evolutions' ? (
        <div className="inline-editor-box">
          {draft.evolutions.map((ev, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <strong style={{ width: 62, fontSize: 12 }}>Stade {idx + 1}</strong>
              <input
                className="form-input"
                style={{ flex: 1, minWidth: 140 }}
                list="evo-names-list"
                value={ev.species}
                onChange={(e) => {
                  const next = [...draft.evolutions];
                  next[idx] = { ...next[idx], species: e.target.value };
                  setDraft({ ...draft, evolutions: next });
                }}
                placeholder="Nom du Pokémon"
              />
              {idx > 0 && (
                <input
                  className="form-input"
                  style={{ flex: 1, minWidth: 140 }}
                  value={ev.condition}
                  onChange={(e) => {
                    const next = [...draft.evolutions];
                    next[idx] = { ...next[idx], condition: e.target.value };
                    setDraft({ ...draft, evolutions: next });
                  }}
                  placeholder="Ex. : Niveau 16"
                />
              )}
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setDraft({ ...draft, evolutions: draft.evolutions.filter((_, i) => i !== idx) })}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
          <datalist id="evo-names-list">
            {allFakemons.map((f) => <option key={f.id} value={f.name} />)}
          </datalist>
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
              <Plus size={12} /> Ajouter une évolution
            </button>
          </div>
          <div className="form-field">
            <label className="form-label">Note d'évolution (optionnel)</label>
            <input
              className="form-input"
              value={draft.evolutionNote}
              onChange={(e) => setDraft({ ...draft, evolutionNote: e.target.value })}
              placeholder="Ex. : Évolue au niveau 16"
            />
          </div>
          <div className="inline-editor-actions">
            <button type="button" className="btn btn-sm" onClick={cancelEdit}>Annuler</button>
            <button type="button" className="btn btn-success btn-sm" onClick={saveEdit}><Check size={13} /> Enregistrer</button>
          </div>
        </div>
      ) : (
        <>
          {fakemon.evolutions.length > 1 && (
            <p>
              {fakemon.evolutions.map((ev, i) => {
                const rawCond = (ev.condition || '').trim();
                const lvlMatch = rawCond.match(/^(?:niveau|niv\.?|lv\.?)\s*(\d+)$/i);
                const condText = lvlMatch
                  ? ` à partir du niveau ${lvlMatch[1]}`
                  : rawCond
                  ? ` (${rawCond})`
                  : '';
                return (
                  <React.Fragment key={i}>
                    {i === 1 && ` évolue${condText} en `}
                    {i >= 2 && `, qui lui-même évolue${condText} en `}
                    <b>{ev.species || '?'}</b>
                  </React.Fragment>
                );
              })}
              .
            </p>
          )}
          <table className={`tableaustandard pk-evo-table ${theme.className}`}>
            <tbody>
              <tr>
                <th>Famille d'évolution de {fakemon.evolutions[0]?.species?.trim() || fakemon.name}</th>
              </tr>
              {(fakemon.evolutions.length > 0 ? fakemon.evolutions : [{ species: fakemon.name, condition: '' }]).map(
                (ev, idx) => {
                  const match = findByName(ev.species);
                  const isSelf = match?.id === fakemon.id || ev.species.toLowerCase() === fakemon.name.toLowerCase();
                  return (
                    <React.Fragment key={idx}>
                      {idx > 0 && (
                        <tr>
                          <td style={{ padding: '4px 8px', background: '#fcfcfc', color: '#000' }}>
                            <small>
                              {ev.condition || 'Évolution'} <span>▼</span>
                            </small>
                          </td>
                        </tr>
                      )}
                      <tr>
                        <td>
                          <button
                            type="button"
                            className={`pk-evo-link ${isSelf ? 'self' : ''}`}
                            onClick={() => {
                              if (match && !isSelf) onNavigate(match.id);
                            }}
                          >
                            {match?.image ? (
                              <FakemonImg src={match.image} alt={ev.species} className="pk-evo-sprite" />
                            ) : (
                              <div
                                className="pk-evo-sprite"
                                style={{
                                  background: '#f1f5f9',
                                  border: '1px dashed #cbd5e1',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: 22,
                                  color: '#94a3b8',
                                }}
                              >
                                ?
                              </div>
                            )}
                            <span>{ev.species || '?'}</span>
                          </button>
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                }
              )}
            </tbody>
          </table>
          {fakemon.evolutionNote && fakemon.evolutionNote !== '?' && (
            <p style={{ fontSize: 12.5, color: '#54595d' }}>
              <i>Note : <RichText text={fakemon.evolutionNote} /></i>
            </p>
          )}
        </>
      )}

      {/* H3: Talents */}
      <div className="mw-heading mw-heading3">
        <h3 id="sec-talents">Talents</h3>
        {renderEditLink('talents')}
      </div>
      {editing === 'talents' ? (
        <div className="inline-editor-box">
          {draft.abilities.map((ab, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                className="form-input"
                value={ab.name}
                onChange={(e) => {
                  const next = [...draft.abilities];
                  next[idx] = { ...next[idx], name: e.target.value };
                  setDraft({ ...draft, abilities: next });
                }}
                placeholder="Nom du talent"
              />
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12.5, whiteSpace: 'nowrap' }}>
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
                onClick={() => setDraft({ ...draft, abilities: draft.abilities.filter((_, i) => i !== idx) })}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
          <div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setDraft({ ...draft, abilities: [...draft.abilities, { name: '', isHidden: false }] })}
            >
              <Plus size={12} /> Ajouter un talent
            </button>
          </div>
          <div className="inline-editor-actions">
            <button type="button" className="btn btn-sm" onClick={cancelEdit}>Annuler</button>
            <button type="button" className="btn btn-success btn-sm" onClick={saveEdit}><Check size={13} /> Enregistrer</button>
          </div>
        </div>
      ) : fakemon.abilities.length > 0 ? (
        <ul>
          {fakemon.abilities.map((ab, idx) => (
            <li key={idx}>
              <b>{ab.name}</b>
              {ab.isHidden ? ' (talent caché).' : '.'}
            </li>
          ))}
        </ul>
      ) : (
        <p style={{ color: '#72777d', fontStyle: 'italic' }}>Aucun talent renseigné.</p>
      )}

      {/* H3: Étymologie */}
      <div className="mw-heading mw-heading3">
        <h3 id="sec-etymologies">Étymologie</h3>
        {renderEditLink('etymology')}
      </div>
      {editing === 'etymology' ? (
        <div className="inline-editor-box">
          <textarea
            className="form-textarea"
            value={draft.etymology}
            onChange={(e) => setDraft({ ...draft, etymology: e.target.value })}
            placeholder="Origine du nom du Fakémon…"
          />
          <div className="inline-editor-actions">
            <button type="button" className="btn btn-sm" onClick={cancelEdit}>Annuler</button>
            <button type="button" className="btn btn-success btn-sm" onClick={saveEdit}><Check size={13} /> Enregistrer</button>
          </div>
        </div>
      ) : (
        <p style={{ margin: '6px 0 12px' }}>
          {fakemon.etymology ? <RichText text={fakemon.etymology} /> : <span style={{ color: '#72777d', fontStyle: 'italic' }}>Étymologie non renseignée.</span>}
        </p>
      )}

      {/* H3: Description du Pokédex */}
      <div className="mw-heading mw-heading3">
        <h3 id="sec-descriptions">Description du Pokédex</h3>
        {renderEditLink('description')}
      </div>
      {editing === 'description' ? (
        <div className="inline-editor-box">
          <textarea
            className="form-textarea"
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            placeholder="Description officielle du Pokédex…"
          />
          <div className="inline-editor-actions">
            <button type="button" className="btn btn-sm" onClick={cancelEdit}>Annuler</button>
            <button type="button" className="btn btn-success btn-sm" onClick={saveEdit}><Check size={13} /> Enregistrer</button>
          </div>
        </div>
      ) : (
        <p style={{ margin: '6px 0 12px' }}>
          {fakemon.description ? (
            <RichText text={fakemon.description} />
          ) : (
            <span style={{ color: '#72777d', fontStyle: 'italic' }}>
              Aucune description du Pokédex pour le moment.
            </span>
          )}
        </p>
      )}

      {/* ===== H2: LOCALISATIONS ===== */}
      <div className="mw-heading mw-heading2">
        <h2 id="sec-localisations">Localisations</h2>
        {renderEditLink('locations')}
      </div>
      {editing === 'locations' ? (
        <div className="inline-editor-box">
          <textarea
            className="form-textarea"
            value={draft.locations}
            onChange={(e) => setDraft({ ...draft, locations: e.target.value })}
            placeholder="Ex. : Route 1 (Herbes hautes, 20 %), Starter du Professeur…"
          />
          <div className="inline-editor-actions">
            <button type="button" className="btn btn-sm" onClick={cancelEdit}>Annuler</button>
            <button type="button" className="btn btn-success btn-sm" onClick={saveEdit}><Check size={13} /> Enregistrer</button>
          </div>
        </div>
      ) : (
        <table className={`tableaustandard ${theme.className}`} style={{ width: '75%', maxWidth: '100%', margin: '0.6em auto 1em' }}>
          <tbody>
            <tr>
              <th>Emplacements</th>
            </tr>
            <tr>
              <td>
                {fakemon.locations ? (
                  <RichText text={fakemon.locations} />
                ) : (
                  <span style={{ color: '#72777d', fontStyle: 'italic' }}>Localisations non renseignées.</span>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      )}

      {/* ===== H2: CAPACITÉS APPRISES ===== */}
      <div className="mw-heading mw-heading2">
        <h2 id="sec-capacites">Capacités apprises</h2>
        {renderEditLink('moves')}
      </div>
      <div className="mw-heading mw-heading3">
        <h3>Par montée en niveau</h3>
      </div>

      {editing === 'moves' ? (
        <div className="inline-editor-box">
          {draft.moves.map((mv, idx) => (
            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '60px 1.6fr 116px 100px 60px 60px 52px 34px', gap: 6, alignItems: 'center' }}>
              <input className="form-input" value={mv.level} placeholder="Niv." onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], level: e.target.value }; setDraft({ ...draft, moves: n }); }} />
              <input className="form-input" value={mv.name} placeholder="Capacité" onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], name: e.target.value }; setDraft({ ...draft, moves: n }); }} />
              <select className="form-select" value={mv.type} onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], type: e.target.value }; setDraft({ ...draft, moves: n }); }}>
                {ALL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select className="form-select" value={mv.category} onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], category: e.target.value as MoveEntry['category'] }; setDraft({ ...draft, moves: n }); }}>
                <option value="Physique">Physique</option>
                <option value="Spécial">Spécial</option>
                <option value="Statut">Statut</option>
              </select>
              <input className="form-input" value={mv.power} placeholder="Puiss." onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], power: e.target.value }; setDraft({ ...draft, moves: n }); }} />
              <input className="form-input" value={mv.accuracy} placeholder="Préc." onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], accuracy: e.target.value }; setDraft({ ...draft, moves: n }); }} />
              <input className="form-input" value={mv.pp} placeholder="PP" onChange={(e) => { const n = [...draft.moves]; n[idx] = { ...n[idx], pp: e.target.value }; setDraft({ ...draft, moves: n }); }} />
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
                  moves: [...draft.moves, { level: '1', name: '', type: draft.types[0] || 'Normal', category: 'Physique', power: '40', accuracy: '100', pp: '35' }],
                })
              }
            >
              <Plus size={12} /> Ajouter une capacité
            </button>
          </div>
          <div className="inline-editor-actions">
            <button type="button" className="btn btn-sm" onClick={cancelEdit}>Annuler</button>
            <button type="button" className="btn btn-success btn-sm" onClick={saveEdit}><Check size={13} /> Enregistrer</button>
          </div>
        </div>
      ) : (
        <div className="tableau-overflow">
          <table className={`tableaustandard centre pk-moves-table ${theme.className}`}>
            <tbody>
              <tr>
                <th colSpan={6}>Capacité</th>
                <th>Niveau</th>
              </tr>
              <tr>
                <th>Nom</th>
                <th>Type</th>
                <th>Catégorie</th>
                <th>Puissance</th>
                <th>Précision</th>
                <th>PP</th>
                <th>Niv.</th>
              </tr>
              {fakemon.moves.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ color: '#72777d', fontStyle: 'italic', padding: 10 }}>
                    {CAN_EDIT
                      ? 'Aucune capacité renseignée. Cliquez sur [modifier] pour compléter la table.'
                      : 'Aucune capacité renseignée.'}
                  </td>
                </tr>
              ) : (
                fakemon.moves.map((mv, idx) => {
                  const mTheme = getTypeTheme(mv.type);
                  return (
                    <tr key={idx}>
                      <td style={{ textAlign: 'left', fontWeight: 600 }}>{mv.name || '—'}</td>
                      <td>
                        <img
                          src={mTheme.horizontalIcon}
                          alt={mv.type}
                          title={mv.type}
                          width={80}
                          height={16}
                          className="pk-type-horiz-img"
                        />
                      </td>
                      <td>
                        <img src={CATEGORY_ICONS[mv.category]} alt={mv.category} title={mv.category} className="pk-cat-img" />
                      </td>
                      <td>{mv.power || '—'}</td>
                      <td>{mv.accuracy || '—'}</td>
                      <td>{mv.pp || '—'}</td>
                      <td><b>{mv.level || '—'}</b></td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ===== H2: SENSIBILITÉS (EXACT 18-TYPE POKÉPÉDIA MATRIX!) ===== */}
      <div className="mw-heading mw-heading2">
        <h2 id="sec-sensibilites">Sensibilités</h2>
        {renderEditLink('infobox', 'modifier types')}
      </div>

      {editing === 'infobox' && (
        <div className="inline-editor-box">
          <div className="form-label">Sélectionnez 1 ou 2 types :</div>
          <TypePicker
            selected={draft.types}
            onChange={(types) => setDraft({ ...draft, types })}
          />
          <div className="inline-editor-actions">
            <button type="button" className="btn btn-sm" onClick={cancelEdit}>Annuler</button>
            <button type="button" className="btn btn-success btn-sm" onClick={saveEdit}><Check size={13} /> Enregistrer</button>
          </div>
        </div>
      )}

      <table className={`tableaustandard centre sensibilite sensibilite-18types ${theme.className}`}>
        <tbody>
          <tr>
            <th>Sensibilités de {fakemon.name}</th>
          </tr>
          <tr>
            <th>Liste des sensibilités</th>
          </tr>
          <tr className="ligne-efficacités">
            {ALL_TYPES.map((atkType) => {
              const tTheme = getTypeTheme(atkType);
              const mult = fakemon.types.length > 0 ? getTypeMultiplier(atkType, fakemon.types) : 1;
              const { cls, text } = formatMultiplier(mult);
              return (
                <td key={atkType}>
                  <img src={tTheme.verticalIcon} alt={atkType} title={atkType} />
                  <div className={cls} title={`${atkType} → ${mult === 0 ? 'Immunité (×0)' : `×${mult}`}`}>
                    {text}
                  </div>
                </td>
              );
            })}
          </tr>
          <tr>
            <th style={{ fontSize: 12 }}>Légende</th>
          </tr>
          <tr>
            <td>
              <div className="sensibilite-legend-grid">
                <span className="sensibilite-legend-item">
                  <span className="sensibilite-swatch doublefaiblesse">× 4</span> Double faiblesse
                </span>
                <span className="sensibilite-legend-item">
                  <span className="sensibilite-swatch faiblesse">× 2</span> Faiblesse
                </span>
                <span className="sensibilite-legend-item">
                  <span className="sensibilite-swatch standard">× 1</span> Effet normal
                </span>
                <span className="sensibilite-legend-item">
                  <span className="sensibilite-swatch résistance">× ½</span> Résistance
                </span>
                <span className="sensibilite-legend-item">
                  <span className="sensibilite-swatch doublerésistance">× ¼</span> Double résistance
                </span>
                <span className="sensibilite-legend-item">
                  <span className="sensibilite-swatch immunité">× 0</span> Immunité
                </span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* ===== H2: STATISTIQUES (EXACT POKÉPÉDIA TABLE!) ===== */}
      <div className="mw-heading mw-heading2">
        <h2 id="sec-statistiques">Statistiques</h2>
        {renderEditLink('stats')}
      </div>

      {editing === 'stats' ? (
        <div className="inline-editor-box" style={{ maxWidth: 680 }}>
          {STAT_META.map(({ key, label }) => {
            const val = draft.stats[key];
            return (
              <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 140, fontWeight: 700, fontSize: 13 }}>{label}</span>
                <input
                  type="range"
                  min={0}
                  max={255}
                  value={val}
                  style={{ flex: 1 }}
                  onChange={(e) =>
                    setDraft({ ...draft, stats: { ...draft.stats, [key]: Number(e.target.value) } })
                  }
                />
                <input
                  type="number"
                  min={0}
                  max={255}
                  className="form-input"
                  style={{ width: 68, textAlign: 'right', fontWeight: 700 }}
                  value={val}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      stats: { ...draft.stats, [key]: Math.max(0, Math.min(255, Number(e.target.value) || 0)) },
                    })
                  }
                />
              </div>
            );
          })}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, borderTop: '1px solid #c8ccd1', paddingTop: 6 }}>
            <span>Somme des statistiques de base</span>
            <span>{getBst(draft.stats)}</span>
          </div>
          <div className="inline-editor-actions">
            <button type="button" className="btn btn-sm" onClick={cancelEdit}>Annuler</button>
            <button type="button" className="btn btn-success btn-sm" onClick={saveEdit}><Check size={13} /> Enregistrer</button>
          </div>
        </div>
      ) : (
        <div className="tableau-overflow">
          <table className={`tableaustandard pk-full-stats ${theme.className}`}>
            <tbody>
              <tr>
                <th colSpan={11}>Statistiques indicatives de {fakemon.name}</th>
              </tr>
              <tr>
                <th rowSpan={2}>Statistique</th>
                <th rowSpan={2} colSpan={2}>Statistique<br />de base</th>
                <th colSpan={4}>Niveau 50</th>
                <th colSpan={4}>Niveau 100</th>
              </tr>
              <tr>
                <th title="31 IV, 0 EV, malus nature">Min-</th>
                <th title="31 IV, 0 EV, nature neutre">Min</th>
                <th title="31 IV, 252 EV, nature neutre">Max</th>
                <th title="31 IV, 252 EV, bonus nature">Max+</th>
                <th title="31 IV, 0 EV, malus nature">Min-</th>
                <th title="31 IV, 0 EV, nature neutre">Min</th>
                <th title="31 IV, 252 EV, nature neutre">Max</th>
                <th title="31 IV, 252 EV, bonus nature">Max+</th>
              </tr>
              {STAT_META.map(({ key, label, isHp }) => {
                const base = fakemon.stats[key] || 0;
                const r50 = calcStatRange(base, isHp, 50);
                const r100 = calcStatRange(base, isHp, 100);
                const barWidth = Math.max(0, Math.min(200, base));
                return (
                  <tr key={key}>
                    <td className="stat-name">{label}</td>
                    <td className="stat-base">{base || '—'}</td>
                    <td className="stat-bar-cell">
                      {base > 0 && (
                        <div
                          className="pk-real-stat-bar"
                          style={{
                            width: `${barWidth}px`,
                            backgroundColor: STAT_COLORS[key],
                          }}
                        />
                      )}
                    </td>
                    <td className="stat-calc">{r50.minMinus}</td>
                    <td className="stat-calc">{r50.min}</td>
                    <td className="stat-calc">{r50.max}</td>
                    <td className="stat-calc">{r50.maxPlus}</td>
                    <td className="stat-calc">{r100.minMinus}</td>
                    <td className="stat-calc">{r100.min}</td>
                    <td className="stat-calc">{r100.max}</td>
                    <td className="stat-calc">{r100.maxPlus}</td>
                  </tr>
                );
              })}
              {/* EXACT Poképédia 2 summary rows */}
              <tr>
                <th colSpan={1} style={{ textAlign: 'left' }}>Somme des statistiques de base</th>
                <th colSpan={2}>{bst || '—'}</th>
                <th colSpan={8} style={{ fontWeight: 400, fontSize: 12 }}>
                  IV 31 • EV 0 (Min) / 252 (Max) • nature ±10 %
                </th>
              </tr>
              <tr>
                <th colSpan={1} style={{ textAlign: 'left' }}>Moyenne des statistiques de base</th>
                <th colSpan={2}>{avgStat || '—'}</th>
                <th colSpan={8} style={{ fontWeight: 400, fontSize: 12 }}>
                  Calculée sur les 6 statistiques de base
                </th>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* ===== H2: IMAGERIE ===== */}
      <div className="mw-heading mw-heading2">
        <h2 id="sec-imagerie">Imagerie</h2>
      </div>
      <table className={`tableaustandard centre ${theme.className}`} style={{ maxWidth: '100%', margin: '0.6em auto 1em' }}>
        <tbody>
          <tr>
            <th>Illustrations de {fakemon.name}</th>
          </tr>
          <tr>
            <td>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center', alignItems: 'center', padding: '8px 6px' }}>
                {fakemon.image && (
                  <div style={{ textAlign: 'center' }}>
                    <FakemonImg src={fakemon.image} alt={fakemon.name} style={{ width: 120, height: 120, objectFit: 'contain' }} />
                    <div style={{ fontSize: 12, color: '#202122', marginTop: 4 }}>Artwork principal</div>
                  </div>
                )}
                {(fakemon.altImages || []).map((src, idx) => (
                  <div key={idx} style={{ textAlign: 'center', position: 'relative' }}>
                    <FakemonImg src={src} alt={`${fakemon.name} ${idx + 1}`} style={{ width: 120, height: 120, objectFit: 'contain' }} />
                    <div style={{ fontSize: 12, color: '#202122', marginTop: 4 }}>Variante {idx + 1}</div>
                    {CAN_EDIT && (
                      <button
                        type="button"
                        onClick={() => onUpdate({ ...fakemon, altImages: fakemon.altImages.filter((_, i) => i !== idx) })}
                        style={{ position: 'absolute', top: 0, right: 0, border: '1px solid #c8ccd1', background: '#fff', cursor: 'pointer', padding: 2, color: '#b32424' }}
                        title="Retirer cette image"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                ))}
                {CAN_EDIT && (
                  <label className="dropzone" style={{ minWidth: 160 }}>
                    <ImagePlus size={18} style={{ display: 'block', margin: '0 auto 4px' }} />
                    <span>Ajouter une image</span>
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleAltImageUpload(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                )}
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* ===== H2: ANECDOTES ===== */}
      <div className="mw-heading mw-heading2">
        <h2 id="sec-anecdotes">Anecdotes</h2>
        {renderEditLink('notes')}
      </div>
      {editing === 'notes' ? (
        <div className="inline-editor-box">
          <textarea
            className="form-textarea"
            value={draft.notes}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
            placeholder="Notes de développement, anecdotes, inspirations…"
          />
          <div className="inline-editor-actions">
            <button type="button" className="btn btn-sm" onClick={cancelEdit}>Annuler</button>
            <button type="button" className="btn btn-success btn-sm" onClick={saveEdit}><Check size={13} /> Enregistrer</button>
          </div>
        </div>
      ) : fakemon.notes ? (
        <ul>
          {fakemon.notes.split('\n').filter(Boolean).map((line, i) => (
            <li key={i}><RichText text={line} /></li>
          ))}
        </ul>
      ) : (
        <p style={{ color: '#72777d', fontStyle: 'italic' }}>
          {CAN_EDIT
            ? 'Aucune anecdote pour le moment. Cliquez sur [modifier] pour ajouter des notes de création.'
            : 'Aucune anecdote pour le moment.'}
        </p>
      )}

      {/* Bottom Exact Poképédia Ruban Navigation */}
      <div style={{ marginTop: 22 }}>
        {renderRubanNav()}
      </div>
    </div>
  );
};
