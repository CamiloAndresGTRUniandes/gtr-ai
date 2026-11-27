import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { chmodSync, linkSync, mkdirSync, mkdtempSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { assertFixtureUnchanged, directoryDigest, validateFixture } from '../experiments/runner-bootstrap.mjs';

const withFixture = (run) => {
  const root = mkdtempSync(join(tmpdir(), 'fixture-integrity-'));
  try {
    const fixture = join(root, 'fixture'); const platformRoot = join(root, 'platform');
    mkdirSync(fixture); mkdirSync(platformRoot); mkdirSync(join(fixture, 'node_modules'));
    for (const directory of [fixture, platformRoot]) {
      writeFileSync(join(directory, 'package.json'), '{"name":"synthetic","dependencies":{"pkg":"1.0.0"}}');
      writeFileSync(join(directory, 'package-lock.json'), '{"synthetic":"pinned-lock"}');
    }
    const options = { fixture, platformRoot, expectedLockSha256: createHash('sha256').update('{"synthetic":"pinned-lock"}').digest('hex') };
    run({ root, fixture, platformRoot, options });
  } finally { rmSync(root, { recursive: true, force: true }); }
};

test('supports internal npm bin links but rejects escapes, dangling links, cycles and escape-then-return paths', () => withFixture(({ root, fixture, options }) => {
  const modules = join(fixture, 'node_modules');
  mkdirSync(join(modules, '.bin')); mkdirSync(join(modules, 'pkg'));
  writeFileSync(join(modules, 'pkg', 'cli.js'), 'synthetic');
  symlinkSync('../pkg/cli.js', join(modules, '.bin', 'cli'));
  const before = validateFixture(options).digest;
  assert.equal(assertFixtureUnchanged(fixture, before), before);
  const cases = [join(root, 'outside'), 'missing', 'bad', '../../outside/back/package.json'];
  mkdirSync(join(root, 'outside')); symlinkSync(fixture, join(root, 'outside', 'back'));
  for (const destination of cases) {
    const path = join(modules, 'bad'); symlinkSync(destination, path);
    assert.throws(() => validateFixture(options), /escape|dangling|cycle|symbolic/i);
    assert.throws(() => assertFixtureUnchanged(fixture, before));
    rmSync(path);
  }
}));

test('rejects unsafe permissions and hardlink identity ambiguity throughout the fixture', () => withFixture(({ fixture, options }) => {
  const file = join(fixture, 'node_modules', 'file'); writeFileSync(file, 'data');
  chmodSync(file, 0o666);
  assert.throws(() => validateFixture(options), /writable|permission/);
  chmodSync(file, 0o644); linkSync(file, join(fixture, 'alias'));
  assert.throws(() => validateFixture(options), /hardlink|link count/i);
}));

test('digest frames content and entry boundaries and covers modes, root modes and link identities', () => withFixture(({ fixture }) => {
  const first = join(fixture, 'a'); const second = join(fixture, 'b');
  writeFileSync(first, 'x\0f\0b\0y'); const encoded = directoryDigest(fixture);
  writeFileSync(first, 'x'); writeFileSync(second, 'y');
  assert.notEqual(directoryDigest(fixture), encoded);
  // Make the mode transitions independent of the caller's umask.
  chmodSync(first, 0o644); chmodSync(fixture, 0o755);
  const before = directoryDigest(fixture); chmodSync(first, 0o600);
  assert.notEqual(directoryDigest(fixture), before);
  const modeDigest = directoryDigest(fixture); chmodSync(fixture, 0o700);
  assert.notEqual(directoryDigest(fixture), modeDigest);
  symlinkSync('a', join(fixture, 'link')); const linkDigest = directoryDigest(fixture);
  rmSync(join(fixture, 'link')); symlinkSync('./a', join(fixture, 'link'));
  assert.notEqual(directoryDigest(fixture), linkDigest);
}));

test('post-execution revalidation retains pinned lock and current source manifest checks', () => withFixture(({ fixture, platformRoot, options }) => {
  const before = validateFixture(options).digest;
  writeFileSync(join(platformRoot, 'package.json'), '{"name":"changed-source"}');
  assert.throws(() => assertFixtureUnchanged(fixture, before), /manifest/);
}));

test('node_modules must be a directory and pinned lock bytes remain exact', () => withFixture(({ fixture, options }) => {
  writeFileSync(join(fixture, 'package-lock.json'), '{"synthetic":"different"}');
  assert.throws(() => validateFixture(options), /lockfile SHA-256 mismatch/);
  writeFileSync(join(fixture, 'package-lock.json'), '{"synthetic":"pinned-lock"}');
  rmSync(join(fixture, 'node_modules'), { recursive: true }); writeFileSync(join(fixture, 'node_modules'), 'not a directory');
  assert.throws(() => validateFixture(options), /directory/);
}));

test('requires byte-exact manifests and rejects a substituted admitted root', () => withFixture(({ root, fixture, options }) => {
  const manifest = '{"name":"synthetic","dependencies":{"pkg":"1.0.0"}}';
  writeFileSync(join(fixture, 'package.json'), `${manifest}\n`);
  assert.throws(() => validateFixture(options), /manifest does not match/);
  writeFileSync(join(fixture, 'package.json'), manifest);
  const before = validateFixture(options).digest;
  const substitute = join(root, 'moved');
  renameSync(fixture, substitute); symlinkSync(substitute, fixture);
  assert.throws(() => assertFixtureUnchanged(fixture, before), /canonical path changed/);
}));

test('rejects a non-UTF8 link target instead of interpreting replacement characters', () => withFixture(({ fixture, options }) => {
  const modules = join(fixture, 'node_modules');
  writeFileSync(join(modules, '\uFFFD'), 'not the target');
  symlinkSync(Buffer.from([255]), join(modules, 'bad'));
  assert.throws(() => validateFixture(options), /non-UTF8/);
}));
