import type { ReactNode } from "react";

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

function renderTextBlock(block: string, blockKey: number): ReactNode {
  const lines = block.split("\n");
  const isBulletList = lines.every((l) => /^\s*[-*]\s+/.test(l));
  const isOrderedList = lines.every((l) => /^\s*\d+\.\s+/.test(l));

  if (isBulletList) {
    return (
      <ul key={blockKey} className="list-disc space-y-1 pl-5">
        {lines.map((line, i) => (
          <li key={i}>{renderInlineMarkdown(line.replace(/^\s*[-*]\s+/, ""))}</li>
        ))}
      </ul>
    );
  }

  if (isOrderedList) {
    return (
      <ol key={blockKey} className="list-decimal space-y-1 pl-5">
        {lines.map((line, i) => (
          <li key={i}>{renderInlineMarkdown(line.replace(/^\s*\d+\.\s+/, ""))}</li>
        ))}
      </ol>
    );
  }

  return (
    <div key={blockKey} className="space-y-1">
      {lines.map((line, i) => {
        const headingMatch = /^(#{1,3})\s+(.+)$/.exec(line);
        if (headingMatch) {
          return (
            <p key={i} className="font-semibold text-slate-900">
              {renderInlineMarkdown(headingMatch[2])}
            </p>
          );
        }
        return (
          <p key={i} className="leading-relaxed">
            {renderInlineMarkdown(line)}
          </p>
        );
      })}
    </div>
  );
}

export function MarkdownMessage({ content }: { content: string }) {
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-sm text-slate-800">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith("```") && segment.endsWith("```")) {
          const inner = segment.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
          return (
            <pre
              key={segIdx}
              className="overflow-x-auto rounded-xl bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-100"
            >
              <code>{inner}</code>
            </pre>
          );
        }

        const blocks = segment
          .split(/\n{2,}/)
          .map((b) => b.trim())
          .filter(Boolean);

        return blocks.map((block, bIdx) =>
          renderTextBlock(block, segIdx * 1000 + bIdx)
        );
      })}
    </div>
  );
}
