import React from 'react';

interface RichTextProps {
  text: string;
}

const TOKEN_RE = /(\*\*(.+?)\*\*|__(.+?)__|~~(.+?)~~|`([^`]+)`|\*([^*]+)\*|_([^_]+)_)/;

function parseInline(input: string, keyPrefix = ''): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let remaining = input;
  let idx = 0;

  while (remaining.length > 0) {
    const match = TOKEN_RE.exec(remaining);
    if (!match) {
      nodes.push(remaining);
      break;
    }

    if (match.index > 0) {
      nodes.push(remaining.slice(0, match.index));
    }

    const k = `${keyPrefix}-${idx++}`;
    if (match[2] !== undefined) {
      nodes.push(<strong key={k}>{parseInline(match[2], k)}</strong>);
    } else if (match[3] !== undefined) {
      nodes.push(<u key={k}>{parseInline(match[3], k)}</u>);
    } else if (match[4] !== undefined) {
      nodes.push(<s key={k}>{parseInline(match[4], k)}</s>);
    } else if (match[5] !== undefined) {
      nodes.push(<code key={k}>{match[5]}</code>);
    } else if (match[6] !== undefined) {
      nodes.push(<em key={k}>{parseInline(match[6], k)}</em>);
    } else if (match[7] !== undefined) {
      nodes.push(<em key={k}>{parseInline(match[7], k)}</em>);
    }

    remaining = remaining.slice(match.index + match[0].length);
  }

  return nodes;
}

/**
 * Renders basic Markdown safely in React without dangerouslySetInnerHTML:
 * **gras**, *italique*, _italique_, __souligné__, ~~barré~~, `code`, and newlines.
 */
export const RichText: React.FC<RichTextProps> = ({ text }) => {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, i) => (
        <React.Fragment key={i}>
          {i > 0 && <br />}
          {parseInline(line, `l${i}`)}
        </React.Fragment>
      ))}
    </>
  );
};
