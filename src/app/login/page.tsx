import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { site } from '@/config/site';

const errors: Record<string, string> = {
  steam: 'Steam sign-in could not be verified. Please try again.',
  banned: 'This account has been banned from the website.',
};

export default async function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  if (await getCurrentUser()) redirect('/');
  const error = searchParams.error ? errors[searchParams.error] : null;

  return (
    <div className="mx-auto max-w-md py-24 text-center">
      <h1 className="font-display text-4xl font-bold uppercase tracking-wide">Sign in</h1>
      <p className="mt-3 text-muted">
        {site.name} uses your Steam account. We never see your password.
      </p>
      {error && <p className="mt-6 rounded border border-red-900 bg-red-950/50 p-3 text-sm text-red-300">{error}</p>}
      <a href="/api/auth/steam" className="btn-primary mt-8 inline-flex items-center gap-3 px-6 py-3 text-lg">
        <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden>
          <path d="M11.98 0C5.67 0 .5 4.86.02 11.04l6.44 2.66a3.38 3.38 0 0 1 2.13-.6l2.87-4.15v-.06a4.53 4.53 0 1 1 4.53 4.53h-.1l-4.08 2.92c0 .05.01.1.01.16a3.4 3.4 0 0 1-6.73.67L.48 15.23A12 12 0 1 0 11.98 0zM7.53 18.21l-1.47-.61a2.55 2.55 0 1 0 1.4-3.36l1.53.63a1.88 1.88 0 1 1-1.46 3.34zm11.43-9.32a3.02 3.02 0 1 0-6.04 0 3.02 3.02 0 0 0 6.04 0zm-5.28 0a2.27 2.27 0 1 1 4.54 0 2.27 2.27 0 0 1-4.54 0z" />
        </svg>
        Sign in through Steam
      </a>
    </div>
  );
}
