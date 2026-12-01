export default function MarkdownField({
  name,
  label,
  defaultValue,
  rows = 10,
  required = true,
  placeholder,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  rows?: number;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="label" htmlFor={name}>
        {label}
      </label>
      <textarea id={name} name={name} rows={rows} required={required} defaultValue={defaultValue} placeholder={placeholder} className="input font-mono" />
      <p className="mt-1 text-xs text-muted">
        Markdown supported: **bold**, *italic*, ## headings, - lists, [links](https://…), tables.
      </p>
    </div>
  );
}
