import React, { useRef, useState } from 'react';
import { Bold, Eye, Heading2, Heading3, ImagePlus, Italic, Link2, List, Quote } from 'lucide-react';
import { ArticleRenderer } from '../ArticleRenderer';

interface RichTextEditorProps {
  value: string;
  onChange: (next: string) => void;
  onRequestInsertImage: (insertCallback: (url: string, alt?: string) => void) => void;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  onRequestInsertImage,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  const insertSnippet = (before: string, after = '', placeholder = '') => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}\n${before}${placeholder}${after}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    setTimeout(() => {
      el.focus();
      const cursorPos = start + before.length + selected.length + after.length;
      el.setSelectionRange(cursorPos, cursorPos);
    }, 0);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-white/15 bg-[#020305]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#05080D] px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => insertSnippet('\n## ', '\n', 'Section Heading')}
            title="Heading 2"
            aria-label="Insert Heading 2"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#DCE5EF] hover:bg-white/10 hover:text-white"
          >
            <Heading2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('\n### ', '\n', 'Subheading')}
            title="Heading 3"
            aria-label="Insert Heading 3"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#DCE5EF] hover:bg-white/10 hover:text-white"
          >
            <Heading3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('**', '**', 'bold text')}
            title="Bold"
            aria-label="Bold text"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#DCE5EF] hover:bg-white/10 hover:text-white"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('*', '*', 'italic text')}
            title="Italic"
            aria-label="Italic text"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#DCE5EF] hover:bg-white/10 hover:text-white"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('\n- ', '', 'List item')}
            title="Bullet List"
            aria-label="Insert bullet list item"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#DCE5EF] hover:bg-white/10 hover:text-white"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('\n> ', '\n', 'Editorial pull quote')}
            title="Quote"
            aria-label="Insert quote"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#DCE5EF] hover:bg-white/10 hover:text-white"
          >
            <Quote className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('[', '](https://example.com)', 'Link Label')}
            title="Link"
            aria-label="Insert link"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#DCE5EF] hover:bg-white/10 hover:text-white"
          >
            <Link2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              onRequestInsertImage((url, alt) => {
                insertSnippet(`\n![${alt || 'Article visual'}](${url})\n`);
              })
            }
            title="Insert Image"
            aria-label="Insert image from media library"
            className="inline-flex h-8 items-center gap-1.5 rounded px-2.5 text-xs font-medium text-[#BFEAFF] hover:bg-white/10"
          >
            <ImagePlus className="h-4 w-4 text-[#008CFF]" />
            <span>Insert Image</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPreviewMode((prev) => !prev)}
          className={`inline-flex h-8 items-center gap-1.5 rounded px-3 text-xs font-medium ${
            previewMode ? 'bg-[#008CFF] text-white' : 'bg-white/5 text-[#DCE5EF] hover:bg-white/10'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{previewMode ? 'Edit Markdown' : 'Preview'}</span>
        </button>
      </div>

      {previewMode ? (
        <div className="min-h-[260px] max-h-[420px] overflow-y-auto p-5">
          <ArticleRenderer content={value} />
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          rows={12}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Write your article using ## headings, - bullet lists, > quotes, or insert images from the media library..."
          className="w-full resize-y bg-transparent p-4 font-mono text-sm leading-relaxed text-white placeholder-[#DCE5EF]/35 focus:outline-none"
        />
      )}
    </div>
  );
};
