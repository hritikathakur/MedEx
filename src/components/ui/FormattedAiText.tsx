import React from 'react';

interface FormattedAiTextProps {
  text: string;
  className?: string;
  highlightFlags?: boolean;
}

function renderInline(line: string, highlightFlags?: boolean): React.ReactNode {
  // Split on **bold** segments
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      const inner = part.slice(2, -2);
      if (highlightFlags) {
        if (/\b(high|elevated|above)\b/i.test(inner)) {
          return (
            <strong
              key={idx}
              className="rounded bg-amber-100 px-1 py-0.5 font-semibold text-amber-900"
            >
              {inner}
            </strong>
          );
        }
        if (/\b(low|decreased|below)\b/i.test(inner)) {
          return (
            <strong
              key={idx}
              className="rounded bg-sky-100 px-1 py-0.5 font-semibold text-sky-900"
            >
              {inner}
            </strong>
          );
        }
      }
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {inner}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Safe, zero-dependency markdown-like renderer for Gemini educational outputs.
 * Supports headings (###, ##, #), bullet/numbered lists, bold text, and paragraphs.
 */
export const FormattedAiText: React.FC<FormattedAiTextProps> = ({
  text,
  className = '',
  highlightFlags = false,
}) => {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; content: string }[] = [];

  const flushList = (keyBase: string) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const Tag = isOrdered ? 'ol' : 'ul';
    blocks.push(
      <Tag
        key={`list-${keyBase}`}
        className={`my-2 space-y-1.5 pl-5 ${
          isOrdered ? 'list-decimal' : 'list-disc'
        } text-slate-700`}
      >
        {listItems.map((item, i) => (
          <li key={i} className="leading-relaxed">
            {renderInline(item.content, highlightFlags)}
          </li>
        ))}
      </Tag>
    );
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`${index}`);
      return;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flushList(`${index}`);
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      blocks.push(
        <h4
          key={`h-${index}`}
          className={`mt-3.5 mb-1.5 font-semibold text-slate-900 first:mt-0 ${
            level === 1 ? 'text-[15.5px]' : level === 2 ? 'text-[14.5px]' : 'text-[13.5px]'
          }`}
        >
          {renderInline(content, highlightFlags)}
        </h4>
      );
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) flushList(`${index}`);
      listItems.push({ ordered: false, content: bulletMatch[1] });
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.+)$/);
    if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) flushList(`${index}`);
      listItems.push({ ordered: true, content: orderedMatch[1] });
      return;
    }

    flushList(`${index}`);
    blocks.push(
      <p key={`p-${index}`} className="my-1.5 leading-relaxed text-slate-700">
        {renderInline(line, highlightFlags)}
      </p>
    );
  });

  flushList('end');

  return <div className={`text-[13.5px] ${className}`}>{blocks}</div>;
};
