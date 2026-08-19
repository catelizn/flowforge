'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { API_URL, getToken, apiFetch } from '@/lib/api';
import { Checkpoint, Execution } from '@/lib/types';

interface Props {
  workflowId: string;
}

const TERMINAL_STATUSES = ['completed', 'failed', 'restored'];

export default function ExecutionPanel({ workflowId }: Props) {
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [running, setRunning] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const load = useCallback(async () => {
    const data = await apiFetch<Execution[]>(`/workflows/${workflowId}/executions`);
    setExecutions(data);
  }, [workflowId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    return () => {
      socketRef.current?.disconnect();
    };
  }, [load]);

  async function run() {
    setRunning(true);
    try {
      const execution = await apiFetch<Execution>(`/workflows/${workflowId}/executions`, {
        method: 'POST',
      });
      watchExecution(execution.id);
      await load();
    } finally {
      setRunning(false);
    }
  }

  function watchExecution(executionId: string) {
    const token = getToken();
    if (!token) return;

    const socket = io(`${API_URL}/executions`, {
      auth: { token },
      transports: ['websocket'],
    });

    socketRef.current = socket;
    socket.on('connect', () => socket.emit('subscribe', executionId));
    socket.on('progress', (payload) => {
      if (payload.status === 'completed') {
        load();
        socket.disconnect();
      }
    });
  }

  async function restore(executionId: string, index: number) {
    await apiFetch(`/executions/${executionId}/checkpoints/${index}/restore`, {
      method: 'POST',
    });
    await load();
  }

  async function refresh(executionId: string) {
    await apiFetch(`/executions/${executionId}`);
    await load();
  }

  const active = executions.find(
    (execution) => !TERMINAL_STATUSES.includes(execution.status),
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-slate-400">Executions</h2>
        <button
          type="button"
          onClick={run}
          disabled={running || Boolean(active)}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {active ? 'Running…' : 'Run workflow'}
        </button>
      </div>

      {executions.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-700 p-6 text-center text-sm text-slate-500">
          No executions yet.
        </p>
      )}

      <ul className="space-y-2">
        {executions.map((execution) => (
          <li
            key={execution.id}
            className="rounded-lg border border-slate-800 bg-slate-900/60 p-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-slate-500">{execution.id}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  execution.status === 'completed'
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : execution.status === 'failed'
                      ? 'bg-red-500/10 text-red-400'
                      : execution.status === 'restored'
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-sky-500/10 text-sky-400'
                }`}
              >
                {execution.status}
              </span>
            </div>

            {execution.logs && execution.logs.length > 0 && (
              <ul className="mt-2 space-y-1">
                {execution.logs.map((log) => (
                  <li key={log} className="text-xs text-slate-400">
                    {log}
                  </li>
                ))}
              </ul>
            )}

            {execution.checkpoint && execution.checkpoint.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-slate-500">Checkpoints:</span>
                {execution.checkpoint.map((checkpoint: Checkpoint, index: number) => (
                  <button
                    key={`${checkpoint.nodeId}-${checkpoint.step}`}
                    type="button"
                    onClick={() => restore(execution.id, index)}
                    className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300 hover:bg-slate-700"
                    title={`Restore to step ${checkpoint.step}`}
                  >
                    #{checkpoint.step}
                  </button>
                ))}
              </div>
            )}

            {!TERMINAL_STATUSES.includes(execution.status) && (
              <button
                type="button"
                onClick={() => refresh(execution.id)}
                className="mt-2 text-xs text-indigo-400 hover:text-indigo-300"
              >
                Refresh
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
