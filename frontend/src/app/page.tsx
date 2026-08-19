'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, clearToken, getToken } from '@/lib/api';
import { Workflow } from '@/lib/types';

export default function DashboardPage() {
  const router = useRouter();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<{ data: Workflow[] }>('/workflows?page=1&limit=50');
      setWorkflows(data.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }
    load();
  }, [load, router]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);

    setCreating(true);
    try {
      await apiFetch('/workflows', {
        method: 'POST',
        body: JSON.stringify({
          name: form.get('name'),
          description: form.get('description') || null,
          definition: { nodes: [], edges: [] },
        }),
      });
      formElement.reset();
      await load();
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    await apiFetch(`/workflows/${id}`, { method: 'DELETE' });
    await load();
  }

  function logout() {
    clearToken();
    router.replace('/login');
  }

  return (
    <main className="mx-auto w-full max-w-5xl p-8">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">FlowForge</h1>
        <button
          type="button"
          onClick={logout}
          className="rounded-md bg-slate-800 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-700"
        >
          Log out
        </button>
      </header>

      <form
        onSubmit={handleCreate}
        className="mb-8 flex flex-wrap items-end gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4"
      >
        <label className="flex flex-1 flex-col gap-1 text-sm text-slate-400">
          Name
          <input
            name="name"
            required
            className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100"
          />
        </label>
        <label className="flex flex-1 flex-col gap-1 text-sm text-slate-400">
          Description
          <input
            name="description"
            className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100"
          />
        </label>
        <button
          type="submit"
          disabled={creating}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          Create
        </button>
      </form>

      {loading && <p className="text-slate-500">Loading…</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        {workflows.map((workflow) => (
          <article
            key={workflow.id}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-slate-700"
          >
            <div className="flex items-start justify-between gap-2">
              <Link
                href={`/workflows/${workflow.id}`}
                className="text-lg font-medium text-slate-100 hover:text-indigo-400"
              >
                {workflow.name}
              </Link>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                {workflow.status}
              </span>
            </div>
            {workflow.description && (
              <p className="mt-2 text-sm text-slate-400">{workflow.description}</p>
            )}
            <p className="mt-3 text-xs text-slate-500">
              {workflow.definition.nodes.length} steps ·{' '}
              {new Date(workflow.createdAt).toLocaleString()}
            </p>
            <div className="mt-4 flex gap-2">
              <Link
                href={`/workflows/${workflow.id}`}
                className="rounded-md bg-slate-800 px-3 py-1 text-sm text-slate-300 hover:bg-slate-700"
              >
                Open
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(workflow.id)}
                className="rounded-md bg-slate-800 px-3 py-1 text-sm text-red-400 hover:bg-slate-700"
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>

      {!loading && workflows.length === 0 && (
        <p className="text-slate-500">No workflows yet — create the first one.</p>
      )}
    </main>
  );
}
