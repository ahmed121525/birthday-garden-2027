# A Garden of Little Things

A romantic, date-aware birthday experience built as a React + Vite single-page application. There is no application backend, database, or server-side letter retrieval. The letters, virtues, dates, and responses live in the frontend source.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

### Preview the complete garden before the dates arrive

In development only, open:

```text
http://localhost:5173/?preview=all
```

This makes all fifteen ordinary tiles and the special tile visible, regardless of the actual date. It does not automatically mark letters as unlocked. The ordinary virtues in `src/data/ordinaryTiles.js` and the special virtue in `src/data/specialTile.js` can be used to test the login flows.

The preview switch is disabled in production builds.

## Where to edit the personal content

All personal content lives in two files. You do not need to edit React components to replace letters or messages.

### `src/data/ordinaryTiles.js`

Contains all fifteen ordinary tiles. For each tile, edit:

- `letter`: the complete letter. Use a blank line between paragraphs.
- `incorrectMessages`: an array of custom responses for wrong attempts. Messages repeat from the beginning after the last one, so ordinary attempts can remain unlimited.

The `virtue` is the password. The virtue and the two loading lines are already drafted. Keep each tile's `id` and `releaseDate` unchanged unless you deliberately want to reset or alter its identity/schedule.

### `src/data/specialTile.js`

Contains the final tile. Edit:

- `letter`: the final letter.
- `incorrectMessages`: exactly five custom responses, one for each failed attempt.

The special virtue/password is `benevolence` (already set); its letter and five incorrect-attempt responses are yours to add. Avoid changing the virtue unless you also want to change the letter heading. The five-attempt lockout is held in memory. Reloading the page resets the failed-attempt lockout, as requested. A correctly unlocked tile is remembered using `localStorage`.

## Calendar and persistence

The ordinary sequence begins on 31 December 2026 and proceeds through 14 January 2027. On a given date, only that day's tile is newly available; earlier tiles remain available only if they were previously unlocked:

- 31 December: 15 days to go
- 1 January: 14 days to go
- ...
- 14 January: 1 day to go

The special tile appears at 23:50 on 14 January 2027. All date checks format the visitor's device clock in `Asia/Kolkata`, regardless of the device's configured timezone. The page checks the clock periodically so the special tile appears without requiring a refresh. As this is a backend-free static site, it cannot verify the device clock against a trusted time server; a deliberately incorrect system clock can shift the reveal time.

Successful unlocks are stored in the visitor's browser with `localStorage`, and remain available after reloads and browser restarts on that same browser/device.

## Security note

This is intentionally a static frontend project. Passwords and letters included in JavaScript are shipped to the browser and can be discovered by someone inspecting the site files or network requests. Browser developer tools cannot be reliably disabled by a website; blocking keyboard shortcuts or the context menu would only be cosmetic and would not protect the content. Do not put genuinely confidential information in the client-side files.

## Build

```bash
npm run validate
npm run build
npm run preview
```

`npm run validate` checks tile counts, unique flowers and colours, responsive layout bounds, and the exact Kolkata-time reveal schedule. The `dist/` directory is a static site and can be deployed to Vercel, Netlify, GitHub Pages, or another static host. No Node.js application server is needed in production.
