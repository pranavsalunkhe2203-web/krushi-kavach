# Krushi Kavach — Farmer app + private admin analytics

## Live farmer app
https://pranavsalunkhe2203-web.github.io/krushi-kavach/

## What is included
- Farmer-facing app: AI chat, camera/gallery, voice typing/read-aloud, weather, calculator, crop calendar, soil checklist, schemes and market-resource links.
- `admin.html`: private admin dashboard protected by a Cloudflare Worker secret.
- Anonymous, optional analytics: users must choose “Allow anonymous analytics”. It records a random browser ID, app opens, feature events, and the state/district they entered. It does **not** record chat text, crop photos, name, phone number, IP address or GPS coordinates.
- D1 schema in `worker/analytics.sql`.

**Important:** Admin counts are consenting browsers, not verified individual farmers. The dashboard cannot prove that each browser belongs to a farmer. A farmer can use multiple devices, and a device can be shared.

## A. Publish the farmer app files to GitHub Pages
Copy these files to the root of your existing GitHub repository, without deleting `.git` or replacing your existing `worker` folder before you back it up:

- `index.html`
- `chat.html`
- `app.js`
- `home.js`
- `sw.js`
- `manifest.json`
- `icon-192.png`
- `icon-512.png`
- `admin.html`

Commit and push the frontend files. The admin page URL will be:
https://pranavsalunkhe2203-web.github.io/krushi-kavach/admin.html

## B. Configure the analytics database and admin access (one-time Cloudflare setup)
The dashboard will show an error until this setup is complete. Run these commands in a terminal from the `worker` folder of this project.

1. Your D1 database is already created. Do not run `wrangler d1 create` again.

2. The supplied `wrangler.toml` is already configured with your database ID and binding. Confirm it matches your Cloudflare D1 database.

3. Create the tables:

   `npx wrangler d1 execute krushi-kavach-analytics --remote --file=analytics.sql`

4. Generate a strong admin token in PowerShell:

   `$adminToken = [Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))`

   Copy the displayed value somewhere private temporarily. Never put it in GitHub or in `admin.html`.

5. Store it as a Cloudflare Worker secret:

   `npx wrangler secret put ADMIN_TOKEN`

   Paste the token when Wrangler prompts you.

6. Deploy the updated Worker from this `worker` folder:

   `npx wrangler deploy`

The existing `GEMINI_API_KEY` Worker secret must remain configured. This update keeps the existing Gemini chat route and adds analytics routes. If Wrangler reports that `GEMINI_API_KEY` is missing, stop and restore the existing key as a Worker secret before testing chat; never paste it into source files.

## C. Open your dashboard
Open `admin.html`, paste the private token you created, and sign in. The token is held only in the current browser tab's session storage and is cleared when you log out or close the tab.

## Privacy and limitations
- Analytics is opt-in. Choosing “No thanks” disables event collection on that browser.
- No exact location is collected. State/district only comes from the profile fields the farmer enters.
- These metrics are approximate product-usage indicators, not registrations, verified farmers, or proof of unique people.
- Do not use analytics counts as a claim of farmer membership without a separate, consent-based verification process.
- Chat history remains in each farmer's browser; there is no account login or cloud chat sync in this release.
