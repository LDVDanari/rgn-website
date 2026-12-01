import DecryptText from './DecryptText';

export default function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="relative mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
      <div>
        <p className="mb-1 font-mono text-[11px] tracking-[0.3em] text-term/60">// ACCESSING RECORDS</p>
        <h1 className="font-display text-4xl font-bold uppercase tracking-wide text-white">
          <DecryptText text={title} />
        </h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {action}
      <span className="absolute -bottom-px left-0 h-px w-24 bg-accent shadow-[0_0_10px_rgb(var(--accent))]" />
    </div>
  );
}
