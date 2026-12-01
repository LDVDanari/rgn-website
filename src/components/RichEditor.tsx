'use client';
// Markdown editor with a formatting toolbar, image insert, @mention hint and
// a live preview tab. Submits as a normal textarea named `name`.
import { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type Tool = { label: string; title: string; run: (sel: string) => [string, number?] };

const tools: Tool[] = [
  { label: 'B', title: 'Bold', run: (s) => [`**${s || 'bold text'}**`] },
  { label: 'I', title: 'Italic', run: (s) => [`*${s || 'italic text'}*`] },
  { label: 'H', title: 'Heading', run: (s) => [`\n## ${s || 'Heading'}\n`] },
  { label: '“', title: 'Quote', run: (s) => [`\n> ${s || 'quote'}\n`] },
  { label: '•', title: 'List', run: (s) => [`\n- ${s || 'item'}\n- \n`] },
  { label: '1.', title: 'Numbered list', run: (s) => [`\n1. ${s || 'step'}\n2. \n`] },
  { label: '</>', title: 'Code', run: (s) => [s.includes('\n') ? `\n\`\`\`\n${s}\n\`\`\`\n` : `\`${s || 'code'}\``] },
  { label: '—', title: 'Divider', run: () => ['\n\n---\n\n'] },
];

export default function RichEditor({ name, label, defaultValue = '', rows = 8, required = true, placeholder }: { name: string; label: string; defaultValue?: string; rows?: number; required?: boolean; placeholder?: string }) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const ta = useRef<HTMLTextAreaElement>(null);

  const insert = (text: string) => {
    const el = ta.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    const next = value.slice(0, a) + text + value.slice(b);
    setValue(next);
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = a + text.length;
    });
  };

  const apply = (t: Tool) => {
    const el = ta.current;
    const sel = el ? value.slice(el.selectionStart, el.selectionEnd) : '';
    insert(t.run(sel)[0]);
  };

  const addLink = () => {
    const url = window.prompt('Link address (https://…)');
    if (url && /^https?:\/\//.test(url)) {
      const el = ta.current;
      const sel = el ? value.slice(el.selectionStart, el.selectionEnd) : '';
      insert(`[${sel || 'link text'}](${url})`);
    }
  };
  const addImage = () => {
    const url = window.prompt('Image address (https://…, e.g. a Discord or Imgur image link)');
    if (url && /^https?:\/\//.test(url)) insert(`\n![screenshot](${url})\n`);
  };

  return (
    <div>
      <div className="mb-1 flex items-end justify-between gap-2">
        <label className="label mb-0" htmlFor={name}>
          {label}
        </label>
        <div className="flex text-sm" role="tablist">
          {(['write', 'preview'] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`px-3 py-1 font-display font-bold capitalize ${tab === t ? 'text-white' : 'text-muted hover:text-white'}`} style={tab === t ? { boxShadow: 'inset 0 -2px 0 #e3b23c' } : undefined}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="border border-line bg-bg focus-within:border-stencil">
        {tab === 'write' && (
          <div className="flex flex-wrap gap-0.5 border-b border-line bg-panel px-1.5 py-1">
            {tools.map((t) => (
              <button key={t.title} type="button" title={t.title} aria-label={t.title} onClick={() => apply(t)} className="h-8 min-w-8 px-1.5 font-display text-sm font-bold text-slate-300 hover:bg-panel2 hover:text-white">
                {t.label}
              </button>
            ))}
            <button type="button" title="Link" onClick={addLink} className="h-8 px-2 font-display text-sm font-bold text-slate-300 hover:bg-panel2 hover:text-white">
              Link
            </button>
            <button type="button" title="Image" onClick={addImage} className="h-8 px-2 font-display text-sm font-bold text-slate-300 hover:bg-panel2 hover:text-white">
              Image
            </button>
          </div>
        )}
        <textarea
          ref={ta}
          id={name}
          name={name}
          rows={rows}
          required={required}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className={`w-full resize-y bg-transparent px-3 py-2 font-body text-[15px] text-slate-100 placeholder:text-slate-500 focus:outline-none ${tab === 'preview' ? 'hidden' : ''}`}
        />
        {tab === 'preview' && (
          <div className="prose-rgn min-h-[120px] px-4 py-3">
            {value.trim() ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown> : <p className="text-muted">Nothing to preview yet.</p>}
          </div>
        )}
      </div>
      <p className="mt-1 text-xs text-muted">Type @Name to mention a trooper. Paste image links with the Image button.</p>
    </div>
  );
}
