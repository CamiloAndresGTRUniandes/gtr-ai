import base64
import concurrent.futures
import hashlib
import json
import pathlib
import re
import sys
import tarfile
import tempfile
import urllib.parse
import urllib.request

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect)
lock_path = pathlib.Path(sys.argv[1])
lock = json.loads(lock_path.read_text())
workspace = lock_path.parent


def inspect(item):
    path, lock = item
    record = {"path": path, "version": lock.get("version"), "optional": lock.get("optional", False)}
    try:
        uri = urllib.parse.urlsplit(lock["resolved"])
        if (uri.scheme, uri.netloc) != ("https", "registry.npmjs.org") or uri.query or uri.fragment:
            raise ValueError("Nonapproved tarball origin or URL shape")
        expected_name = lock.get("name", path.rsplit("node_modules/", 1)[-1])
        tags = [t for t in lock.get("integrity", "").split() if t.startswith("sha512-")]
        if len(tags) != 1:
            raise ValueError("Expected exactly one SHA-512 integrity digest")
        sha = hashlib.sha512()
        size = 0
        with opener.open(lock["resolved"], timeout=15) as stream, tempfile.SpooledTemporaryFile(max_size=2_000_000, dir=workspace) as temp:
            while block := stream.read(131072):
                size += len(block)
                if size > 64 * 2**20:
                    raise ValueError("Tarball is larger than the pre-install cap")
                sha.update(block)
                temp.write(block)
            if tags[0] != "sha512-" + base64.b64encode(sha.digest()).decode():
                raise ValueError("SHA-512 mismatch")
            temp.seek(0)
            with tarfile.open(fileobj=temp, mode="r:gz") as archive:
                names = archive.getnames()
                manifests = [m for m in archive.getmembers() if re.fullmatch(r"[^/]+/package\.json", m.name)]
                if len(manifests) != 1 or not manifests[0].isfile() or manifests[0].size > 2**20:
                    raise ValueError("Expected one regular top-level package manifest")
                main = manifests[0]
                prefix = main.name.rsplit("/", 1)[0]
                pkg = json.load(archive.extractfile(main))
                if (pkg.get("name"), pkg.get("version")) != (expected_name, lock["version"]):
                    raise ValueError("Package name or version differs from the lock")
                licenses = [p for p in names if re.fullmatch(re.escape(prefix) + r"/(LICENSE|LICENCE|COPYING|NOTICE)([.-][^/]*)?", p, re.I)]
                declared = pkg.get("license", pkg.get("licenses", lock.get("license")))
                if not declared and not licenses:
                    raise ValueError("Missing declared and bundled license evidence")
                scripts = {k: pkg.get("scripts", {})[k] for k in ("preinstall", "install", "postinstall", "prepare", "prepublish") if k in pkg.get("scripts", {})}
                platforms = {k: pkg[k] for k in ("os", "cpu", "libc") if k in pkg}
                record.update(name=expected_name, integrity="sha512-match", tarball_bytes=size, license=declared, license_files=licenses, engines=pkg.get("engines", {}), platforms=platforms, lifecycle=scripts, binding_gyp=f"{prefix}/binding.gyp" in names, bundled_native=[p for p in names if p.endswith(".node")][:20])
    except Exception as error:
        record["error"] = f"{type(error).__name__}: {error}"
    return record

lock_sha = hashlib.sha256(lock_path.read_bytes()).hexdigest()
accepted = {}
if len(sys.argv) == 4:
    prior = json.loads(pathlib.Path(sys.argv[3]).read_text())
    if prior['lock_sha256'] != lock_sha:
        raise ValueError('Prior result is bound to a different lock')
    accepted = {r['path']: r for r in prior['packages'] if r.get('integrity') == 'sha512-match' and 'error' not in r}
items = [(p, v) for p, v in lock['packages'].items() if p]
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    observed = {r['path']: r for r in pool.map(inspect, [(p, v) for p, v in items if p not in accepted])}
records = [{**accepted, **observed}[p] for p, _ in items]
output = {"lock_sha256": lock_sha, "resolved": len(records), "matched": sum(r.get("integrity") == "sha512-match" for r in records), "tarball_bytes": sum(r.get("tarball_bytes", 0) for r in records), "archives_fetched_this_invocation": len(observed), "errors": [r for r in records if "error" in r], "packages": records}
pathlib.Path(sys.argv[2]).write_text(json.dumps(output, indent=2, sort_keys=True) + "\n")
print(json.dumps({k: output[k] for k in ("lock_sha256", "resolved", "matched", "tarball_bytes", "errors")}, sort_keys=True))
raise SystemExit(bool(output["errors"]))
