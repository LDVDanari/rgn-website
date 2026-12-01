import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// react-markdown does not render raw HTML, so user posts can't inject scripts.
// @Name → link to that trooper's card (outside code blocks)
function linkMentions(md: string) {
  return md
    .split(/(```[\s\S]*?```|`[^`]*`)/g)
    .map((part, i) => (i % 2 ? part : part.replace(/(^|[\s(])@([\w.\-]{2,32})/g, (_, pre, name) => `${pre}[@${name}](/u/${encodeURIComponent(name)})`)))
    .join('');
}

export default function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-rgn break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) =>
            href?.startsWith('/u/') ? (
              <a href={href} className="mention">
                {children}
              </a>
            ) : (
              <a href={href} target="_blank" rel="noopener noreferrer nofollow">
                {children}
              </a>
            ),
          img: ({ src, alt }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={alt ?? ''} loading="lazy" className="max-h-[520px] cursor-zoom-in" />
          ),
        }}
      >
        {linkMentions(children)}
      </ReactMarkdown>
    </div>
  );
}
