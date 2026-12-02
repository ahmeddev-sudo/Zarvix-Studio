import React from 'react';
import type { InlineRun } from '../types/studio';
import { parseArticleBlocks, safeUrl } from '../utils/studioLogic';
import { SafeImage } from './SafeImage';

const renderRuns = (runs: InlineRun[]) =>
  runs.map((run, idx) => {
    if (run.type === 'bold') {
      return (
        <strong key={idx} className="font-semibold text-white">
          {run.text}
        </strong>
      );
    }
    if (run.type === 'italic') {
      return (
        <em key={idx} className="italic text-[#BFEAFF]">
          {run.text}
        </em>
      );
    }
    if (run.type === 'link') {
      return (
        <a
          key={idx}
          href={safeUrl(run.href)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#009DFF] underline decoration-[#008CFF]/50 underline-offset-4 transition-colors hover:text-[#BFEAFF]"
        >
          {run.text}
        </a>
      );
    }
    return <React.Fragment key={idx}>{run.text}</React.Fragment>;
  });

export const ArticleRenderer: React.FC<{ content: string }> = ({ content }) => {
  const blocks = parseArticleBlocks(content);

  return (
    <div className="space-y-6 text-base leading-relaxed text-[#DCE5EF]">
      {blocks.map((block, index) => {
        if (block.type === 'h2') {
          return (
            <h2
              key={index}
              className="pt-4 font-display text-2xl font-semibold tracking-tight text-white md:text-3xl"
            >
              {block.text}
            </h2>
          );
        }
        if (block.type === 'h3') {
          return (
            <h3
              key={index}
              className="pt-2 font-display text-xl font-semibold tracking-tight text-[#BFEAFF]"
            >
              {block.text}
            </h3>
          );
        }
        if (block.type === 'ul') {
          return (
            <ul key={index} className="space-y-2.5 pl-5 text-[#DCE5EF]">
              {block.items.map((itemRuns, itemIdx) => (
                <li key={itemIdx} className="list-disc marker:text-[#008CFF]">
                  {renderRuns(itemRuns)}
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === 'quote') {
          return (
            <blockquote
              key={index}
              className="rounded-xl border border-[#008CFF]/25 bg-[#071426]/45 px-6 py-5 font-display text-lg text-[#BFEAFF]"
            >
              “{block.text}”
            </blockquote>
          );
        }
        if (block.type === 'image') {
          return (
            <figure
              key={index}
              className="overflow-hidden rounded-xl border border-white/10 bg-[#05080D]"
            >
              <SafeImage
                src={block.url}
                alt={block.alt}
                className="max-h-[480px] w-full object-cover"
              />
              {block.alt && block.alt !== 'Article visual' && (
                <figcaption className="border-t border-white/10 px-4 py-2.5 text-xs text-[#DCE5EF]/75">
                  {block.alt}
                </figcaption>
              )}
            </figure>
          );
        }
        return (
          <p key={index} className="max-w-[70ch] text-[#DCE5EF]/90">
            {renderRuns(block.runs)}
          </p>
        );
      })}
    </div>
  );
};
