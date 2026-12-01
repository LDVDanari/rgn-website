import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="font-display text-7xl font-bold text-accent">404</p>
      <h1 className="mt-2 font-display text-2xl uppercase tracking-wide">These aren&apos;t the droids you&apos;re looking for</h1>
      <Link href="/" className="btn-ghost mt-8">
        Back to base
      </Link>
    </div>
  );
}
