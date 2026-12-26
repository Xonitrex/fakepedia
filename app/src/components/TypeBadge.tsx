import React from 'react';
import { ALL_TYPES, getTypeTheme } from '../data/types';

interface TypeBadgeProps {
  type: string;
  size?: 'sm' | 'md' | 'lg';
  useImage?: boolean;
  onClick?: () => void;
}

export const TypeBadge: React.FC<TypeBadgeProps> = ({
  type,
  size = 'md',
  useImage = true,
  onClick,
}) => {
  const theme = getTypeTheme(type);

  if (useImage && ALL_TYPES.some((t) => t.toLowerCase() === type.toLowerCase())) {
    return (
      <img
        src={theme.horizontalIcon}
        alt={type}
        title={type}
        className={`pk-type-horiz-img ${size === 'md' ? '' : size === 'lg' ? 'md' : ''}`}
        style={{
          height: size === 'sm' ? 14 : size === 'lg' ? 20 : 16,
          cursor: onClick ? 'pointer' : 'default',
        }}
        onClick={onClick}
      />
    );
  }

  return (
    <span
      className="pk-type-badge"
      style={{
        backgroundColor: theme.color,
        color: theme.headerText,
        cursor: onClick ? 'pointer' : 'default',
      }}
      onClick={onClick}
      title={type}
    >
      {type}
    </span>
  );
};

interface TypePickerProps {
  selected: string[];
  onChange: (next: string[]) => void;
  max?: number;
}

export const TypePicker: React.FC<TypePickerProps> = ({ selected, onChange, max = 2 }) => {
  const toggle = (t: string) => {
    if (selected.includes(t)) {
      onChange(selected.filter((x) => x !== t));
    } else if (selected.length < max) {
      onChange([...selected, t]);
    } else {
      onChange([...selected.slice(0, max - 1), t]);
    }
  };

  return (
    <div className="type-picker-grid">
      {ALL_TYPES.map((t) => {
        const isSelected = selected.includes(t);
        const theme = getTypeTheme(t);
        return (
          <button
            key={t}
            type="button"
            className={`type-picker-btn ${isSelected ? 'selected' : ''}`}
            onClick={() => toggle(t)}
            title={isSelected ? `Retirer ${t}` : `Ajouter ${t}`}
          >
            <img
              src={theme.horizontalIcon}
              alt={t}
              className="pk-type-horiz-img picker"
              style={{ display: 'block' }}
            />
          </button>
        );
      })}
    </div>
  );
};
