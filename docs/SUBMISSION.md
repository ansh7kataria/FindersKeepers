# Suggested submission walk-through

## Problem
People looking for income beyond their main occupation must search across disparate providers, check eligibility, identify hidden conditions and keep track of promising options. FindersKeepers provides a small catalogue, a natural-language preference interface, independent browsing and a private tracker.

## Architecture
- Standalone browser: pre-reviewed public catalogue and an offline deterministic filter plus a small trained-on-catalogue classifier. Local storage holds progress and notes. No account is required.
- Optional local Node.js server: static application and opt-in public contract feed; optional consent-gated Groq reranking using only user-approved preferences and public candidate metadata. The server binds to 127.0.0.1. Nothing is configured for public hosting.
- Source URL remains the authority. Expired dated opportunities are hidden from discovery while retained in saved items. Backups import missing entries without overwriting existing progress.

## Two-minute demo
1. Open the tracked HTML in demo/ and ask "only solo hackathons". Inspect the resulting HACKAXIOS source and conditions.
2. Ask "only competitions that allow AI". Inspect the Skillinf rules (research and idea development only).
3. Browse all, search Power BI, open an opportunity, and save it.
4. Update its status and add a synthetic note. Export a backup and reimport once; duplicate items should not appear.
5. Show the test and UAT evidence. Discuss the limits of natural-language matching, source availability and current fees. Do not assert that a prize, job, or income has been earned.

All examples are public-source references and test inputs. Catalogue dates are 31 December 2026 and must be checked against source before use. Contest rules may change.

## Pre-publication checklist
- Confirm organizer's submission deadline, eligibility, permitted AI workflows, public/private repository visibility and any hosting or demo-video requirements. Official activation guide: https://media.geeksforgeeks.org/auth-dashboard-uploads/main.pdf#page=5. Complete final requirements have not been verified.
- Confirm the owner accepts source and image distribution terms. No public license is assigned in this local copy.
- Review tracked files and Git history. Never include an API key, user shortlist export, real client/employer data or private browser storage.
- Keep a clear distinction between offline functionality, simulated UAT, fixture-based integrations and unverified production behavior.
- Choose a public or private GitHub repository only after the owner explicitly approves publishing. Running the CI workflow after push would execute tests only, not deploy.
