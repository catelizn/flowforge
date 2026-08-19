export interface WorkflowNode {
  id: string;
  type: string;
}

export interface Workflow {
  id: string;
  name: string;
  description: string | null;
  definition: {
    nodes: WorkflowNode[];
    edges?: unknown[];
  };
  status: string;
  createdAt: string;
}

export interface Checkpoint {
  step: number;
  nodeId: string;
  status: string;
  at: string;
}

export interface Execution {
  id: string;
  workflowId: string;
  status: string;
  startedAt: string;
  finishedAt: string | null;
  logs: string[] | null;
  checkpoint: Checkpoint[] | null;
}
