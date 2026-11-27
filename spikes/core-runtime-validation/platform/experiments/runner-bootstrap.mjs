import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  lstatSync, readFileSync, realpathSync,
} from 'node:fs';
import { execFileSync } from 'node:child_process';
import { isAbsolute } from 'node:path';
export { assertContained, assertScratchFilesystem, validateScratchParent, validateScratchRoot, assertSeparatePaths } from './runner-paths.mjs';
export { directoryDigest, validateFixture, assertFixtureUnchanged } from './fixture-integrity.mjs';

const profiles = new Set(['wsl2', 'linux']);
const bootstrapOptions = new Set(['--fixture', '--scratch-parent', '--platform-profile']);

export function parseRunnerBootstrap(argv) {
  const values = new Map();
  const runnerArgs = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!bootstrapOptions.has(arg)) {
      runnerArgs.push(arg);
      continue;
    }
    if (values.has(arg)) throw new Error(`Duplicate option ${arg}`);
    const value = argv[i + 1];
    if (value === undefined || value === '' || value.startsWith('--')) throw new Error(`Missing value for ${arg}`);
    values.set(arg, value);
    i += 1;
  }
  for (const option of bootstrapOptions) {
    if (!values.has(option)) throw new Error(`Missing required option ${option}`);
  }
  const fixture = values.get('--fixture');
  const scratchParent = values.get('--scratch-parent');
  const platformProfile = values.get('--platform-profile');
  for (const [option, value] of [['--fixture', fixture], ['--scratch-parent', scratchParent]]) {
    if (!isAbsolute(value)) throw new Error(`${option} must be an absolute path`);
  }
  if (!profiles.has(platformProfile)) throw new Error(`Unsupported platform profile: ${platformProfile}`);
  return { fixture, scratchParent, platformProfile, runnerArgs };
}

export function readRunnerBootstrap(argv) {
  try { return parseRunnerBootstrap(argv); } catch (error) {
    console.error(`Runner bootstrap error: ${error.message}`);
    console.error('Usage: node run.mjs --fixture <absolute-path> --scratch-parent <absolute-path> --platform-profile <wsl2|linux> [runner arguments]');
    process.exit(2);
  }
}

export function assertProfile(profile, { platform = process.platform, release = '' } = {}) {
  assert.equal(platform, 'linux', 'Runner supports Linux only');
  if (profile === 'wsl2') assert.match(release, /microsoft.*WSL2/i, 'wsl2 profile requires a Microsoft WSL2 kernel');
  else if (profile === 'linux') assert.doesNotMatch(release, /microsoft/i, 'linux profile must not run on WSL2');
  else throw new Error(`Unsupported platform profile: ${profile}`);
  return profile;
}

export function toolchainIdentity() {
  return Object.fromEntries([
    ['node', process.execPath, ['--version']],
    ['git', '/usr/bin/git', ['--version']],
    ['timeout', '/usr/bin/timeout', ['--version']],
    ['unshare', '/usr/bin/unshare', ['--version']],
    ['time', '/usr/bin/time', ['--version']],
  ].map(([name, path, args]) => [name, binaryIdentity(path, args)]));
}

export function binaryIdentity(path, versionArgs = ['--version']) {
  assert.ok(isAbsolute(path), 'Tool path must be absolute');
  const realpath = realpathSync(path);
  assert.ok(lstatSync(realpath).isFile(), 'Tool must be a regular file');
  const version = execFileSync(realpath, versionArgs, { encoding: 'utf8', env: { PATH: '/usr/bin:/bin' } }).trim();
  const sha256 = createHash('sha256').update(readFileSync(realpath)).digest('hex');
  return { path: realpath, version, sha256 };
}
