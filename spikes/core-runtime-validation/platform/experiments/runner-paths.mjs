import assert from 'node:assert/strict';
import { lstatSync, realpathSync, statfsSync } from 'node:fs';
import { basename, dirname, isAbsolute, relative, resolve, sep } from 'node:path';

export const within = (root, candidate) => {
  const rel = relative(root, candidate);
  return rel === '' || (rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel));
};

export function assertContained(root, candidate) {
  const canonicalRoot = resolve(root);
  const canonicalCandidate = resolve(candidate);
  assert.ok(within(canonicalRoot, canonicalCandidate), `Path escapes fixture root: ${candidate}`);
  return canonicalCandidate;
}

export function assertScratchFilesystem(filesystemType) {
  assert.equal(filesystemType, 0xef53, 'Runner requires ext4 scratch');
  return 'ext4';
}

function assertSafeAncestry(path) {
  const uid = process.getuid();
  for (let ancestor = dirname(path); ; ancestor = dirname(ancestor)) {
    const stat = lstatSync(ancestor);
    assert.ok(stat.isDirectory() && (stat.uid === 0 || stat.uid === uid), 'Scratch has an untrusted ancestor');
    assert.ok(!(stat.mode & 0o022) || (stat.mode & 0o1000), 'Scratch has a writable ancestor without the sticky bit');
    if (ancestor === dirname(ancestor)) break;
  }
}

// Inspect ancestor ownership only before unshare -Ur: inside it, a host root
// ancestor and any other unmapped owner have indistinguishable UIDs.
export function validateScratchParent(scratchParent, { checkAncestry = false } = {}) {
  assert.ok(isAbsolute(scratchParent), 'Scratch parent must be an absolute path');
  const canonical = realpathSync(scratchParent);
  assert.equal(scratchParent, canonical, 'Scratch path must be canonical');
  const stat = lstatSync(canonical);
  assert.ok(stat.isDirectory(), 'Scratch must be a directory');
  assert.equal(stat.uid, process.getuid(), 'Scratch must be owned by the current account');
  assert.equal(stat.mode & 0o7777, 0o700, 'Scratch must be private with mode 0700');
  assertScratchFilesystem(statfsSync(canonical).type);
  if (checkAncestry) assertSafeAncestry(canonical);
  return canonical;
}

// Validates caller-created roots; allocation must still use exclusive mkdtemp.
// These checks are admission guards, not a sandbox against the owning UID.
export function validateScratchRoot(root, scratchParent, prefix) {
  const parent = validateScratchParent(scratchParent);
  const canonical = validateScratchParent(root);
  assert.equal(dirname(canonical), parent, 'Scratch root must be a direct child of scratch parent');
  assert.ok(typeof prefix === 'string' && prefix.length > 0 && !prefix.includes(sep), 'Invalid scratch prefix');
  const leaf = basename(canonical);
  assert.ok(leaf.startsWith(prefix), 'Scratch root must have the required prefix');
  assert.match(leaf.slice(prefix.length), /^[A-Za-z0-9]+$/, 'Scratch root must have a generated alphanumeric suffix');
  return canonical;
}

export function assertSeparatePaths(fixture, scratchParent) {
  const source = realpathSync(fixture); const scratch = realpathSync(scratchParent);
  assert.ok(!within(source, scratch) && !within(scratch, source), 'Fixture and scratch trees must be disjoint');
}
