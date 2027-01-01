# FindersKeepers — Find your next extra.

A private opportunity discovery and tracking tool for people in India. It combines conversational recommendations with independent browsing, a persistent shortlist, deadlines and application notes.

## Explore the working release

1. Download or clone the repository and open [demo/FindersKeepers.html](demo/FindersKeepers.html) directly in a desktop browser. No install, account or API key is needed.
2. Try **Only solo hackathons**, **Remote, no upfront fees**, or **Paid research**.
3. Open a listing, verify the organizer's source, save it and record your progress. Browse independently or export a private backup.
4. To build from source with Node.js 24+, run `npm run build` and open `dist/FindersKeepers.html`. No npm packages are installed.

## Submission evidence

| Evidence | File |
|---|---|
| Development and runtime model disclosure | [MODEL-USAGE.md](MODEL-USAGE.md) |
| Build milestones and actual work | [BUILD-LOG.md](BUILD-LOG.md) |
| Catalogue sources and limitations | [SOURCES.md](SOURCES.md) |
| Engineering test output | [TEST-RESULTS.txt](TEST-RESULTS.txt) |
| Independent business UAT | [uat/UAT-REPORT.md](uat/UAT-REPORT.md) |
| Reproducible UAT results | [uat/UAT-RESULTS.jsonl](uat/UAT-RESULTS.jsonl) |
| Architecture and demo walk-through | [docs/SUBMISSION.md](docs/SUBMISSION.md) |

**Status:** tested private release v1.1. 124 engineering tests passed in the release build. The reviewed business UAT passed 16 of 24 checks. Public production sign-off is withheld; see the UAT report. No actual earnings, live Groq response, fully live contract discovery, multi-user hosting, or real-browser acceptance are claimed.

---

Find extra earning opportunities in India, either by chatting with the local matcher or browsing independently. Save opportunities, track progress, add your own source links, and export a portable shortlist backup. No account, subscription or investment is required to use the tool.

## Start here

**Zero installation:** open `dist/FindersKeepers.html` (or the separately delivered `FindersKeepers-1.1.html`) in your browser. Use the same browser and location to retain your shortlist. Export a backup before moving browsers or files. Local storage behavior for file URLs can differ between browsers.

Try this: **"Remote hackathons and competitions, no upfront fee"**. Open a result, check its source, save it, then open Saved and record your application progress. Use Browse independently to see the catalogue. Add any opportunity link through Saved → Manage shortlist. User-added sources are marked unverified.

## Upgrade and use

- If you used the original HTML, open that copy in the same browser and choose Saved → Manage shortlist → Export backup. In the new copy use Saved → Manage shortlist → Import backup. Existing entries on the receiving device keep their status and notes. Only missing items are added. Keep backups private.
- Ask for “only solo hackathons”, “remote, no upfront fees”, or “paid research”. In chat, expand the top three to see up to 12 matches. A solo restriction uses explicit contest eligibility. AI research permission is distinct from allowing AI to produce a final entry. Check each source.
- Browse gigs → Check contracts → Check now requests public contract data. If the feed cannot be reached, open Load a saved response instead to choose a Himalayas JSON file. The app examines up to 2,000 jobs in a 3 MB file and shows at most 16 distinct matches. Imported entries remain unverified. Save individual entries to retain them. A failed refresh retains unexpired results.
- This release contains 20 catalogue entries as of 31 December 2026, including 5 dated contests and 15 programme or platform links. The dated entries expire. Programme links do not establish a current opening. Live integration tests were unavailable.

## For developers / local server edition

Requires Node.js 24; no npm packages. From the source directory:

```powershell
node build.mjs
node offline.mjs
node preview.mjs
```

Open `http://127.0.0.1:4317/`. The server binds only to loopback. Stop it with Ctrl+C. No key is required for local matching. For Groq on Windows, run `setup-groq.ps1` once, then `start.ps1` to load the user-bound encrypted credential; no secret belongs in Git. The optional **Refine with AI** action requires explicit confirmation in the UI and only ranks candidates that pass the local filter. The default model is `openai/gpt-oss-20b`; `FK_GROQ_MODEL=openai/gpt-oss-120b` is an opt-in alternative. No calls happen automatically.

**Test** (rebuild first):

```powershell
node --test discovery.test.mjs test.mjs lab.test.mjs release.test.mjs groq.test.mjs http.test.mjs
node scripts/validate-artifact.mjs
```

The `scripts/groq-live-check.mjs` command is opt-in and makes one small real request if a Groq key is already loaded. It may consume your quota. The automated suite uses fixtures and sends no inference requests. Optional clean-profile Chromium test in `scripts/browser-test.mjs` was not executable in this restricted desktop environment; actual visual acceptance remains for a user-run check.

## Scope and trust

- Five dated competitions and a paid-research programme were source-reviewed on 31 Dec 2026; the previous catalogue includes provider programmes and job boards, not confirmed available work. Rewards are not earnings forecasts. Confirm current terms with the original organizer before entering. Expired dated events automatically leave discovery and remain visible if saved.
- Live remote-contract retrieval is opt-in and falls back gracefully. The integration is fixture-tested, not live-verified here. Programmes continue to work offline.
- Local browser storage holds shortlist and notes. Backups may contain private data: do not publish them. No sign-ups, applications, payments, or auto-investment are performed. Contest AI-use restrictions are prominently disclosed.
- Optional Groq request is consent-gated, candidate-limited, timeout-bounded and model output is validated. The live check could not be verified from this executor (DNS unavailable); local matching remains available.
- This is a **local/private release**, not a hosted multi-user service. The original hosting manifest was deliberately excluded. No cloud database, public deployment, or competition submission has been completed. Earlier workshop notes mention OCI and ChatGPT Sites; confirm the final rubric before making a competition deployment.

For evidence see `BUILD-LOG.md`, `SOURCES.md` and `MODEL-USAGE.md`.
