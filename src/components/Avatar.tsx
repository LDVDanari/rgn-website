/* eslint-disable @next/next/no-img-element */
export default function Avatar({ src, name, size = 32 }: { src: string | null; name: string; size?: number }) {
  if (src) {
    return <img src={src} alt="" width={size} height={size} className="rounded-full border border-line" style={{ width: size, height: size }} />;
  }
  return (
    <span
      className="grid place-items-center rounded-full border border-line bg-panel2 font-display font-bold text-muted"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
