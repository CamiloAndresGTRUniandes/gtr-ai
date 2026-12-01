# Third-party notices and attribution

GTR-AI's [MIT License](LICENSE) applies only to project-owned material for which the project holds the necessary rights. The proposed documentation-only snapshot contains **no third-party material**. No third-party licence text or notice is incorporated into it, and separately redistributing dependencies or build outputs is **not cleared**.

## Verified upstream text

The [dependency inventory](docs/changes/oss-01-licensing-and-publication-readiness/DEPENDENCIES.md) links the 224 lock placements, the recorded file hashes for direct packages and the unresolved follow-up. The listed upstream texts were read from archives verified against the locked SHA-512 integrity. That review does not cover every bundled file or compiled output.

| Upstream package | Attribution to retain if redistributing the reviewed material |
|---|---|
| Runtime: `@langchain/core@1.5.1`, `@langchain/langgraph@1.7.5`, `@langchain/langgraph-checkpoint-sqlite@1.1.1`, `better-sqlite3@12.11.1`, `zod@4.6.7` | Each reviewed `package/LICENSE` contains the MIT grant, notice condition and disclaimer. Preserve each package's own copyright and permission notice, using its verified licence file verbatim rather than this repository's notice. This finding does not cover bundled source or native artifacts. |
| Development: `typescript@7.0.2` | The reviewed `package/LICENSE` contains Apache License 2.0 and its redistribution terms. The verified `package/NOTICE.txt` contains upstream attribution. For redistribution, preserve the Apache licence and the applicable upstream notices; apply the source/object-form and modified-file provisions in section 4 as applicable. This is not a review of the optional platform packages. |

## Unresolved material remains excluded

Publisher labels do not establish attribution, licence choices, or distribution rights. Before proposing any third-party source, inventory the actual files and their copyright notices and apply source redistribution obligations to those files. Before proposing a native binary, identify its precise platform artifact and integrity, all linked or bundled components and their applicable terms, including any source, notice or attribution obligations. Do not infer native clearance from a JavaScript wrapper's licence. See the [package-level follow-up](docs/changes/oss-01-licensing-and-publication-readiness/DEPENDENCIES.md#unresolved-follow-up) before widening the allowlist.
