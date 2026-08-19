'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { apiFetch, getToken } from '@/lib/api';
import { Workflow, WorkflowNode } from '@/lib/types';
import AiPanel from '@/components/AiPanel';
import ExecutionPanel from '@/components/ExecutionPanel';
import WorkflowEditor from '@/components/WorkflowEditor';

export default function WorkflowDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nodes, setNodes] = useState<WorkflowNode[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    const data = await apiFetch<Workflow>(`/workflows/${params.id}`);
    setWorkflow(data);
    setName(data.name);
    setDescription(data.description ?? '');
    setNodes(data.definition.nodes ?? []);
  }, [params.id]);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load, router]);

  async function save() {
    setSaving(true);
    setSaved(false);
    try {
      const data = await apiFetch<Workflow>(`/workflows/${params.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name,
          description: description || null,
          definition: { nodes, edges: [] },
        }),
      });
      setWorkflow(data);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  function handleStepsGenerated(steps: WorkflowNode[]) {
    setNodes(steps);
    setSaved(false);
  }

  if (!workflow) {
    return (
      <main className="p-8 text-slate-500">
        <Link href="/" className="text-indigo-400 hover:text-indigo-300">
          ← Back
        </Link>
        <p className="mt-4">Loading…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl p-8">
      <Link href="/" className="text-sm text-indigo-400 hover:text-indigo-300">
        ← Back to workflows
      </Link>

      <header className="mt-4 mb-8 space-y-3">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-xl font-semibold text-slate-100"
        />
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={2}
          className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-300"
          placeholder="Description"
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
          {saved && <span className="text-sm text-emerald-400">Saved</span>}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 lg:col-span-2">
          <WorkflowEditor value={nodes} onChange={setNodes} />
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
            <ExecutionPanel workflowId={workflow.id} />
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
            <AiPanel workflow={workflow} onStepsGenerated={handleStepsGenerated} />
          </section>
        </div>
      </div>
    </main>
  );
}
