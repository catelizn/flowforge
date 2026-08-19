'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Workflow, WorkflowNode } from '@/lib/types';

interface Props {
  workflow: Workflow;
  onStepsGenerated: (nodes: WorkflowNode[]) => void;
}

export default function AiPanel({ workflow, onStepsGenerated }: Props) {
  const [analysis, setAnalysis] = useState('');
  const [task, setTask] = useState('');
  const [busy, setBusy] = useState<'analyze' | 'suggest' | null>(null);
  const [error, setError] = useState('');

  async function analyze() {
    setBusy('analyze');
    setError('');
    try {
      const result = await apiFetch<{ analysis: string }>('/ai/analyze', {
        method: 'POST',
        body: JSON.stringify({
          name: workflow.name,
          description: workflow.description,
          definition: workflow.definition,
        }),
      });
      setAnalysis(result.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setBusy(null);
    }
  }

  async function suggest() {
    setBusy('suggest');
    setError('');
    try {
      const result = await apiFetch<{ steps: WorkflowNode[] }>('/ai/suggest-steps', {
        method: 'POST',
        body: JSON.stringify({ task }),
      });
      if (result.steps.length > 0) {
        onStepsGenerated(result.steps);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-medium text-slate-400">AI assistant</h2>

      <button
        type="button"
        onClick={analyze}
        disabled={busy !== null}
        className="w-full rounded-md bg-slate-800 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-700 disabled:opacity-50"
      >
        {busy === 'analyze' ? 'Analyzing…' : 'Analyze workflow'}
      </button>

      {analysis && (
        <p className="whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-300">
          {analysis}
        </p>
      )}

      <textarea
        value={task}
        onChange={(event) => setTask(event.target.value)}
        placeholder="Describe a task, e.g. 'Fetch orders and send email notifications'"
        className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500"
        rows={3}
      />

      <button
        type="button"
        onClick={suggest}
        disabled={busy !== null || !task.trim()}
        className="w-full rounded-md bg-slate-800 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-700 disabled:opacity-50"
      >
        {busy === 'suggest' ? 'Generating…' : 'Suggest steps'}
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
