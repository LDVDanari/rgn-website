// Re-mounts on every navigation, so each page "materializes" like a hologram.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-in relative">
      <div className="page-sweep pointer-events-none absolute inset-x-0 top-0 h-px" aria-hidden />
      {children}
    </div>
  );
}
