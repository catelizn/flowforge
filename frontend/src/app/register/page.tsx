'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, setToken } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    setBusy(true);
    setError('');
    try {
      const result = await apiFetch<{ access_token: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: form.get('email'),
          password: form.get('password'),
          name: form.get('name') || undefined,
        }),
      });
      setToken(result.access_token);
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-8"
      >
        <h1 className="text-xl font-semibold">Create an account</h1>

        <label className="flex flex-col gap-1 text-sm text-slate-400">
          Name
          <input
            name="name"
            className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-slate-400">
          Email
          <input
            name="email"
            type="email"
            required
            className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-slate-400">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={8}
            className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100"
          />
        </label>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {busy ? 'Creating…' : 'Create account'}
        </button>

        <p className="text-center text-sm text-slate-400">
          Already registered?{' '}
          <Link href="/login" className="text-indigo-400 hover:text-indigo-300">
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
