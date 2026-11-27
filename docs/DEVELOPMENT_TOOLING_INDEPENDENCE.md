# Development Tooling Independence

**Status: Accepted — permanent engineering principle, approved by the project owner.**

GTR-AI must be buildable, testable, reviewable, and verifiable without a particular development agent, provider account, or receipt system. Exact source revisions, pinned dependencies, standard commands, and evidence are the contract. A framework may help produce that evidence; it is not the authority that makes it valid. This decision does not remove or select any product-runtime dependency.

## How work is accepted

| Gate | Required evidence and owner |
| --- | --- |
| Change definition | Spec-Driven Development: scoped specifications and human phase approvals. Use specialized SDD agents, selective Engram context, and the simplest design that satisfies the spec. |
| Local change | Attributable Git revision, applicable automated tests, and retained raw outcomes (including failures and incomplete checks). |
| Independent source review | A different reviewer checks the exact source, tests, security boundaries, and evidence. The implementation agent is not the only reviewer. |
| Independent runtime reproduction | A separate operator records the source revision, frozen dependency/native identities, environment, commands, limits, streams, and outcomes. A failed or incomplete run stays failed or incomplete. |
| Formal Verify and Archive | Separate human phase approvals. Component-level results neither validate integration nor complete SPK-020. |

Use Ponytail, SOLID, DRY, KISS and YAGNI pragmatically. Keep verifier procedures runnable with pinned standard tools (Git, Node.js, npm, and shell), with no implicit agent-owned inputs or credentials. Explain separately what is enforced by the OS and what is only a procedural control.

## Receipt-driven development disposition

RDD is retired as a project methodology and quality gate. Read-only Gentle AI configuration status for the continuation reported `effective=off` from the global setting. GTR-AI does not bypass, repair, or require a developer's framework policy. The change author did not change that setting.

Prior RDD failures and unresolved dispositions, including the historical T9 START rejection and the earlier unreviewed portability snapshot, remain historical. No receipt was issued or manufactured, no rejection became a pass, and the retirement does not waive independent technical review. Prior Apply findings and their limits stay bound to their original revisions.

No ADR changes status through this record; SPIKE-ADR-01 and SPIKE-ADR-02 remain candidates. The MIT release decision stands; license files, third-party notices, and publication are handled separately.
