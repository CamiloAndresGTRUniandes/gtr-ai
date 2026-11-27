// SDK execution occurs only in a disposable ext4 copy under an enforced network namespace.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, realpathSync,
  readdirSync, statfsSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { release, networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';

import { readRunnerBootstrap, assertProfile, assertScratchFilesystem, validateFixture,
  validateScratchParent, assertFixtureUnchanged, toolchainIdentity, assertContained, assertSeparatePaths } from '../runner-bootstrap.mjs';
const bootstrap = readRunnerBootstrap(process.argv.slice(2));
const { platformProfile, runnerArgs } = bootstrap;
assert.equal(runnerArgs.length, 0, 'Usage: env -i PATH=/usr/bin:/bin timeout 60s unshare -Urn node run.mjs --fixture <absolute-path> --scratch-parent <absolute-path> --platform-profile <wsl2|linux>');
assert.deepEqual(Object.keys(process.env), ['PATH']);
assert.equal(process.version, 'v24.22.3');
assertProfile(platformProfile, { release: release() });
assert.match(readFileSync('/proc/self/uid_map', 'utf8').trim(), /^0\s+\d+\s+1$/);
assert.ok(Object.keys(networkInterfaces()).every((name) => name === 'lo'));
assert.equal(readFileSync('/proc/net/route', 'utf8').trim().split('\n').length, 1);
const here = dirname(fileURLToPath(import.meta.url));
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const lockSha256 = '784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455';
const fixtureIdentity = validateFixture({ fixture: bootstrap.fixture, platformRoot: join(here, '../..'), expectedLockSha256: lockSha256 });
const fixture = fixtureIdentity.realpath;
const scratchParent = validateScratchParent(bootstrap.scratchParent);
assertSeparatePaths(fixture, scratchParent);
assertScratchFilesystem(statfsSync(scratchParent).type);
const toolchain = toolchainIdentity();
const manifest = readFileSync(join(here, '../../package.json'));
const installed = {};
for (const [name, version] of Object.entries({ ...JSON.parse(manifest).dependencies, ...JSON.parse(manifest).devDependencies })) {
  installed[name] = JSON.parse(readFileSync(join(fixture, 'node_modules', name, 'package.json'))).version;
  assert.equal(installed[name], version);
}
const root = realpathSync(mkdtempSync(join(scratchParent, 'gtr-wp02-transport-')));
const sources = {};
for (const name of readdirSync(here)) {
  sources[name] = sha(readFileSync(join(here, name)));
  copyFileSync(join(here, name), join(root, name));
}
const supervisor = join(here, '../wp02-diagnostics/supervisor.mjs');
sources['../wp02-diagnostics/supervisor.mjs'] = sha(readFileSync(supervisor));
copyFileSync(supervisor, join(root, 'supervisor.mjs'));
symlinkSync(join(fixture, 'node_modules'), join(root, 'node_modules'), 'dir');
assertContained(fixture, realpathSync(join(root, 'node_modules')));
const git = (...args) => execFileSync('/usr/bin/git', ['-C', here, ...args], { encoding: 'utf8' }).trim();
const inputs = { cycle: 'core-runtime-validation', sourceRevision: git('rev-parse', 'HEAD'),
  sourceStatus: git('status', '--short'), sources, lockSha256, manifestSha256: sha(manifest), installed,
  workspace: root, fixture, fixtureIdentity, fixtureDigest: fixtureIdentity.digest,
  platformProfile, scratchParent, toolchain, filesystemType: statfsSync(root).type, node: process.version,
  versions: process.versions, os: { release: release(), platform: process.platform, arch: process.arch },
  networkNamespace: readlinkSync('/proc/self/ns/net'),
  command: ['env', '-i', 'PATH=/usr/bin:/bin', 'timeout', '60s', 'unshare', '-Urn', 'node', fileURLToPath(import.meta.url), ...process.argv.slice(2)] };
writeFileSync(join(root, 'inputs.json'), JSON.stringify(inputs, null, 2) + '\n');
mkdirSync(join(root, 'home'));
const command = [process.execPath, '--test', '--test-concurrency=1', join(root, 'contract.test.mjs')];
const start = process.hrtime.bigint();
const startedAt = new Date().toISOString();
try {
  const result = spawnSync(command[0], command.slice(1), { cwd: root,
    env: { PATH: '/usr/bin:/bin', HOME: join(root, 'home'), PI_OFFLINE: '1' },
    encoding: 'utf8', timeout: 50000, maxBuffer: 4 * 1024 * 1024 });
  writeFileSync(join(root, 'stdout.log'), result.stdout ?? '');
  writeFileSync(join(root, 'stderr.log'), result.stderr ?? '');
  writeFileSync(join(root, 'execution.json'), JSON.stringify({ command, startedAt,
    endedAt: new Date().toISOString(), durationMs: Number(process.hrtime.bigint() - start) / 1e6,
    exitCode: result.status, signal: result.signal, timedOut: result.error?.code === 'ETIMEDOUT',
    error: result.error?.message, supervisorResourceUsage: process.resourceUsage() }, null, 2) + '\n');
  function evidenceFiles(directory) {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const path = join(directory, entry.name);
      if (entry.isSymbolicLink()) return [];
      return entry.isDirectory() ? evidenceFiles(path) : entry.isFile() ? [path] : [];
    });
  }
  const sums = evidenceFiles(root).sort()
    .map((path) => `${sha(readFileSync(path))}  ${path.slice(root.length + 1)}`);
  writeFileSync(join(root, 'SHA256SUMS'), sums.join('\n') + '\n');
  process.stdout.write(result.stdout ?? '');
  process.stderr.write(result.stderr ?? '');
  console.error(`Private evidence: ${root}`);
  process.exitCode = result.status ?? 1;
} finally {
  assertFixtureUnchanged(fixture, fixtureIdentity.digest);
}
