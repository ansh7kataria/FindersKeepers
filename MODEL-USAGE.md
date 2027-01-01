# AI usage and engineering provenance

## Development

- Previous work identified by the project owner as Astra: local Git branch `simple-discovery`, commit `2cd5886` (`Split discovery into conversational matching and independent browse with shared saved gigs`). The copied HTML matched the source output by SHA-256. Exact previous model settings were not independently established.
- This release was implemented and reviewed in the active ChatGPT/Codex coding session that the owner selected as GPT-6.2 Sol. Codex read source, preserved a separate copy, made incremental changes, ran builds and tests, examined failure paths, and recorded actual outcomes. No additional model or subagent was claimed to have worked on this release. Reasoning setting was not separately captured.
- Groq was considered only for application inference, not used as an engineering agent. Source model documentation: https://console.groq.com/docs/model/openai/gpt-oss-20b and https://console.groq.com/docs/openai.

## Runtime

1. Local deterministic constraints filter eligibility, no-fee and negative preferences. A trained-on-catalogue multinomial Naive Bayes classifier supports ordering. It is not a general-purpose LLM and does not autonomously transact.
2. Optional server-side Groq reranker uses `openai/gpt-oss-20b` (low reasoning, temperature 0.2, max completion 768 tokens) by default. A 120B option is allowlisted, not benchmarked or recommended as necessary. Only user-approved preference messages and local eligible public catalogue candidates are sent. Notes and keys are not returned to the browser. The output must be a JSON list of at most three unique eligible IDs. No hallucinated IDs are accepted. On failure, the local matcher remains usable.
3. Mocked model tests validate schema, allowed IDs, missing key, failures and request scope. Owner approved one bounded synthetic live test. It did not verify a live response; DNS was unavailable from the executor. No retry or additional inference calls were made. Do not report Groq as live-tested or active production AI.

## Competition preparation

The publicly available GfG activation guide confirms a solo Codex build/test challenge for an everyday problem: https://media.geeksforgeeks.org/auth-dashboard-uploads/main.pdf#page=5. The user's earlier local workshop notes describe OCI and ChatGPT Sites hosting as possible constraints, but the final challenge rubric and submission requirements remain unconfirmed. No publication or submission is authorized by this documentation. Verify eligibility and final requirements before submitting.

## Private release 1.1

GPT-6.3 Astra in Codex reviewed and amended the prior implementation, expanded regression tests and prepared these release files. The revision made no paid model calls and did not access any user API key. Runtime AI configuration and the limitations described above still apply.

## Independent acceptance and packaging

On 31 December 2026, GPT-6.2 Sol independently ran a 24-case simulated business UAT against the shipped v1.1 standalone HTML, wrote results, and hit a usage limit. On 1 January 2027, the coordinating GPT-6.2 session reviewed the run, corrected one invalid status and strengthened the fee-free check, reproducing 16 passes and 8 failures; see uat/UAT-REPORT.md. It also created this local GitHub-ready replica. No new runtime AI calls or private credential access were made. No GitHub push was performed.
