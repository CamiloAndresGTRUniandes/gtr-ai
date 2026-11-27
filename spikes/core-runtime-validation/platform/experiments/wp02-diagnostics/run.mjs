#!/usr/bin/env node
// Bootstrap only: SDK execution happens exclusively in the disposable copy.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, realpathSync, statfsSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { release, arch, networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { readRunnerBootstrap, assertProfile, assertScratchFilesystem, validateFixture,
  validateScratchParent, assertFixtureUnchanged, toolchainIdentity, assertContained, assertSeparatePaths } from '../runner-bootstrap.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const bootstrap = readRunnerBootstrap(process.argv.slice(2));
const { platformProfile, runnerArgs } = bootstrap;
const lockSha256 = '784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455';
const digest = (value) => createHash('sha256').update(value).digest('hex');
const modes = ['--lifecycle', '--synthetic-timeout', '--synthetic-exit', '--self-test'];
if (runnerArgs.length !== 1 || !modes.includes(runnerArgs[0])) {
  console.error('Usage: env -i PATH=/usr/bin:/bin timeout 45s unshare -Urn node run.mjs --fixture <absolute-path> --scratch-parent <absolute-path> --platform-profile <wsl2|linux> <--lifecycle|--synthetic-timeout|--synthetic-exit|--self-test>');
  process.exitCode = 2;
} else {
  assert.deepEqual(Object.keys(process.env).sort(), ['PATH'], 'Use the documented sanitized environment');
  assert.equal(process.version, 'v24.22.3');
  assertProfile(platformProfile, { release: release() });
  // PID 1 namespace links are permission-protected inside this user namespace.
  assert.match(readFileSync('/proc/self/uid_map', 'utf8').trim(), /^0\s+\d+\s+1$/, 'unshare -Ur required');
  assert.ok(Object.keys(networkInterfaces()).every((name) => name === 'lo'), 'No external network interface allowed');
  assert.equal(readFileSync('/proc/net/route', 'utf8').trim().split('\n').length, 1, 'No network routes allowed');
  const platform = join(here, '../..');
  const manifest = readFileSync(join(platform, 'package.json'));
  const fixtureIdentity = validateFixture({ fixture: bootstrap.fixture, platformRoot: platform, expectedLockSha256: lockSha256 });
  const fixture = fixtureIdentity.realpath;
  const scratchParent = validateScratchParent(bootstrap.scratchParent);
  assertSeparatePaths(fixture, scratchParent);
  const toolchain = toolchainIdentity();
  const pins = JSON.parse(manifest);
  const installed = {};
  for (const [name, version] of Object.entries({ ...pins.dependencies, ...pins.devDependencies })) {
    installed[name] = JSON.parse(readFileSync(join(fixture, 'node_modules', name, 'package.json'))).version;
    assert.equal(installed[name], version, `Installed pin: ${name}`);
  }
  assertScratchFilesystem(statfsSync(scratchParent).type);
  const root = realpathSync(mkdtempSync(join(scratchParent, 'gtr-wp02-diagnostics-')));
  const files = ['run.mjs', 'probe.mjs', 'child.mjs', 'supervisor.mjs', 'self-test.mjs'];
  const sources = {};
  for (const name of files) {
    const bytes = readFileSync(join(here, name));
    sources[name] = digest(bytes);
    copyFileSync(join(here, name), join(root, name));
  }
  symlinkSync(join(fixture, 'node_modules'), join(root, 'node_modules'), 'dir');
  assertContained(fixture, realpathSync(join(root, 'node_modules')));
  const git = (...args) => execFileSync('/usr/bin/git', ['-C', here, ...args], { encoding: 'utf8' }).trim();
  const inputs = {
    cycle: 'core-runtime-validation', sourceRevision: git('rev-parse', 'HEAD'),
    sourceStatus: git('status', '--short'), sources, lockSha256, manifestSha256: digest(manifest), installed,
    fixture, fixtureIdentity, fixtureDigest: fixtureIdentity.digest, platformProfile, scratchParent, toolchain,
    workspace: root, filesystem: 'ext4',
    filesystemType: statfsSync(root).type, node: process.version, versions: process.versions,
    os: { release: release(), arch: arch(), platform: process.platform },
    networkNamespace: readlinkSync('/proc/self/ns/net'), command: process.argv,
    canonicalInvocation: ['env', '-i', 'PATH=/usr/bin:/bin', '/usr/bin/timeout', '45s', '/usr/bin/unshare', '-Urn', '/usr/bin/node', fileURLToPath(import.meta.url), ...process.argv.slice(2)],
    limitations: ['Local Apply only; not independent Verify', 'Read-only fixture resolution, not a fresh install', 'No transport, prompts, tools, persistence, or historical timeout reproduction'],
  };
  writeFileSync(join(root, 'inputs.json'), JSON.stringify(inputs, null, 2) + '\n');
  for (const name of ['home', 'tmp']) mkdirSync(join(root, name));
  const env = { PATH: '/usr/bin:/bin', HOME: join(root, 'home'), TMPDIR: join(root, 'tmp'), PI_OFFLINE: '1' };
  const args = runnerArgs[0] === '--self-test'
    ? ['--test', '--test-concurrency=1', join(root, 'self-test.mjs')]
    : [join(root, 'probe.mjs'), runnerArgs[0]];
  const command = [process.execPath, ...args];
  const start = new Date().toISOString();
  const startedNs = process.hrtime.bigint();
  try {
    const result = spawnSync(process.execPath, args, { cwd: root, env, encoding: 'utf8', timeout: 35000, maxBuffer: 4 * 1024 * 1024 });
    writeFileSync(join(root, 'stdout.log'), result.stdout ?? '');
    writeFileSync(join(root, 'stderr.log'), result.stderr ?? '');
    writeFileSync(join(root, 'execution.json'), JSON.stringify({ command, start, end: new Date().toISOString(), durationMs: Number(process.hrtime.bigint() - startedNs) / 1e6, status: result.status, signal: result.signal, timedOut: result.error?.code === 'ETIMEDOUT', error: result.error?.message }, null, 2) + '\n');
    process.stdout.write(result.stdout ?? '');
    process.stderr.write(result.stderr ?? '');
    console.error(`Evidence: ${root}`);
    process.exitCode = result.status ?? 1;
  } finally {
    assertFixtureUnchanged(fixture, fixtureIdentity.digest);
  }
}
