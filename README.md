# Krushi Kavach (कृषी कवच)

A free AI farming companion for Indian farmers, with a premium responsive interface and installable PWA experience.

## Farmer features

- Krushi AI chat powered by the existing Cloudflare Worker and Google Gemini integration.
- Crop-photo upload from gallery and camera capture (camera access requires HTTPS and permission).
- Voice typing and read-aloud where supported by the browser.
- Indian language selection and state/district context.
- Weather search and location-based 3-day forecast using Open-Meteo.
- Farm revenue, cultivation-cost and indicative insurance calculator.
- Indicative crop calendar for common crops.
- Soil and irrigation checklists.
- Official government scheme and market-resource links.
- Browser-local chat history and installable PWA.

## Important limitations

- Chat history and farm preferences are stored in the current browser; there is no account-based cloud sync.
- Weather availability depends on internet connectivity and Open-Meteo.
- Crop calendar entries are broad guidance, not district-specific recommendations.
- Farm calculator outputs are estimates, not official quotations or guarantees.
- AI crop-photo analysis is informational and is not a confirmed diagnosis. Confirm high-risk decisions with a local KVK or qualified agriculture officer.
- The marketplace is informational only; it does not accept orders or payments.
- The app is free for farmers. No advertising, company portal, or monetisation features are included in this release.

## Run locally

Serve the project over localhost (for example, VS Code Live Server). Camera and geolocation features require a secure context such as HTTPS or localhost.

## Deploy on GitHub Pages

1. Upload the frontend files to the root of the repository.
2. In GitHub, open Settings → Pages.
3. Choose Deploy from a branch, branch `main`, folder `/ (root)`.
4. The site will be available at `https://YOUR-USERNAME.github.io/krushi-kavach/`.

## Project structure

- `chat.html` — farmer-facing app interface.
- `app.js` — chat, camera, voice, weather, calculator, calendar and PWA logic.
- `manifest.json` — installable app metadata.
- `sw.js` — service-worker cache and offline shell.
- `worker/` — existing Cloudflare Worker backend (kept unchanged in this UI upgrade).

## Safety

Never commit API keys or `.dev.vars`. Keep the Gemini API key in the Cloudflare Worker secret store. Verify scheme eligibility and deadlines on official government portals. Never use unverified pesticide doses; consult local agriculture experts.

