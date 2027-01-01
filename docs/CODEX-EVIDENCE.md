# Codex Evidence Pack — FindersKeepers v1.1

## Project and outcome

FindersKeepers helps people in India discover extra-income opportunities, check constraints and save leads without uploading their private shortlist. A standalone application is available in [the runnable demo](../demo/FindersKeepers.html); it needs no account, library installation or API key. The central design decision is to distinguish a provider directory from a verified opening or payout.

## Eight-stage lifecycle evidence

The following eight-stage mapping links implementation decisions to their evidence and verification.

| Stage | Codex-assisted work and decision | Evidence / result |
| --- | --- | --- |
| 1. Understand | Examined the discovery baseline, narrowed the problem to side-income discovery, eligibility and follow-through instead of a generic job board. | [Problem and demo](SUBMISSION.md); [development milestones](../BUILD-LOG.md). |
| 2. Plan | Chose a no-key, dependency-free standalone path; optional integrations remain separate and require consent. Defined source verification, save/reload, failure and release checks. | [Repository instructions](../AGENTS.md); [run and test](../README.md). |
| 3. Design | Designed distinct Chat and Browse routes, source-linked matching, local shortlist and backup. Hard constraints precede ranking; unavailable evidence is not invented. | [Application](../public/app.mjs), [discovery](../public/discovery.mjs), [tracker](../public/tracker.mjs), [guard](../public/guard.mjs). |
| 4. Build | Implemented catalogue, classifier-assisted discovery, shortlist management, optional loopback server and deterministic fallback. Built single-file HTML and verified its content. | [Build scripts](../build.mjs), [standalone builder](../offline.mjs), [local matcher](../public/model.mjs), [optional reranker](../groq.mjs). |
| 5. Test | Reproduced business cases, added regressions for explicit exclusions, skills, fees and effort limits; tested integration failure and injection handling with fixtures. | [Discovery tests](../discovery.test.mjs), [HTTP tests](../http.test.mjs), [Groq tests](../groq.test.mjs); 130 engineering tests passed from fresh extraction. |
| 6. Review | Identified eight business acceptance failures in an earlier simulated-DOM run (16/24 passed); fixed and retested the same synthetic suite (24/24 passed). Reviewed the actual release and assets. | [Test results](../TEST-RESULTS.txt); [milestones](../BUILD-LOG.md). These are recorded synthetic scenario results, not independent live user research. |
| 7. Release | Verified Chromium smoke checks (local launch, filtering, saved progress and reload, backup, mobile and blocked-network fallback); compared archive bytes with the committed source. | [Browser test](../scripts/browser-test.mjs), [artifact validation](../scripts/validate-artifact.mjs), [demo hash check](../scripts/verify-demo.mjs). Runnable release is local; no live hosting claimed. |
| 8. Automate | Codified checks as a repeatable npm test command and CI workflow on push, PR and manual dispatch; no paid provider calls in default tests. | [Package commands](../package.json), [GitHub Actions definition](../.github/workflows/verify.yml). The public tag run passed; see the post-release review below. |

## Capability use and fit

- Repository guidance: AGENTS.md constrains edits, validation, privacy and model-call scope.
- Shell-based implementation and review: inspect code, revise source, run builds and tests; verify a clean extraction instead of relying on a working directory.
- Git history and reproducible packaging: development milestones and independently verified reproducible release.
- Adversarial and user-facing checks: synthetic hard constraint and malformed-input tests; separate headless browser smoke testing. No autonomous third-party submissions, paid calls or private data transfer.

## Model and reasoning-effort discipline

The development records attribute the initial implementation and acceptance review to **GPT-6.2 Sol**, and the v1.1 review and revisions to **GPT-6.3 Astra**. The initial discovery baseline is also attributed to Astra in MODEL-USAGE.md. The observed division was implementation and broad acceptance versus focused critical review and regression repair. Historical exact reasoning-effort settings, per-call logs and final packaging model settings are unavailable; no settings, token costs or hidden reasoning are reconstructed. Deterministic build, tests, archive verification and hashing do not require runtime LLM inference.

Runtime AI is distinct from Codex assistance: the default matcher is deterministic filtering and classifier-assisted ordering. Optional consent-gated Groq reranking defaults to openai/gpt-oss-20b, low reasoning, temperature 0.2 and 768 completion tokens; fixture tests validate request scope and fallback. Live Groq inference and live contract retrieval were not exercised during final verification. [Model usage](../MODEL-USAGE.md).

## Judging criteria and supporting evidence

| Criterion | Points available | Where to review |
| --- | ---: | --- |
| Lifecycle coverage and depth | 30 | Eight-stage evidence above; linked artifacts. |
| Codex capability use and fit | 25 | Repository guidance, actual development and repeatable shell/Git checks. |
| Model and reasoning-effort discipline | 20 | Known model assignments, runtime settings and explicitly unknown historical detail. |
| Working result and engineering craft | 15 | Runnable demo, acceptance results, automated tests and reproducible build. |
| Problem worth solving and originality | 10 | Problem framing, local-first privacy and exclusion-aware matching; no claim of market novelty without research. |

## Limitations

Catalogue review dates show inspection, not guaranteed openings or payouts. Unknown eligibility, effort or fees are not treated as verified. A shortlist lives in browser storage and can be backed up as JSON; there is no online account or cloud database in this release. The 24-case simulated acceptance suite is separate from the real-browser smoke test. No production deployment is claimed; the public CI result is documented below.
## Organizer crosswalk and post-release review (1 January 2027)

The earlier table records development milestones and uses Design and Release as labels. For the organizer's eight stages: Understand, Plan (including Design), Build, Test and Review are evidenced above; Document is represented by the README, BUILD-LOG, MODEL-USAGE, AGENTS and this pack; Ship is the runnable v1.1.0 release; Automate is the test and CI workflow. This crosswalk does not invent missing historical logs.

Repository: https://github.com/ansh7kataria/FindersKeepers. Runnable release: https://github.com/ansh7kataria/FindersKeepers/releases/tag/v1.1.0. The release is pinned to commit c431575. This documentation update is subsequent to that release and does not alter its code or ZIP.

The public GitHub Actions tag run at c431575 completed successfully: its log reported 130 tests passed, zero failed, artifact validation and demo hash verification. The v1.1.0 release documentation predates this run; this main-branch evidence update records it. The checks are automated and offline/loopback; they are not independent real-user research.

A manual review of the extracted standalone demo on 1 January 2027 exercised exclusions, refusal of guaranteed-work claims, relaxed constraints, browse filters, save and reload, notes, manual links, export and import. The included catalogue remained usable when a live Himalayas refresh failed. An invalid HTTP link was rejected, but the feedback toast appeared blurred behind the modal. One AI Quiz source was checked. These are limited spot checks, not guarantees of current openings, payment or complete source coverage.

The broader idea is continuous, personalized earning-opportunity discovery. This release is a narrower local-first prototype with curated leads and unverified provider availability; it does not establish continuous autonomous discovery. Live Groq inference and live contract retrieval were not exercised in final verification. Historical per-call token logs and exact reasoning settings are unavailable rather than reconstructed.
