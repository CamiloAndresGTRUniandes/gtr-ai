# Local Apply benchmark — SQLite project-scoped retrieval

**Use:** confirm that both pinned bindings execute the same bounded retrieval workload and retain inspectable timing samples. **Do not use:** select a production binding or predict service latency.

Exact source `fce7476e9ae4dae05dfe8bc26cf9b2e4ab1ec766`. See the [run manifest](../../../evidence/unblock/wsl2/20261126T181141Z-wp03-retrieval-fce7476e/MANIFEST.md), [raw samples and child streams](../../../evidence/unblock/wsl2/20261126T181141Z-wp03-retrieval-fce7476e/revision-green/test.stdout), and [environment, command and timestamps](../../../evidence/unblock/wsl2/20261126T181141Z-wp03-retrieval-fce7476e/revision-green/result.json).

## Workload

- Native WSL2 ext4 on x64, Node 24.22.3, both SQLite engines loaded `sqlite-vec@0.1.9` from the same frozen dependency fixture.
- One file-backed synthetic database per binding; 256 rows, two equal projects, 3-dimensional vectors. Each probe closes and reopens the database before measuring.
- Each binding performs 5 untimed warm-up pairs, then 20 measured pairs of alternating prepared FTS5 and vec0 top-three queries for the same project. Each sample includes JS row materialization and records the expected IDs `[129,130,131]`.
- 80 raw samples total: 20 per binding and query type. The contracts check correctness, sample shape and resource observations; there is no latency threshold.

## Observations from the exact run

| Binding | SQLite | FTS5 median | vec0 median | Probe peak RSS | Database size |
|---|---:|---:|---:|---:|---:|
| `better-sqlite3@12.11.1` | 3.53.2 | 0.0558 ms | 0.0225 ms | 56,612 KiB | 135,168 bytes |
| Node 24.22.3 `node:sqlite` | 3.54.1 | 0.0646 ms | 0.0237 ms | 55,696 KiB | 135,168 bytes |

The full public suite passed 7/7. Wrapper elapsed: 0.28 s; peak RSS: 56,740 KiB. Those wrapper measurements include setup and tests and are not query latencies. Native compilation time and the resource observations for other work packages are reported separately in their manifests.

## Limits and next benchmark

FTS5 and vector nearest-neighbor queries perform different work. Compare bindings only within a query type. SQLite versions and execution order differed; OS cache, load, warm-up biases, and measurement variance were not controlled. No cold-cache, write-heavy, concurrent, long-tail, ingestion, scaling, or cross-platform series was run. The broader Research benchmark plan is not satisfied by this dataset. If the binding decision depends on performance, repeat on representative corpora with controlled order, multiple independent runs, cold/warm series, concurrency, and separately reported distribution summaries and integrity checks.
