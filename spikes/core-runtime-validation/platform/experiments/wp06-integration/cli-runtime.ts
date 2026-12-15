import { randomUUID, createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { ApplicationStore } from './application-store.js';
import { GtrCore } from './core.js';
import { id } from './validation.js';
import type { AgentRuntimePort, ExternalActionPort, ExecutionGate, WorkflowPort, Scope, RunSnapshot, AgentResult } from './contracts.js';
import { exists, type Project } from './cli-project.js';

// The tested WP-06 adapters are ESM JavaScript. Keep the untyped boundary here.
interface Graph extends WorkflowPort { close(): void }
interface GraphOptions { core: GtrCore; graphGate: ExecutionGate; applicationPath: string; checkpointPath: string }
interface ReadDatabase { prepare(sql: string): { all(...args: string[]): unknown[] }; close(): void }
type ReadDatabaseConstructor = new (path: string, options: { readonly: boolean; fileMustExist: boolean; timeout: number }) => ReadDatabase;
const reviewerId = 'reviewer'; // synthetic, local only; not human authentication
export const actor = (p: Project) => ({ actorId: reviewerId, kind: 'synthetic-reviewer' as const, projectId: p.projectId });
export const scope = (p: Project, workflowId: string): Scope => ({ projectId: p.projectId, workflowId: id.parse(workflowId) });
export function approvalToken(s: RunSnapshot): string | null {
  if (s.status !== 'AWAITING_APPROVAL' || !s.artifactDigest || !s.operationId) return null;
  return createHash('sha256').update(JSON.stringify([s.projectId, s.workflowId, s.revision, s.stateVersion, s.artifactDigest, s.operationId])).digest('hex');
}
export interface RunView { readonly snapshot: RunSnapshot; readonly result: AgentResult | null; readonly approvalTarget: string | null }
export function inspect(store: ApplicationStore, s: Scope): RunView {
  const snapshot = store.read(s);
  const artifact = store.readArtifact(s);
  const after = store.read(s);
  if (after.stateVersion !== snapshot.stateVersion || (artifact?.target.artifactDigest ?? null) !== snapshot.artifactDigest ||
      (artifact?.target.operationId ?? null) !== snapshot.operationId) throw new Error('Run changed while reading; inspect again');
  return { snapshot, result: artifact?.result ?? null, approvalTarget: approvalToken(snapshot) };
}
export function applicationPath(p: Project): string { return join(p.root, 'application.db'); }
export function hasApplication(p: Project): boolean {
  if (exists(applicationPath(p))) return true;
  if (['checkpoint.db', 'checkpoint.db-wal', 'checkpoint.db-shm', 'checkpoint.db-journal', 'application.db-wal', 'application.db-shm', 'application.db-journal'].some(n => exists(join(p.root,n))) ||
      ['external','locks','pi'].some(n => readdirSync(join(p.root,n)).length !== 0)) throw new Error('Application database missing; preserve project and recover from backup');
  return false;
}
export function openStore(p: Project): ApplicationStore {
  return ApplicationStore.open(applicationPath(p), readFileSync(new URL('./persistence.sql', import.meta.url), 'utf8'));
}
export function listRuns(p: Project, store: ApplicationStore): RunSnapshot[] {
  const Native = createRequire(import.meta.url)('better-sqlite3') as ReadDatabaseConstructor;
  const db = new Native(applicationPath(p), { readonly: true, fileMustExist: true, timeout: 1000 });
  try {
    // Read projection only; all mutations remain in GTR-Core.
    const rows = db.prepare('SELECT workflow_id FROM workflow WHERE project_id=? ORDER BY workflow_id').all(p.projectId);
    return rows.map(row => store.read(scope(p, id.parse((row as { workflow_id: unknown }).workflow_id))));
  } finally { db.close(); }
}
export async function openGraph(p: Project, store: ApplicationStore): Promise<Graph> {
  // Variable specifiers deliberately avoid pretending that the existing .mjs files have TS declarations.
  const gateModule = './execution-gate.mjs';
  const piModule = './pi-adapter.mjs';
  const externalModule = './external-port.mjs';
  const graphModule = './graph-adapter.mjs';
  const { SqliteExecutionGate } = await import(gateModule) as { SqliteExecutionGate: new (root: string, namespace: 'core' | 'graph') => ExecutionGate };
  const { PiRuntimeAdapter } = await import(piModule) as { PiRuntimeAdapter: new (root: string) => AgentRuntimePort };
  const { ExternalFixturePort } = await import(externalModule) as { ExternalFixturePort: new (root: string) => ExternalActionPort };
  const { LangGraphAdapter } = await import(graphModule) as { LangGraphAdapter: new (options: GraphOptions) => Graph };
  const locks = join(p.root, 'locks');
  const core = new GtrCore(store, { gate: new SqliteExecutionGate(locks, 'core'), createAgent: () => new PiRuntimeAdapter(join(p.root, 'pi')),
    external: new ExternalFixturePort(join(p.root, 'external')), reviewerId, now: () => new Date().toISOString(), newId: randomUUID });
  return new LangGraphAdapter({ core, graphGate: new SqliteExecutionGate(locks, 'graph'), applicationPath: applicationPath(p), checkpointPath: join(p.root, 'checkpoint.db') });
}
