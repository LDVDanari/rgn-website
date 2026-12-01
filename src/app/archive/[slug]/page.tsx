import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { getCurrentUser, hasRole } from '@/lib/session';
import { archiveSections } from '@/config/site';
import { slugify } from '@/lib/utils';
import Markdown from '@/components/Markdown';
import Datapad from '@/components/Datapad';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await db.archivePage.findUnique({ where: { slug: params.slug } });
  return p ? { title: p.title, description: p.summary ?? undefined } : {};
}

export default async function ArchivePageView({ params }: { params: { slug: string } }) {
  requireModule('archive');
  const [p, user] = await Promise.all([db.archivePage.findUnique({ where: { slug: params.slug }, include: { author: { select: { name: true } } } }), getCurrentUser()]);
  if (!p) notFound();
  const section = archiveSections.find((s) => s.key === p.section);
  const toc = [...p.body.matchAll(/^##\s+(.+)$/gm)].map((m) => ({ text: m[1].trim(), id: slugify(m[1]) }));
  const siblings = await db.archivePage.findMany({ where: { section: p.section }, orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }], select: { title: true, slug: true } });

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
        <Link href={`/archive#${p.section}`} className="font-display font-bold text-stencil hover:underline">
          {section?.label ?? 'Archive'}
        </Link>
        {toc.length > 0 && (
          <nav aria-label="On this page">
            <p className="label">On this page</p>
            <ul className="space-y-1 border-l border-line">
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="block border-l-2 border-transparent py-1 pl-3 text-sm text-slate-400 hover:border-term hover:text-white">
                    {t.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {siblings.length > 1 && (
          <nav aria-label={`More in ${section?.label}`}>
            <p className="label">More in {section?.label}</p>
            <ul className="space-y-1">
              {siblings.map((s) => (
                <li key={s.slug}>
                  <Link href={`/archive/${s.slug}`} className={`block text-sm ${s.slug === p.slug ? 'font-bold text-white' : 'text-slate-400 hover:text-white'}`}>
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </aside>

      <Datapad title={p.title} meta={`Updated ${p.updatedAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} by ${p.author.name}`} editHref={hasRole(user, 'STAFF') ? `/admin/archive?edit=${p.id}` : undefined}>
        <Markdown>{p.body}</Markdown>
      </Datapad>
    </div>
  );
}
