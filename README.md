# Tab Triage

Dump it. Let it sort itself.

Tab Triage is a tiny, dependency-free browser app for capturing whatever's on
your mind — links, tasks, half-formed ideas — and auto-sorting each one into
**Todo**, **Read Later**, or **Idea** based on simple text patterns (URLs,
verbs like "call"/"buy"/"fix", phrases like "what if"/"maybe we", etc.).
Everything is stored locally in the browser via `localStorage`.

## Features

- **Drop it** — type or paste a line and press Enter (or click *Drop it →*)
  to capture and auto-categorize it.
- **Clear my head** — paste multiple lines at once and split them into
  separate items in one go.
- **Re-sort** — click the ↻ button on a card to cycle it to the next
  category if the auto-sort got it wrong.
- **Mark done / delete** — clear cards with ✓ (counts toward your daily
  "cleared" stat) or ✕ (just removes it).
- **Daily stats** — a running count of items captured and cleared today.

## Running locally

No build step or dependencies required. Just open `index.html` in a
browser:

```bash
open index.html
```

Or serve the folder with any static file server, e.g.:

```bash
python3 -m http.server
```

## Files

- `index.html` — page structure
- `style.css` — styling
- `script.js` — capture, categorization, rendering, and storage logic
