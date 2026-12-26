import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Home,
  Menu,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Shuffle,
  Upload,
} from 'lucide-react';
import type { Fakemon, SaveStatus } from './types/fakemon';
import {
  downloadJson,
  loadFakemons,
  resetToSeed,
  saveFakemons,
  uploadImageFile,
} from './utils/storage';
import { CAN_EDIT, assetUrl } from './utils/assets';
import { SearchBar } from './components/SearchBar';
import { PokedexList } from './components/PokedexList';
import { PokemonPage } from './components/PokemonPage';
import { FullEditor } from './components/FullEditor';

type ViewMode = 'list' | 'article' | 'edit';
type FontPref = 'small' | 'standard' | 'large';
type WidthPref = 'standard' | 'wide';

export function App() {
  const [fakemons, setFakemons] = useState<Fakemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewMode>('list');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [editorTab, setEditorTab] = useState<string>('general');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('ALL');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [leftVisible, setLeftVisible] = useState(true);
  const [aboutExpanded, setAboutExpanded] = useState(true);
  const [fontPref, setFontPref] = useState<FontPref>('small');
  const [widthPref, setWidthPref] = useState<WidthPref>('wide');
  const [toast, setToast] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  }, []);

  useEffect(() => {
    (async () => {
      const { data, source } = await loadFakemons();
      setFakemons(data);
      setSaveStatus(source === 'api' ? 'saved' : 'local');
      setLoading(false);

      const hash = window.location.hash;
      const m = hash.match(/^#\/pokemon\/([^/]+)$/);
      if (m && data.some((f) => f.id === m[1])) {
        setActiveId(m[1]);
        setView('article');
      }
    })();
  }, []);

  useEffect(() => {
    if (loading) return;
    if (view === 'list') {
      if (window.location.hash !== '#/') window.history.replaceState(null, '', '#/');
    } else if (activeId) {
      const target = `#/pokemon/${activeId}`;
      if (window.location.hash !== target) window.history.replaceState(null, '', target);
    }
  }, [loading, view, activeId]);

  const persist = useCallback(async (next: Fakemon[], toastMsg?: string) => {
    setFakemons(next);
    setSaveStatus('saving');
    const mode = await saveFakemons(next);
    setSaveStatus(mode === 'api' ? 'saved' : mode === 'local' ? 'local' : 'error');
    if (toastMsg) showToast(toastMsg);
  }, [showToast]);

  const activeFakemon = useMemo(
    () => fakemons.find((f) => f.id === activeId) || null,
    [fakemons, activeId]
  );

  const handleOpenPokemon = (id: string) => {
    setActiveId(id);
    setView('article');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEditor = (tab = 'general') => {
    if (!CAN_EDIT || !activeFakemon) return;
    setEditorTab(tab);
    setView('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdate = (updated: Fakemon) => {
    if (!CAN_EDIT) return;
    const previous = fakemons.find((f) => f.id === updated.id);
    const evosChanged =
      previous && JSON.stringify(previous.evolutions) !== JSON.stringify(updated.evolutions);

    if (!evosChanged) {
      const next = fakemons.map((f) => (f.id === updated.id ? updated : f));
      void persist(next, `Modifications enregistrées pour ${updated.name}`);
      return;
    }

    const norm = (s: string) => s.trim().toLowerCase();
    const newMemberNames = new Set(
      updated.evolutions
        .map((e) => norm(e.species))
        .filter((s) => s.length > 0 && s !== '?')
    );
    const oldMemberNames = new Set(
      (previous?.evolutions || [])
        .map((e) => norm(e.species))
        .filter((s) => s.length > 0 && s !== '?')
    );

    const syncedEvos = updated.evolutions.map((e) => ({ ...e }));
    let syncedCount = 1;

    const next = fakemons.map((f) => {
      if (f.id === updated.id) return updated;
      const fn = norm(f.name);
      if (newMemberNames.has(fn)) {
        syncedCount += 1;
        return {
          ...f,
          evolutions: syncedEvos.map((e) => ({ ...e })),
        };
      }
      if (oldMemberNames.has(fn)) {
        // Removed from the family: reset to solo stage
        return {
          ...f,
          evolutions: [{ species: f.name, condition: '' }],
        };
      }
      return f;
    });

    const msg =
      syncedCount > 1
        ? `Famille d'évolution synchronisée (${syncedCount} Fakémons)`
        : `Modifications enregistrées pour ${updated.name}`;
    void persist(next, msg);
  };

  const handleCreateNew = () => {
    if (!CAN_EDIT) return;
    const maxDex = fakemons.reduce((m, f) => Math.max(m, f.dexNumber || 0), 0);
    const nextNum = maxDex + 1;
    const newId = `c${Date.now()}`;
    const newFk: Fakemon = {
      id: newId,
      slideNumber: fakemons.length + 1,
      dexNumber: nextNum,
      dexDisplay: String(nextNum).padStart(3, '0'),
      name: 'Nouveau Fakémon',
      englishName: '',
      japaneseName: '',
      category: 'Pokémon Fakemon',
      types: ['Normal'],
      abilities: [],
      gender: { male: 50, female: 50, genderless: false, raw: '50 % mâle ; 50 % femelle' },
      stats: { hp: 50, atk: 50, def: 50, spa: 50, spd: 50, spe: 50 },
      height: '',
      weight: '',
      heldItem: '',
      eggGroups: [],
      color: '',
      physionomy: '',
      etymology: '',
      description: '',
      evolutions: [{ species: 'Nouveau Fakémon', condition: '' }],
      evolutionNote: '',
      image: null,
      altImages: [],
      moves: [],
      locations: '',
      notes: '',
      sourceFormat: 'custom',
    };
    const next = [...fakemons, newFk];
    void persist(next, 'Nouveau Fakémon créé !');
    setActiveId(newId);
    setEditorTab('general');
    setView('edit');
  };

  const handleDuplicate = (source: Fakemon) => {
    if (!CAN_EDIT) return;
    const newId = `c${Date.now()}`;
    const copy: Fakemon = {
      ...(JSON.parse(JSON.stringify(source)) as Fakemon),
      id: newId,
      name: `${source.name} (copie)`,
      sourceFormat: 'custom',
    };
    const idx = fakemons.findIndex((f) => f.id === source.id);
    const next = [...fakemons];
    next.splice(idx >= 0 ? idx + 1 : next.length, 0, copy);
    void persist(next, `Dupliqué : ${copy.name}`);
    setActiveId(newId);
    setView('edit');
  };

  const handleDelete = (id: string) => {
    if (!CAN_EDIT) return;
    const next = fakemons.filter((f) => f.id !== id);
    void persist(next, 'Fakémon supprimé');
    setActiveId(null);
    setView('list');
  };

  const handleRandom = () => {
    if (fakemons.length === 0) return;
    const rnd = fakemons[Math.floor(Math.random() * fakemons.length)];
    handleOpenPokemon(rnd.id);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error('Format invalide');
        void persist(parsed as Fakemon[], `${parsed.length} Fakémons importés !`);
        setView('list');
      } catch {
        showToast('Erreur : fichier JSON invalide');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleReset = async () => {
    if (!window.confirm("Réinitialiser toutes les données aux valeurs initiales ? Vos modifications locales seront perdues.")) {
      return;
    }
    const restored = await resetToSeed();
    setFakemons(restored);
    setSaveStatus('saved');
    setView('list');
    showToast('Données réinitialisées');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', color: '#202122', fontSize: 15 }}>
        Chargement de Faképédia…
      </div>
    );
  }

  return (
    <div
      className={`mw-page-container pref-font-${fontPref} ${widthPref === 'standard' ? 'pref-width-standard' : ''}`}
    >
      {/* ===== EXACT VECTOR 2022 HEADER (white, NO bottom border, 66px) ===== */}
      <header className="vector-header">
        <div className="vector-header-start">
          <button
            type="button"
            className="vector-main-menu-btn"
            onClick={() => setLeftVisible((v) => !v)}
            title="Afficher / masquer le sommaire"
            aria-label="Menu principal"
          >
            <Menu size={20} />
          </button>

          <button type="button" className="mw-logo" onClick={() => setView('list')}>
            <img
              src={assetUrl('/pokepedia/header_logo.png')}
              alt="Faképédia"
              className="mw-logo-icon"
            />
            <strong className="mw-logo-wordmark">Faképédia</strong>
          </button>
        </div>

        <div className="vector-search-box">
          <SearchBar fakemons={fakemons} onSelect={handleOpenPokemon} />
        </div>

        {CAN_EDIT && (
          <div className="vector-header-end">
            <span className={`v22-save-status ${saveStatus}`}>
              {saveStatus === 'saving' && <><Save size={12} /> Sauvegarde…</>}
              {saveStatus === 'saved' && <><CheckCircle2 size={12} /> Enregistré</>}
              {saveStatus === 'local' && <><Save size={12} /> Local</>}
              {saveStatus === 'error' && <>Erreur</>}
            </span>
            <button type="button" className="vector-user-link" onClick={handleCreateNew}>
              Nouveau Fakémon
            </button>
          </div>
        )}
      </header>

      {/* ===== EXACT VECTOR 2022 3-COLUMN GRID ===== */}
      <div className={`mw-body-grid ${leftVisible ? '' : 'hide-left'}`}>
        {/* Left Sticky Column: Sommaire + Navigation + Outils */}
        {leftVisible && (
          <aside className="vector-column-start" id="vector-toc">
            {view === 'article' && activeFakemon && (
              <nav aria-label="Sommaire" style={{ marginBottom: 18 }}>
                <div className="vector-pinnable-header">
                  <h2 className="vector-pinnable-header-label">Sommaire</h2>
                  <button
                    type="button"
                    className="vector-pinnable-toggle"
                    onClick={() => setLeftVisible(false)}
                  >
                    masquer
                  </button>
                </div>
                <ul className="vector-toc-list">
                  <li>
                    <a className="vector-toc-link active" href="#">Début</a>
                  </li>
                  <li>
                    <div className="vector-toc-row">
                      <button
                        type="button"
                        className="vector-toc-expand-btn"
                        onClick={() => setAboutExpanded((e) => !e)}
                        aria-label="Afficher ou masquer les sous-sections"
                      >
                        {aboutExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                      </button>
                      <a className="vector-toc-link" href="#sec-apropos">À propos du Pokémon</a>
                    </div>
                    {aboutExpanded && (
                      <ul className="vector-toc-sublist">
                        <li><a className="vector-toc-link" href="#sec-physionomie">Physionomie et attitudes</a></li>
                        <li><a className="vector-toc-link" href="#sec-evolution">Évolution</a></li>
                        <li><a className="vector-toc-link" href="#sec-talents">Talents</a></li>
                        <li><a className="vector-toc-link" href="#sec-etymologies">Étymologie</a></li>
                        <li><a className="vector-toc-link" href="#sec-descriptions">Description du Pokédex</a></li>
                      </ul>
                    )}
                  </li>
                  <li><a className="vector-toc-link" href="#sec-localisations">Localisations</a></li>
                  <li><a className="vector-toc-link" href="#sec-capacites">Capacités apprises</a></li>
                  <li><a className="vector-toc-link" href="#sec-sensibilites">Sensibilités</a></li>
                  <li><a className="vector-toc-link" href="#sec-statistiques">Statistiques</a></li>
                  <li><a className="vector-toc-link" href="#sec-imagerie">Imagerie</a></li>
                  <li><a className="vector-toc-link" href="#sec-anecdotes">Anecdotes</a></li>
                </ul>
              </nav>
            )}

            <div className={view === 'article' ? 'vector-side-group' : ''}>
              <div className="vector-side-group-title">Navigation</div>
              <ul className="vector-toc-list">
                <li>
                  <button
                    type="button"
                    className={`vector-toc-link ${view === 'list' ? 'active' : ''}`}
                    onClick={() => setView('list')}
                  >
                    <Home size={13} /> Liste des Fakémons
                  </button>
                </li>
                <li>
                  <button type="button" className="vector-toc-link" onClick={handleRandom}>
                    <Shuffle size={13} /> Page au hasard
                  </button>
                </li>
                {CAN_EDIT && (
                  <li>
                    <button type="button" className="vector-toc-link" onClick={handleCreateNew}>
                      <Plus size={13} /> Nouveau Fakémon
                    </button>
                  </li>
                )}
              </ul>
            </div>

            {CAN_EDIT && (
              <div className="vector-side-group">
                <div className="vector-side-group-title">Outils</div>
                <ul className="vector-toc-list">
                  <li>
                    <button
                      type="button"
                      className="vector-toc-link"
                      onClick={() => downloadJson(fakemons, 'fakemons-export.json')}
                    >
                      <Download size={13} /> Exporter JSON
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="vector-toc-link"
                      onClick={() => importRef.current?.click()}
                    >
                      <Upload size={13} /> Importer JSON
                    </button>
                    <input ref={importRef} type="file" accept="application/json" hidden onChange={handleImportJson} />
                  </li>
                  <li>
                    <button type="button" className="vector-toc-link danger" onClick={handleReset}>
                      <RotateCcw size={13} /> Réinitialiser
                    </button>
                  </li>
                </ul>
              </div>
            )}

            <div className="vector-side-group" style={{ fontSize: 12, color: '#54595d' }}>
              <div>Total : <strong style={{ color: '#202122' }}>{fakemons.length}</strong></div>
            </div>
          </aside>
        )}

        {/* Central Content Column */}
        <main className="mw-content-container" id="content">
          {view !== 'list' && activeFakemon && (
            <>
              <div className="mw-page-title-main-row">
                <h1 id="firstHeading" className="mw-first-heading">
                  <span>{view === 'edit' ? `Modification : ${activeFakemon.name}` : activeFakemon.name}</span>
                </h1>
                <span className="mw-title-lang">№ {activeFakemon.dexDisplay.padStart(4, '0')}</span>
              </div>

              <div className="vector-page-toolbar">
                <div className="vector-tabs-group">
                  <button
                    type="button"
                    className={`vector-tab ${view === 'article' ? 'selected' : ''}`}
                    onClick={() => setView('article')}
                  >
                    Page
                  </button>
                  <button
                    type="button"
                    className="vector-tab"
                    onClick={() => setView('list')}
                  >
                    Pokédex
                  </button>
                </div>
                <div className="vector-tabs-group">
                  <button
                    type="button"
                    className={`vector-tab ${view === 'article' ? 'selected' : ''}`}
                    onClick={() => setView('article')}
                  >
                    Lire
                  </button>
                  {CAN_EDIT && (
                    <button
                      type="button"
                      className={`vector-tab ${view === 'edit' ? 'selected' : ''}`}
                      onClick={() => handleOpenEditor(editorTab)}
                    >
                      <Pencil size={12} /> Modifier
                    </button>
                  )}
                </div>
              </div>
            </>
          )}

          {view === 'list' && (
            <PokedexList
              fakemons={fakemons}
              selectedType={selectedTypeFilter}
              onTypeChange={setSelectedTypeFilter}
              onSelect={handleOpenPokemon}
              onCreateNew={handleCreateNew}
            />
          )}

          {view === 'article' && activeFakemon && (
            <PokemonPage
              fakemon={activeFakemon}
              allFakemons={fakemons}
              onNavigate={handleOpenPokemon}
              onUpdate={handleUpdate}
              onOpenFullEditor={handleOpenEditor}
              onUploadImage={uploadImageFile}
              onSelectTypeFilter={(type) => {
                setSelectedTypeFilter(type);
                setView('list');
              }}
            />
          )}

          {CAN_EDIT && view === 'edit' && activeFakemon && (
            <FullEditor
              fakemon={activeFakemon}
              allFakemons={fakemons}
              initialTab={editorTab}
              onSave={(updated) => {
                handleUpdate(updated);
                setView('article');
              }}
              onCancel={() => setView('article')}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
              onUploadImage={uploadImageFile}
            />
          )}
        </main>

        {/* Right Sticky Column: Exact Vector 2022 Apparence panel */}
        <aside className="vector-column-end">
          <div className="vector-pinnable-header">
            <h2 className="vector-pinnable-header-label">Apparence</h2>
          </div>

          <div className="vector-appearance-group">
            <div className="vector-appearance-group-title">Taille du texte</div>
            <label className="vector-radio">
              <input
                type="radio"
                name="fontPref"
                checked={fontPref === 'small'}
                onChange={() => setFontPref('small')}
              />
              <span>Petite</span>
            </label>
            <label className="vector-radio">
              <input
                type="radio"
                name="fontPref"
                checked={fontPref === 'standard'}
                onChange={() => setFontPref('standard')}
              />
              <span>Standard</span>
            </label>
            <label className="vector-radio">
              <input
                type="radio"
                name="fontPref"
                checked={fontPref === 'large'}
                onChange={() => setFontPref('large')}
              />
              <span>Grande</span>
            </label>
          </div>

          <div className="vector-appearance-group">
            <div className="vector-appearance-group-title">Largeur</div>
            <label className="vector-radio">
              <input
                type="radio"
                name="widthPref"
                checked={widthPref === 'standard'}
                onChange={() => setWidthPref('standard')}
              />
              <span>Standard</span>
            </label>
            <label className="vector-radio">
              <input
                type="radio"
                name="widthPref"
                checked={widthPref === 'wide'}
                onChange={() => setWidthPref('wide')}
              />
              <span>Large</span>
            </label>
          </div>

          {CAN_EDIT && view === 'article' && activeFakemon && (
            <div className="vector-appearance-group" style={{ borderBottom: 'none' }}>
              <div className="vector-appearance-group-title">Édition rapide</div>
              <button
                type="button"
                className="btn btn-sm"
                style={{ width: '100%', marginBottom: 6 }}
                onClick={() => handleOpenEditor('general')}
              >
                <Pencil size={12} /> Modifier cette page
              </button>
              <button
                type="button"
                className="btn btn-sm"
                style={{ width: '100%' }}
                onClick={handleCreateNew}
              >
                <Plus size={12} /> Nouveau Fakémon
              </button>
            </div>
          )}
        </aside>
      </div>

      {toast && (
        <div className="wiki-toast">
          <CheckCircle2 size={15} color="#4ade80" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
