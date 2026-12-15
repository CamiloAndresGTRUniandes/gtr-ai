import { randomUUID } from 'node:crypto';
import { lstatSync, realpathSync, mkdirSync, readFileSync, writeFileSync, linkSync, unlinkSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { id } from './validation.js';

export interface Project { readonly root: string; readonly projectId: string }
function missing(e: unknown): boolean { return (e as NodeJS.ErrnoException)?.code === 'ENOENT'; }
export function exists(path: string): boolean {
  try { lstatSync(path); return true; } catch (e) { if (missing(e)) return false; throw e; }
}
function privatePath(path: string, directory: boolean): void {
  const s = lstatSync(path);
  if ((directory ? !s.isDirectory() : !s.isFile() || s.nlink !== 1) || s.isSymbolicLink() ||
      (s.mode & 0o077) !== 0 || (process.getuid && s.uid !== process.getuid())) {
    throw new Error(`Unsafe private project path: ${path}`);
  }
}
function ensureDirectory(path: string): void {
  try { mkdirSync(path, { mode: 0o700 }); } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e; }
  privatePath(path, true);
}
function rootOf(directory: string): string {
  const dir = realpathSync(resolve(directory));
  if (!lstatSync(dir).isDirectory()) throw new Error('Project directory must exist');
  return join(dir, '.gtr-ai');
}
export function loadProject(directory: string): Project {
  const root = rootOf(directory);
  if (!exists(root)) throw new Error('Project not initialized; run gtr init');
  privatePath(root, true);
  const file = join(root, 'project.json');
  privatePath(file, false);
  const value: unknown = JSON.parse(readFileSync(file, 'utf8'));
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid project configuration');
  const data = value as Record<string, unknown>;
  if (Object.keys(data).sort().join(',') !== 'projectId,version' || data.version !== 1) throw new Error('Unsupported project configuration');
  const projectId = id.parse(data.projectId);
  for (const name of ['locks', 'pi', 'external']) privatePath(join(root, name), true);
  for (const name of ['application.db', 'checkpoint.db']) {
    for (const suffix of ['', '-wal', '-shm', '-journal']) {
      const p = join(root, name + suffix); if (exists(p)) privatePath(p, false);
    }
  }
  return { root, projectId };
}
export function initializeProject(directory: string): Project {
  const root = rootOf(directory);
  ensureDirectory(root);
  const config = join(root, 'project.json');
  if (exists(config)) return loadProject(directory);
  // Refuse to adopt an existing database under a new project identity.
  for (const name of ['application.db', 'checkpoint.db']) {
    for (const suffix of ['', '-wal', '-shm', '-journal']) {
      if (exists(join(root, name + suffix))) throw new Error('Existing database without project configuration');
    }
  }
  for (const name of ['locks', 'pi', 'external']) ensureDirectory(join(root, name));
  const temp = join(root, `.project-${randomUUID()}.tmp`);
  writeFileSync(temp, JSON.stringify({ version: 1, projectId: randomUUID() }) + '\n', { mode: 0o600, flag: 'wx' });
  try {
    try { linkSync(temp, config); } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e; }
  } finally { unlinkSync(temp); }
  return loadProject(directory);
}
