import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { chmodSync, constants, copyFileSync, lstatSync, mkdtempSync, readFileSync,
  realpathSync, renameSync, rmdirSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';

// COPY targets from the pinned better-sqlite3 node-gyp Make build, not a general allowlist.
const buildPairs = [
  ['better_sqlite3.node', 'obj.target/better_sqlite3.node'],
  ['test_extension.node', 'obj.target/test_extension.node'],
  ['sqlite3.a', 'obj.target/deps/sqlite3.a'],
];
const sameInode = (a, b) => a.dev === b.dev && a.ino === b.ino;
const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex');

function inspect(path) {
  const stat = lstatSync(path, { bigint: true });
  assert.ok(stat.isFile() && realpathSync(path) === path, `Expected a canonical regular file: ${path}`);
  assert.equal(stat.uid, BigInt(process.getuid()), `Unexpected build output owner: ${path}`);
  assert.equal(stat.mode & 0o7022n, 0n, `Unsafe build output mode: ${path}`);
  return stat;
}

// Only use in A1's exclusive private work tree after the bounded build exits.
// This neither relaxes fixture admission nor protects against concurrent mutation by the same UID.
export function materializeBuildOutputs(fixture) {
  assert.ok(isAbsolute(fixture) && realpathSync(fixture) === fixture, 'Expected a canonical fixture');
  const release = join(fixture, 'node_modules/better-sqlite3/build/Release');
  const checked = buildPairs.map(([product, alias]) => {
    const primaryPath = join(release, product);
    const aliasPath = join(release, alias);
    const primary = inspect(primaryPath);
    const secondary = inspect(aliasPath);
    const linked = sameInode(primary, secondary);
    const expected = linked ? 2n : 1n;
    assert.ok(primary.nlink === expected && secondary.nlink === expected, `Unexpected hardlink topology: ${product}`);
    const sha256 = digest(primaryPath);
    assert.equal(digest(aliasPath), sha256, `COPY output bytes differ: ${product}`);
    assert.equal(secondary.mode, primary.mode, `COPY output modes differ: ${product}`);
    return { product, alias, primaryPath, aliasPath, primary, linked, sha256 };
  });

  return checked.map(({ product, alias, primaryPath, aliasPath, primary, linked, sha256 }) => {
    if (linked) {
      // Replace the alias with a new inode; never write into the shared inode.
      const directory = mkdtempSync(join(dirname(aliasPath), '.a1-copy-'));
      const copy = join(directory, 'output');
      copyFileSync(primaryPath, copy, constants.COPYFILE_EXCL);
      chmodSync(copy, Number(primary.mode & 0o777n));
      assert.equal(digest(copy), sha256, `Materialized bytes differ: ${product}`);
      renameSync(copy, aliasPath);
      rmdirSync(directory);
      const finalPrimary = inspect(primaryPath);
      const finalAlias = inspect(aliasPath);
      assert.ok(sameInode(primary, finalPrimary) && !sameInode(finalPrimary, finalAlias) &&
        finalPrimary.nlink === 1n && finalAlias.nlink === 1n, `Unexpected final hardlink topology: ${product}`);
      assert.equal(finalAlias.mode, primary.mode, `Materialized mode differs: ${product}`);
      assert.equal(digest(aliasPath), sha256, `Materialized bytes differ: ${product}`);
    }
    return { product, alias, initialLinks: linked ? 2 : 1, finalLinks: 1, sha256,
      disposition: linked ? 'materialized' : 'already-independent' };
  });
}
