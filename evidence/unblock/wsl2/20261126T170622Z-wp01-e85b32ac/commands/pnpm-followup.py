import datetime as dt
import json
import pathlib
import shutil
import subprocess
import sys
import time

root = pathlib.Path(sys.argv[1])
fixture = pathlib.Path(sys.argv[2])
logs = root / 'logs'
pnpm = str(root / 'frozen/node_modules/.bin/pnpm')
home = root / 'home'
base = [pnpm, '--pm-on-fail=ignore']
options = ['--offline', '--ignore-scripts', '--config.engine-strict=true']
env = {'PATH': '/usr/bin:/bin', 'HOME': str(home), 'XDG_CONFIG_HOME': str(home/'config'), 'XDG_CACHE_HOME': str(home/'cache'), 'XDG_DATA_HOME': str(home/'data'), 'LANG': 'C.UTF-8', 'CI': '1', 'COREPACK_ENABLE_NETWORK': '0'}
records = {}


def run(name, cwd, args, expected=None):
    n = 'pnpm-followup-' + name
    prefix = ['timeout', '--kill-after=3s', '10s', '/usr/bin/time', '-v', '-o', str(logs/f'{n}.time.log'), 'unshare', '-Urn', '--']
    utc = dt.datetime.now(dt.timezone.utc).isoformat
    start, tick = utc(), time.monotonic()
    c = subprocess.run(prefix+args, cwd=cwd, env=env, capture_output=True)
    passed = c.returncode == 0 and (expected is None or (c.stdout, c.stderr) == (expected, b''))
    (logs/f'{n}.stdout.log').write_bytes(c.stdout)
    (logs/f'{n}.stderr.log').write_bytes(c.stderr)
    records[n] = {'command': prefix+args, 'cwd': str(cwd), 'started_utc': start, 'ended_utc': utc(), 'seconds': round(time.monotonic()-tick,4), 'exit': c.returncode if c.returncode >= 0 else None, 'signal': -c.returncode if c.returncode < 0 else None, 'timed_out': c.returncode in (124,137), 'assertion': 'PASS' if passed else 'FAIL', 'stdout': f'{n}.stdout.log', 'stderr': f'{n}.stderr.log', 'resources': f'{n}.time.log'}
    (logs/'pnpm-followup.json').write_text(json.dumps(records, indent=2)+'\n')
    print(f'{n}: exit={c.returncode}, exact assertions={passed}, elapsed={records[n]["seconds"]} s', flush=True)
    if not passed:
        print(c.stderr.decode(errors='replace')[:1000], file=sys.stderr)
        raise SystemExit(1)


first = root/'pnpm-clean-followup'
second = root/'pnpm-frozen-followup'
run('version', root/'frozen', base+['--version'], b'12.23.0\n')
for target in (first, second):
    shutil.copytree(fixture, target)
run('clean', first, base+options+['install', '--no-frozen-lockfile'])
sha_bytes = (first/'pnpm-lock.yaml').read_bytes()
shutil.copyfile(first/'pnpm-lock.yaml', second/'pnpm-lock.yaml')
run('frozen', second, base+options+['install', '--frozen-lockfile'])
unchanged = (second/'pnpm-lock.yaml').read_bytes() == sha_bytes
records['pnpm-followup-lock-unchanged'] = unchanged
(logs/'pnpm-followup.json').write_text(json.dumps(records, indent=2)+'\n')
if not unchanged:
    raise SystemExit('Frozen pnpm lock changed')
run('consumer', second, ['node', 'packages/consumer/index.js'], b'workspace: synthetic\n')
