# Contributing to GTR-AI

GTR-AI is an architecture-spike repository, not a production runtime. Keep each contribution scoped to a reviewed change and make clear whether its evidence is synthetic, historical, or independently reproduced.

1. Start from the approved change scope. Do not mix unrelated work, update a dependency pin incidentally, or promote an architecture decision without approval.
2. Use a disposable workspace for experiments. Use synthetic inputs and never run a real provider call or install dependencies without the applicable approval. Do not use implementation fixtures as mutable independent verification inputs.
3. Run focused, deterministic checks. Record the source revision, exact commands, tool versions, exit status, and limitations; retain raw failures privately. Treat independent preparation, admission, component reproduction and integration as different gates.
4. Review the diff for secrets, local paths, archive contents, generated dependencies and private evidence. Keep these out of contributions. Do not write to remote repositories or trigger automation without authorization.
5. Submit only material you are entitled to contribute. Preserve upstream copyright and licence notices and identify any third-party sources for review. A licence declared by this project does not cover third-party work.

## Public contributions

Public contributions are not open. Code of Conduct: **DEFERRED — BEFORE OPENING PUBLIC CONTRIBUTIONS**. Before opening contributions, adopt an appropriate Code of Conduct and identify a responsible moderation contact. Do not treat either as operational today.
