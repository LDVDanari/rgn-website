// Armor-plate page header: the page name painted on a white plate.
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
    <div className="plate-seams chamfer mb-8 flex flex-wrap items-end justify-between gap-4 px-6 py-6 text-ink sm:px-8">
      <div>
        <h1 className="font-stencil text-4xl leading-none sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 text-ink/70">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
