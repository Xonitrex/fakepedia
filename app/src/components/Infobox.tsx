import React, { useState } from 'react';
import { ImagePlus, Pencil } from 'lucide-react';
import type { Fakemon } from '../types/fakemon';
import { getTypeTheme } from '../data/types';
import { FakemonImg } from './FakemonImg';
import { CAN_EDIT } from '../utils/assets';

interface InfoboxProps {
  fakemon: Fakemon;
  onEditInfobox: () => void;
  onUploadImage: (file: File) => void;
  onSelectTypeFilter?: (type: string) => void;
}

export const Infobox: React.FC<InfoboxProps> = ({
  fakemon,
  onEditInfobox,
  onUploadImage,
  onSelectTypeFilter,
}) => {
  const theme1 = getTypeTheme(fakemon.types[0]);
  const theme2 = getTypeTheme(fakemon.types[1] || fakemon.types[0]);
  const allImages = [fakemon.image, ...(fakemon.altImages || [])].filter((x): x is string => Boolean(x));
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const currentImg = allImages[activeImgIdx] || allImages[0] || null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadImage(file);
    e.target.value = '';
  };

  return (
    <table className={`tableaustandard ficheinfo ${theme1.className}`}>
      <tbody>
        {/* Exact Poképédia header: № XXXX cell uses Type 2, Name cell uses Type 1 */}
        <tr>
          <th className={`entêtesection ${theme2.className}`} style={{ width: '32%' }}>
            <big>
              <span title="Numérotation nationale">№ {fakemon.dexDisplay.padStart(4, '0')}</span>
            </big>
          </th>
          <th className="entêtesection" colSpan={3}>
            {fakemon.name}
          </th>
        </tr>

        {/* Illustration */}
        <tr>
          <td className="illustration" colSpan={4}>
            {CAN_EDIT && (
              <label className="ficheinfo-upload-btn" title="Changer l'illustration">
                <ImagePlus size={11} />
                <span>Image</span>
                <input type="file" accept="image/*" hidden onChange={handleFileChange} />
              </label>
            )}

            {currentImg ? (
              <FakemonImg src={currentImg} alt={fakemon.name} className="ficheinfo-art-img" />
            ) : (
              <div style={{ padding: '44px 12px', color: '#72777d', fontSize: 12 }}>
                Aucune illustration
              </div>
            )}

            <small style={{ color: '#202122', display: 'block', marginTop: 2 }}>
              Artwork de {fakemon.name}.
            </small>

            {allImages.length > 1 && (
              <div className="ficheinfo-alt-thumbs">
                {allImages.map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`ficheinfo-alt-btn ${i === activeImgIdx ? 'active' : ''}`}
                    onClick={() => setActiveImgIdx(i)}
                    title={`Illustration ${i + 1}`}
                  >
                    <FakemonImg src={src} alt={`${fakemon.name} ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </td>
        </tr>

        {/* Core Info Rows — EXACT Poképédia horizontal EV type icons separated by " - " */}
        <tr>
          <th>{fakemon.types.length > 1 ? 'Types' : 'Type'}</th>
          <td colSpan={3}>
            {fakemon.types.length > 0 ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', flexWrap: 'nowrap', gap: 2, whiteSpace: 'nowrap' }}>
                {fakemon.types.map((t, idx) => {
                  const tp = getTypeTheme(t);
                  return (
                    <React.Fragment key={t}>
                      {idx > 0 && <span style={{ margin: '0 3px', color: '#202122' }}>-</span>}
                      <img
                        src={tp.horizontalIcon}
                        alt={t}
                        title={t}
                        width={80}
                        height={16}
                        className="pk-type-horiz-img"
                        style={{ cursor: onSelectTypeFilter ? 'pointer' : 'default' }}
                        onClick={onSelectTypeFilter ? () => onSelectTypeFilter(t) : undefined}
                      />
                    </React.Fragment>
                  );
                })}
              </span>
            ) : (
              <span style={{ color: '#72777d', fontStyle: 'italic' }}>Non défini</span>
            )}
          </td>
        </tr>

        <tr>
          <th>Taille</th>
          <td colSpan={3}>{fakemon.height || '—'}</td>
        </tr>

        <tr>
          <th>Poids</th>
          <td colSpan={3}>{fakemon.weight || '—'}</td>
        </tr>

        <tr>
          <th>Talents</th>
          <td colSpan={3}>
            {fakemon.abilities.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {fakemon.abilities.map((ab, idx) => (
                  <div key={idx}>
                    {idx + 1}. {ab.name}
                    {ab.isHidden && (
                      <>
                        {' '}
                        <small style={{ color: '#54595d' }}>(talent caché)</small>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <span style={{ color: '#72777d', fontStyle: 'italic' }}>Non défini</span>
            )}
          </td>
        </tr>

        <tr>
          <th>Groupes d'Œuf</th>
          <td colSpan={3}>
            {fakemon.eggGroups.length > 0 ? fakemon.eggGroups.join(', ') : '—'}
          </td>
        </tr>

        {fakemon.eggCycles && (
          <tr>
            <th>Éclosion</th>
            <td colSpan={3}>{fakemon.eggCycles} cycles</td>
          </tr>
        )}

        {fakemon.evYield && (
          <tr>
            <th>Points effort</th>
            <td colSpan={3}>{fakemon.evYield}</td>
          </tr>
        )}

        {fakemon.expYield && (
          <tr>
            <th>Expérience</th>
            <td colSpan={3}>{fakemon.expYield}</td>
          </tr>
        )}

        {fakemon.expMax && (
          <tr>
            <th>Exp. au niv. 100</th>
            <td colSpan={3}>{fakemon.expMax}</td>
          </tr>
        )}

        <tr>
          <th>Sexe</th>
          <td colSpan={3}>
            {fakemon.gender.genderless ? (
              <span>Asexué</span>
            ) : fakemon.gender.male !== null && fakemon.gender.female !== null ? (
              <div>
                <div className="pk-gender-bar">
                  <div className="pk-gender-male" style={{ width: `${fakemon.gender.male}%` }} />
                  <div className="pk-gender-female" style={{ width: `${fakemon.gender.female}%` }} />
                </div>
                <div className="pk-gender-labels">
                  <span>{fakemon.gender.male} % ♂</span>
                  <span>{fakemon.gender.female} % ♀</span>
                </div>
              </div>
            ) : fakemon.gender.raw ? (
              <span>{fakemon.gender.raw}</span>
            ) : (
              <span>—</span>
            )}
          </td>
        </tr>

        {fakemon.captureRate && (
          <tr>
            <th>Taux de capture</th>
            <td colSpan={3}>{fakemon.captureRate}</td>
          </tr>
        )}

        {fakemon.heldItem && (
          <tr>
            <th>Objet tenu</th>
            <td colSpan={3}>{fakemon.heldItem}</td>
          </tr>
        )}

        {/* Quick Edit Footer */}
        {CAN_EDIT && (
          <tr>
            <td colSpan={4} className="précision" style={{ padding: '6px 8px' }}>
              <button
                type="button"
                className="btn btn-sm"
                style={{ width: '100%' }}
                onClick={onEditInfobox}
              >
                <Pencil size={12} /> Modifier l'infobox
              </button>
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};
