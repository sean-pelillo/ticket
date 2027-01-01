export type Batch = {
  id: string;
  name: string;
  description: string;
  code: string;
};
export type Ticket = {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  updated: string;
  blocker?: string | null;
  batchId?: string | null;
  execution?: { state: string; agentId: string } | null;
  acceptanceCriteria: { done: boolean; text: string }[];
  notes: string;
  activity: { time: string; text: string }[];
  testResult?: string;
  order?: number;
};
export type Project = {
  id: string;
  name: string;
  repo: string;
  folder: string;
  branch: string;
  lastSynced: string | null;
  tickets: Ticket[];
  batches: Batch[];
  nextTicketNum: number;
  nextBatchNum: number;
};
