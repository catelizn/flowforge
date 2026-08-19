'use client';

import { WorkflowNode } from '@/lib/types';

const NODE_TYPES = ['trigger', 'fetch', 'transform', 'condition', 'send'];

interface Props {
  value: WorkflowNode[];
  onChange: (nodes: WorkflowNode[]) => void;
}

export default function WorkflowEditor({ value, onChange }: Props) {
  function addNode() {
    const id = `node-${Date.now().toString(36)}`;
    onChange([...value, { id, type: NODE_TYPES[0] }]);
  }

  function updateType(index: number, type: string) {
    onChange(value.map((node, i) => (i === index ? { ...node, type } : node)));
  }

  function removeNode(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  function moveNode(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= value.length) return;

    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-slate-400">Steps</h2>
        <button
          type="button"
          onClick={addNode}
          className="rounded-md bg-slate-800 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-700"
        >
          + Add step
        </button>
      </div>

      {value.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-700 p-6 text-center text-sm text-slate-500">
          No steps yet. Add the first one.
        </p>
      )}

      <ul className="space-y-2">
        {value.map((node, index) => (
          <li
            key={node.id}
            className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 p-2"
          >
            <span className="w-8 text-center text-xs text-slate-500">{index + 1}</span>
            <select
              value={node.type}
              onChange={(event) => updateType(index, event.target.value)}
              className="flex-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm text-slate-200"
            >
              {NODE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => moveNode(index, -1)}
              disabled={index === 0}
              className="rounded p-1 text-slate-400 hover:bg-slate-800 disabled:opacity-30"
              title="Move up"
            >
              ↑
            </button>
            <button
              type="button"
              onClick={() => moveNode(index, 1)}
              disabled={index === value.length - 1}
              className="rounded p-1 text-slate-400 hover:bg-slate-800 disabled:opacity-30"
              title="Move down"
            >
              ↓
            </button>
            <button
              type="button"
              onClick={() => removeNode(index)}
              className="rounded p-1 text-red-400 hover:bg-slate-800"
              title="Remove"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
