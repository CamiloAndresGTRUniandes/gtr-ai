import datetime as dt
import hashlib
import json
import os
import pathlib
import resource
import shutil
import subprocess
import sys
import time

root = pathlib.Path(sys.argv[1]).resolve()
source = pathlib.Path(sys.argv[2]).resolve()
verify = json.loads((root / 'logs/preinstall-inventory.json').read_text())
lock_bytes = (root / 'platform/package-lock.json').read_bytes()
if verify['matched'] != verify['resolved'] or verify['errors'] or verify['lock_sha256'] != hashlib.sha256(lock_bytes).hexdigest():
    raise SystemExit('Install denied: verified npm lock does not match the candidate')
if lock_bytes != (source / 'package-lock.json').read_bytes():
    raise SystemExit('Install denied: source lock does not match the verified candidate')
log = root / 'logs'
clean = root / 'clean'
frozen = root / 'frozen'
for copy in (clean, frozen):
    shutil.copytree(source, copy, ignore=shutil.ignore_patterns('node_modules', 'dist'))
home = root / 'home'
environment = {'PATH': '/usr/bin:/bin', 'HOME': str(home), 'XDG_CONFIG_HOME': str(home / 'config'), 'XDG_DATA_HOME': str(home / 'data'), 'XDG_CACHE_HOME': str(home / 'cache'), 'LANG': 'C.UTF-8', 'CI': '1', 'COREPACK_ENABLE_NETWORK': '0'}
base = ['npm', f'--userconfig={home}/user.npmrc', f'--globalconfig={home}/global.npmrc', f'--cache={root}/cache', '--registry=https://registry.npmjs.org/', '--strict-ssl=true', '--allow-git=none', '--allow-file=none', '--allow-directory=none', '--allow-remote=none', '--ignore-scripts', '--engine-strict', '--fetch-timeout=15000', '--fetch-retries=0', '--no-audit', '--no-fund']
namespace = ['unshare', '-Urn', '--']
records = {}


def measure(name, cwd, argv, limit=20, isolate=True):
    if isolate:
        argv = namespace + argv
    cmd = ['timeout', '--kill-after=3s', f'{limit}s', '/usr/bin/time', '-v', '-o', str(log / f'{name}.time.log')] + argv
    start = dt.datetime.now(dt.timezone.utc).isoformat()
    stamp = time.monotonic()
    with (log / f'{name}.stdout.log').open('wb') as out, (log / f'{name}.stderr.log').open('wb') as err:
        check = subprocess.run(cmd, cwd=cwd, env=environment, stdout=out, stderr=err)
    r = check.returncode
    records[name] = {'command': cmd, 'cwd': str(cwd), 'started_utc': start, 'ended_utc': dt.datetime.now(dt.timezone.utc).isoformat(), 'seconds': round(time.monotonic() - stamp, 4), 'exit': r if r >= 0 else None, 'signal': -r if r < 0 else None, 'timed_out': r in (124, 137), 'stdout': f'{name}.stdout.log', 'stderr': f'{name}.stderr.log', 'resources': f'{name}.time.log'}
    print(f'{name}: exit={r}, {records[name]["seconds"]} s', flush=True)
    (log / 'checks.json').write_text(json.dumps(records, indent=2) + '\n')
    return r


a = measure('clean', clean, [*base, 'install'], 65, isolate=False)
b = None
if a == 0:
    b = measure('frozen', frozen, [*base, '--offline', 'ci'], 35)
    records['lock-unchanged'] = {name: (copy / 'package-lock.json').read_bytes() == lock_bytes for name, copy in [('clean', clean), ('frozen', frozen)]}
    (log / 'checks.json').write_text(json.dumps(records, indent=2) + '\n')
if b == 0:
    measure('dependency-tree', frozen, [*base, '--offline', 'ls', '--all', '--json'])
    measure('sbom', frozen, [*base, '--offline', 'sbom', '--sbom-format=cyclonedx'])
    measure('contracts', frozen, [*base, '--offline', 'test'])
    t = measure('typecheck', frozen, [*base, '--offline', 'run', 'typecheck'])
    if t == 0 and measure('build', frozen, [*base, '--offline', 'run', 'build']) == 0:
        measure('smoke', frozen, [*base, '--offline', 'run', 'smoke'])
        measure('smoke-direct', frozen, ['node', 'dist/smoke.js'])
    for key, module in [('zod', 'zod'), ('pi', '@earendil-works/pi-coding-agent'), ('core', '@langchain/core'), ('langgraph', '@langchain/langgraph'), ('saver', '@langchain/langgraph-checkpoint-sqlite'), ('better-sqlite3', 'better-sqlite3'), ('vec', 'sqlite-vec')]:
        measure('esm-' + key, frozen, ['node', '--input-type=module', '-e', 'const id=process.argv[1];console.log("import:start",id);await import(id);console.log("import:ok",id);', module], 16)
    measure('native-builtin-vec', frozen, ['node', '--input-type=module', '-e', 'import { DatabaseSync } from "node:sqlite"; import { load } from "sqlite-vec"; const db = new DatabaseSync(":memory:",{allowExtension:true}); try { load(db); const v=db.prepare("SELECT sqlite_version() AS sqlite, vec_version() AS vec").get(); if(!v.sqlite||!v.vec) throw Error("missing native versions"); console.log(JSON.stringify(v)); } finally { db.close(); }'])
    measure('native-better-sqlite3', frozen, ['node', '--input-type=module', '-e', 'import Database from "better-sqlite3";const db = new Database(":memory:");try{console.log(JSON.stringify(db.prepare("SELECT sqlite_version() AS sqlite").get()));}finally{db.close();}'])
    pnpm = str(frozen / 'node_modules/.bin/pnpm')
    if measure('pnpm-version', frozen, [pnpm, '--version']) == 0:
        first = root / 'pnpm-clean'
        second = root / 'pnpm-frozen'
        fixture = source / 'fixtures/pnpm-workspace'
        shutil.copytree(fixture, first)
        shutil.copytree(fixture, second)
        base_pnpm = [pnpm, '--offline', '--ignore-scripts', '--config.engine-strict=true']
        if measure('pnpm-install', first, [*base_pnpm, 'install']) == 0:
            shutil.copyfile(first / 'pnpm-lock.yaml', second / 'pnpm-lock.yaml')
            if measure('pnpm-frozen', second, [*base_pnpm, 'install', '--frozen-lockfile']) == 0:
                measure('pnpm-synthetic', second, ['node', 'packages/consumer/index.js'])
            records['pnpm-lock-unchanged'] = (first / 'pnpm-lock.yaml').read_bytes() == (second / 'pnpm-lock.yaml').read_bytes()
    (log / 'checks.json').write_text(json.dumps(records, indent=2) + '\n')
measure('audit', root / 'platform', [*base, 'audit', '--json'], 30, isolate=False)
peak = resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss
size = subprocess.check_output(['du', '-sb', str(root)], env=environment, text=True).split()[0]
(log / 'execution-resources.json').write_text(json.dumps({'peak_child_rss_kib': peak, 'scratch_apparent_bytes_at_end': int(size), 'execution_seconds_sum': round(sum(r.get('seconds', 0) for r in records.values() if isinstance(r, dict)), 4)}, indent=2) + '\n')
print(f'platform collector finished: {len(records)} records; individual failures remain in checks.json')
failures = {name: rec.get('exit') for name, rec in records.items() if isinstance(rec, dict) and 'exit' in rec and rec.get('exit') != 0}
print(f'nonzero stages: {json.dumps(failures)}')
raise SystemExit(1 if failures else 0)
