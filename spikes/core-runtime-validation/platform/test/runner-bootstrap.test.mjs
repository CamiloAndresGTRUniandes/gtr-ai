import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  assertContained,
  assertFixtureUnchanged,
  assertProfile,
  assertScratchFilesystem,
  binaryIdentity,
  directoryDigest,
  parseRunnerBootstrap,
  validateFixture,
} from '../experiments/runner-bootstrap.mjs';

const withTree = (run) => {
  const root = mkdtempSync(join(tmpdir(), 'runner-bootstrap-test-'));
  try { return run(root); } finally {
    // Test fixtures are disposable and contain only files created by this test.
    rmSync(root, { recursive: true, force: true });
  }
};

const bootstrapArgs = (fixture, scratch = fixture, profile = 'wsl2') => [
  '--fixture', fixture, '--scratch-parent', scratch, '--platform-profile', profile,
];

test('requires one absolute fixture, scratch parent, and supported platform profile while preserving runner args', () => {
  const parsed = parseRunnerBootstrap([...bootstrapArgs('/fixture', '/scratch'), '--lifecycle']);
  assert.deepEqual(parsed, {
    fixture: '/fixture', scratchParent: '/scratch', platformProfile: 'wsl2', runnerArgs: ['--lifecycle'],
  });
  assert.throws(() => parseRunnerBootstrap(['--fixture', '/fixture']), /Missing required option --scratch-parent/);
  assert.throws(() => parseRunnerBootstrap([...bootstrapArgs('/fixture'), '--fixture', '/other']), /Duplicate option --fixture/);
  assert.throws(() => parseRunnerBootstrap(bootstrapArgs('relative')), /must be an absolute path/);
  assert.throws(() => parseRunnerBootstrap(bootstrapArgs('/fixture', '/scratch', 'windows')), /Unsupported platform profile/);
});

test('enforces explicit WSL2/Linux profiles and ext4 scratch', () => {
  assert.equal(assertProfile('wsl2', { platform: 'linux', release: '6.6.1-microsoft-standard-WSL2' }), 'wsl2');
  assert.equal(assertProfile('linux', { platform: 'linux', release: '6.8.0-generic' }), 'linux');
  assert.throws(() => assertProfile('wsl2', { platform: 'linux', release: '6.8.0-generic' }), /requires a Microsoft WSL2 kernel/);
  assert.throws(() => assertProfile('linux', { platform: 'linux', release: '6.6.1-microsoft-standard-WSL2' }), /must not run on WSL2/);
  assert.throws(() => assertScratchFilesystem(0x6969), /requires ext4 scratch/);
  assert.equal(assertScratchFilesystem(0xef53), 'ext4');
});

test('validates fixture ownership, write permissions, manifest identity, and lock digest', () => withTree((root) => {
  const platform = join(root, 'platform'); const fixture = join(root, 'fixture');
  mkdirSync(platform); mkdirSync(fixture); mkdirSync(join(fixture, 'node_modules'));
  const manifest = JSON.stringify({ name: 'fixture', dependencies: {} });
  writeFileSync(join(platform, 'package.json'), manifest); writeFileSync(join(fixture, 'package.json'), manifest);
  writeFileSync(join(platform, 'package-lock.json'), 'lock'); writeFileSync(join(fixture, 'package-lock.json'), 'lock');
  chmodSync(fixture, 0o700);
  const lockSha256 = createHash('sha256').update('lock').digest('hex');
  const valid = validateFixture({ fixture, platformRoot: platform, expectedLockSha256: lockSha256 });
  assert.equal(valid.realpath, fixture);
  assert.equal(typeof valid.digest, 'string');
  assert.throws(() => validateFixture({ fixture, platformRoot: platform, expectedLockSha256: '0'.repeat(64) }), /Platform lockfile SHA-256 mismatch/);
  writeFileSync(join(fixture, 'package.json'), '{"name":"changed"}');
  assert.throws(() => validateFixture({ fixture, platformRoot: platform, expectedLockSha256: lockSha256 }), /manifest does not match platform source/);
}));

test('rejects fixture directories writable by group or others', () => withTree((root) => {
  const platform = join(root, 'platform'); const fixture = join(root, 'fixture');
  mkdirSync(platform); mkdirSync(fixture); chmodSync(fixture, 0o777);
  assert.throws(() => validateFixture({ fixture, platformRoot: platform, expectedLockSha256: '0'.repeat(64) }), /must not be group- or world-writable/);
}));

test('rejects scratch dependencies escaping the validated fixture', () => {
  assert.equal(assertContained('/safe/fixture', '/safe/fixture/node_modules/pkg'), '/safe/fixture/node_modules/pkg');
  assert.throws(() => assertContained('/safe/fixture', '/safe/outside/node_modules'), /escapes fixture root/);
});

test('captures a deterministic fixture digest and rejects changes after admission', () => withTree((root) => {
  writeFileSync(join(root, 'input.txt'), 'before');
  const before = directoryDigest(root);
  assert.equal(assertFixtureUnchanged(root, before), before);
  writeFileSync(join(root, 'input.txt'), 'after');
  assert.throws(() => assertFixtureUnchanged(root, before), /Shared fixture changed during runner execution/);
}));

test('records absolute executable path, version output, and a SHA-256 digest', () => {
  const identity = binaryIdentity(process.execPath, ['--version']);
  assert.equal(identity.path, process.execPath);
  assert.match(identity.version, /^v\d+\.\d+\.\d+/);
  assert.match(identity.sha256, /^[0-9a-f]{64}$/);
});
