import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, statfsSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import * as bootstrap from '../experiments/runner-bootstrap.mjs';

const withTree = (run) => {
  const root = mkdtempSync(join(tmpdir(), 'runner-paths-'));
  try { run(root); } finally { rmSync(root, { recursive: true, force: true }); }
};

test('scratch requires an existing canonical owned private ext4 directory', () => withTree((root) => {
  const parent = join(root, 'parent'); mkdirSync(parent, { mode: 0o700 });
  assert.equal(statfsSync(parent).type, 0xef53, 'contract host must provide ext4');
  assert.equal(bootstrap.validateScratchParent(parent), parent);
  chmodSync(parent, 0o755);
  assert.throws(() => bootstrap.validateScratchParent(parent), /private|0700/);
  chmodSync(parent, 0o700);
  symlinkSync(parent, join(root, 'alias'));
  assert.throws(() => bootstrap.validateScratchParent(join(root, 'alias')), /canonical/);
  assert.throws(() => bootstrap.validateScratchParent(join(root, 'missing')));
  const shared = join(root, 'shared'); mkdirSync(shared); chmodSync(shared, 0o777);
  const replaceable = join(shared, 'private'); mkdirSync(replaceable, { mode: 0o700 });
  assert.throws(() => bootstrap.validateScratchParent(replaceable, { checkAncestry: true }), /writable ancestor/);
}));

test('wrapper roots are private canonical direct children with the required prefix', () => withTree((parent) => {
  const root = join(parent, 'gtr-crv-wp03-xxx.123'); mkdirSync(root, { mode: 0o700 });
  assert.equal(bootstrap.validateScratchRoot(root, parent, 'gtr-crv-wp03-xxx.'), root);
  symlinkSync(root, join(parent, 'run-alias'));
  assert.throws(() => bootstrap.validateScratchRoot(join(parent, 'run-alias'), parent, 'run-'), /canonical/);
  assert.throws(() => bootstrap.validateScratchRoot(root, parent, 'other-'), /prefix/);
  assert.throws(() => bootstrap.validateScratchRoot(root, parent, ''), /prefix/);
  const wrongSuffix = join(parent, 'gtr-crv-wp03-xxx.a-b'); mkdirSync(wrongSuffix, { mode: 0o700 });
  assert.throws(() => bootstrap.validateScratchRoot(wrongSuffix, parent, 'gtr-crv-wp03-xxx.'), /suffix/);
  const nested = join(root, 'run-nested'); mkdirSync(nested, { mode: 0o700 });
  assert.throws(() => bootstrap.validateScratchRoot(nested, parent, 'run-'), /direct child/);
  chmodSync(root, 0o755);
  assert.throws(() => bootstrap.validateScratchRoot(root, parent, 'gtr-crv-wp03-xxx.'), /private|0700/);
}));

test('fixture and scratch trees must be disjoint in either direction, including aliases', () => withTree((root) => {
  const a = join(root, 'a'); const b = join(root, 'b');
  mkdirSync(a); mkdirSync(b); symlinkSync(a, join(root, 'alias'));
  assert.doesNotThrow(() => bootstrap.assertSeparatePaths(a, b));
  for (const [fixture, scratch] of [[a, a], [root, a], [a, root], [a, join(root, 'alias')]]) {
    assert.throws(() => bootstrap.assertSeparatePaths(fixture, scratch), /disjoint/);
  }
}));

test('WSL1 Microsoft kernels cannot claim the WSL2 profile', () => {
  assert.throws(() => bootstrap.assertProfile('wsl2', { platform: 'linux', release: '4.4.0-Microsoft' }), /WSL2/);
});
