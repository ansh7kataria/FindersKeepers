# FindersKeepers v1.1

FindersKeepers helps people in India discover side gigs, research programmes and competitions, then track the opportunities they want to pursue. Describe what you are looking for in chat or browse the catalogue independently.

## Run the demo

1. Download or clone the repository and open [demo/FindersKeepers.html](demo/FindersKeepers.html) in a desktop browser. No installation, account or API key is required.
2. Try **Only solo hackathons** or **Paid research**. Open a result to see its eligibility notes and organizer link.
3. Save a listing, open **Saved**, and record your application stage or notes. Open **Manage shortlist** to add your own opportunity link or export a backup.

Shortlist entries and notes are stored in your browser. Use the same browser and file location to keep access, or export a backup before moving to another browser or device.

## Build and test

Requires Node.js 24 or later. There are no npm dependencies.

~~~sh
npm run build
npm test
~~~

The build writes the standalone demo to **dist/FindersKeepers.html**. The test suite runs 130 engineering tests and checks that the build reproduces the committed demo. A headless Chrome smoke test covered desktop and mobile layouts, browsing, saving, progress across reloads, backup download and restore, and feed failure. [Test output](TEST-RESULTS.txt)

## Optional local server

Run **npm start** after building and open [127.0.0.1:4317](http://127.0.0.1:4317/). The server binds to loopback. The app runs with its local matcher by default. To enable Groq on Windows, run **setup-groq.ps1** once and use **start.ps1** to launch the server. Groq reranking requires explicit confirmation in the app.

In **Browse**, select **Check contracts** to request public remote listings. A saved Himalayas JSON response can also be imported. Both the Groq and contract integrations were tested with fixtures.

## Catalogue and matching

The catalogue includes dated contests and programme or platform links. The dated contest sources were reviewed on 31 December 2026. Check current availability, eligibility, fees, effort and payout terms at the organizer link. Clear requests for confirmed work, hard time limits or no extra costs lead to an explanation when the available data cannot verify a fit. A platform link alone cannot confirm a vacancy or payout. Expired dated listings disappear from discovery and remain accessible if already saved.

- [Architecture and demo walkthrough](docs/SUBMISSION.md)
- [Catalogue sources](SOURCES.md)
- [Codex development evidence](docs/CODEX-EVIDENCE.md)
- [AI usage](MODEL-USAGE.md)
- [Development milestones](BUILD-LOG.md)
