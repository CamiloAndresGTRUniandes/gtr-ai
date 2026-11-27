import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync, readlinkSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, sep } from 'node:path';
import { assertContained } from './runner-paths.mjs';

const admissions = new Map();
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const linkBytes = (path) => {
  const bytes = readlinkSync(path, { encoding: 'buffer' });
  assert.ok(Buffer.from(bytes.toString('utf8')).equals(bytes), `Fixture has a non-UTF8 symbolic link target: ${path}`);
  return bytes;
};

function checkEntry(stat, name, uid) {
  assert.equal(stat.uid, uid, `Fixture entry must be owned by the current account: ${name}`);
  assert.ok(stat.isDirectory() || stat.isFile() || stat.isSymbolicLink(), `Unsupported fixture entry: ${name}`);
  if (!stat.isSymbolicLink()) {
    assert.equal(stat.mode & 0o7022, 0, `Unsafe fixture permissions (special or writable): ${name}`);
    if (stat.isFile()) assert.equal(stat.nlink, 1, `Ambiguous fixture hardlink count: ${name}`);
  }
}

// Resolve one component at a time. Never follow an intermediate escape, even
// if a subsequent link would lead back into the fixture. No same-UID race claim.
function validateLink(root, path) {
  const bytes = linkBytes(path);
  const initial = bytes.toString('utf8');
  let current = dirname(path); let pending = initial.split(sep); let links = 0;
  const absoluteParts = (target) => {
    assert.ok(target.startsWith(`${root}${sep}`), `Symbolic link escapes fixture root: ${path}`);
    return target.slice(root.length + 1).split(sep);
  };
  if (isAbsolute(initial)) { pending = absoluteParts(initial); current = root; }
  while (pending.length) {
    const part = pending.shift();
    if (!part || part === '.') continue;
    current = assertContained(root, join(current, part));
    let stat;
    try { stat = lstatSync(current); } catch { throw new Error(`Dangling symbolic link destination: ${path}`); }
    checkEntry(stat, current, process.getuid());
    if (stat.isSymbolicLink()) {
      assert.ok(++links <= 40, `Symbolic link cycle or excessive depth: ${path}`);
      const target = linkBytes(current).toString('utf8');
      current = dirname(current);
      if (isAbsolute(target)) { current = root; pending = [...absoluteParts(target), ...pending]; }
      else pending = [...target.split(sep), ...pending];
    } else if (pending.length) assert.ok(stat.isDirectory(), `Non-directory symbolic link destination: ${path}`);
  }
  return bytes;
}

export function directoryDigest(root) {
  const canonical = realpathSync(root);
  const hash = createHash('sha256');
  // Every field has a fixed-width byte length; contents cannot impersonate entries.
  const field = (value) => {
    const bytes = Buffer.isBuffer(value) ? value : Buffer.from(String(value));
    const length = Buffer.alloc(8); length.writeBigUInt64BE(BigInt(bytes.length));
    hash.update(length); hash.update(bytes);
  };
  const visit = (path, name) => {
    const stat = lstatSync(path); checkEntry(stat, name, process.getuid());
    field(name); field(stat.mode & 0o177777);
    if (stat.isSymbolicLink()) {
      field('link'); field(validateLink(canonical, path));
    } else if (stat.isDirectory()) {
      field('directory');
      const names = readdirSync(path, { encoding: 'buffer' }).sort(Buffer.compare);
      field(names.length);
      for (const bytes of names) {
        const child = bytes.toString('utf8');
        assert.ok(Buffer.from(child).equals(bytes), 'Ambiguous non-UTF8 fixture path');
        visit(join(path, child), name ? `${name}/${child}` : child);
      }
    } else { field('file'); field(readFileSync(path)); }
  };
  visit(canonical, '');
  return hash.digest('hex');
}

export function validateFixture({ fixture, platformRoot, expectedLockSha256, uid = process.getuid() }) {
  assert.ok(isAbsolute(fixture), 'Fixture path must be absolute');
  assert.ok(isAbsolute(platformRoot), 'Platform source path must be absolute');
  assert.match(expectedLockSha256, /^[0-9a-f]{64}$/, 'Expected lock SHA-256 must be lowercase hex');
  const realpath = realpathSync(fixture);
  const fixtureStat = lstatSync(realpath);
  assert.ok(fixtureStat.isDirectory(), 'Fixture must be a directory');
  assert.equal(fixtureStat.uid, uid, 'Fixture must be owned by the current account');
  assert.equal(fixtureStat.mode & 0o022, 0, 'Fixture must not be group- or world-writable');
  const platform = realpathSync(platformRoot);
  const manifestPath = join(realpath, 'package.json'); const lockPath = join(realpath, 'package-lock.json');
  assert.ok(lstatSync(manifestPath).isFile(), 'Fixture package.json must be a regular file');
  assert.ok(lstatSync(lockPath).isFile(), 'Fixture package-lock.json must be a regular file');
  const manifest = readFileSync(manifestPath);
  assert.ok(manifest.equals(readFileSync(join(platform, 'package.json'))), 'Fixture manifest does not match platform source');
  const platformLockHash = sha256(readFileSync(join(platform, 'package-lock.json')));
  assert.equal(platformLockHash, expectedLockSha256, 'Platform lockfile SHA-256 mismatch');
  const lockHash = sha256(readFileSync(lockPath));
  assert.equal(lockHash, platformLockHash, 'Fixture lockfile SHA-256 mismatch');
  const digest = directoryDigest(realpath);
  const modules = realpathSync(join(realpath, 'node_modules'));
  assertContained(realpath, modules);
  assert.ok(lstatSync(modules).isDirectory(), 'Fixture node_modules must be a directory');
  admissions.set(realpath, { fixture: realpath, platformRoot: platform, expectedLockSha256, uid });
  return { realpath, lockSha256: lockHash, manifestSha256: sha256(manifest), digest };
}

export function assertFixtureUnchanged(fixture, beforeDigest) {
  const canonical = realpathSync(fixture);
  const options = admissions.get(fixture) ?? admissions.get(canonical);
  if (admissions.has(fixture)) assert.equal(canonical, fixture, 'Admitted fixture canonical path changed');
  const afterDigest = options ? validateFixture(options).digest : directoryDigest(canonical);
  assert.equal(afterDigest, beforeDigest, 'Shared fixture changed during runner execution');
  return afterDigest;
}
