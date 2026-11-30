# Dependency licence inventory

[DEPENDENCY_LICENSES.tsv](DEPENDENCY_LICENSES.tsv) records all 224 non-root entries in the platform npm lock: 7 direct runtime, 3 direct dev, and 214 transitive placements. A name/version may appear at several lock paths. It includes optional, cross-platform and install-script-flagged entries; inclusion in the lock is not evidence that an entry was installed. No pins, dependency integrity fields, platform selectors or publisher licence declarations changed in OSS-01.

For each direct entry, the [archive evidence table](DIRECT_LICENSE_EVIDENCE.tsv) records whether the original cached archive matched the lock's SHA-512 integrity and hashes of regular files named `LICENSE*`, `LICENCE*`, `COPYING*` and `NOTICE*` immediately below `package/`. This pass did not install or extract archives to disk. `not-observed` means no matching file **at that location**; it does not mean an archive is unrestricted or contains no applicable text. The table records the TypeScript `NOTICE.txt` as a known attribution input. No notice has been reissued for a third-party artifact.

## Review still required before redistribution

- Use the actual licence and notice files for any bytes proposed for redistribution, including bundled components and native SQLite and vec code. Inspect nonstandard paths for packages without a matching root file. Check notice text and required attribution, not just its hash.
- Resolve dual options before redistributing. In particular, inventory entries such as `MIT OR Apache` and `(BSD-2-Clause OR MIT OR Apache-2.0)` are recorded as supplied, not normalized to an SPDX determination. Verify that the offered options and obligations match the archived artifact. Do not select a licence for upstream authors.
- The three pnpm fixture manifests refer only to the project-owned workspace value package (`workspace:*`); they declare no third-party package dependency. The pinned workspace tool `pnpm@12.23.0` is present in the npm inventory as a dev tool. The npm smoke CLI declares no package dependencies. Historical fixture manifests, captured locks and archives are excluded from the publication scope and untouched.

The inventory is a review input, not legal clearance or a current A1 SBOM. No third-party archive, package cache, generated native file or bundled dependency is proposed for publication. See [Third-party notices](../../../THIRD_PARTY_NOTICES.md) for the release gate.
