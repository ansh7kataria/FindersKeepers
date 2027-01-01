# FindersKeepers repository instructions

- Use Node.js 24 or later. The app and tests have no npm dependencies.
- Make changes in the source modules. For catalogue work, record the public source, review date and any known limits. Keep high-confidence eligibility separate from unverified provider claims.
- Build with npm run build. After an intentional standalone change, copy dist/FindersKeepers.html to demo/FindersKeepers.html and update the expected SHA-256 in scripts/verify-demo.mjs.
- Run npm test. For UI or release changes, also run node scripts/browser-test.mjs with a disposable Chromium profile. Set CHROME_PATH if the browser is installed elsewhere.
- Use synthetic fixtures and leave live provider calls opt-in. Keep credentials, real shortlists, browser profiles and raw acceptance transcripts outside the repository.
