# AI Interior Design Assistant

Upload a photo of a room, pick a style, and get a full design plan grounded in that actual room — not a generic mood board.

```
Upload: living-room.jpg
Style: Scandinavian

→ Concept: a 2-4 sentence direction referencing your room's real
  layout, windows, and existing furniture worth keeping

Color palette:  Warm Sand #D8C3A5 · Charcoal #2E2A26 · Sage #A9B7A0 ...

Furniture:
  Boucle accent chair — 75 x 80 x 85 cm — oak frame, boucle upholstery
  Live-edge coffee table — 120 x 60 x 40 cm — solid walnut
  ...

Materials: light oak flooring, linen curtains, wool area rug
Lighting: warm 2700K floor lamp by the reading chair, ...
```

Every furniture suggestion gets a "Shop similar" link — a Google Shopping search built from a generic search phrase (e.g. "boucle accent chair oak frame"), never a fabricated link to a specific product that may not exist.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS + the Anthropic API (Claude's vision input, forced tool-use for structured output).

## Running it locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000), upload a room photo, pick a style, and generate.

### Environment variables

Copy `.env.example` to `.env.local`:

| Variable | Required | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Powers the design generation. Get one at [console.anthropic.com](https://console.anthropic.com/). |

## How it's structured

```
src/
  app/
    api/design/route.ts   # POST endpoint: validates the upload, calls the design generator
    page.tsx                # UI: photo upload, style picker, notes, results
  lib/
    design.ts                 # sends the photo to Claude, forces structured tool-use output
    types.ts                    # shared types + the style option list
```

## Notes

- Claude reads the uploaded photo directly (vision input) — furniture suggestions are sized and positioned against what's actually in the room, not generic advice for "a living room."
- Nothing is stored server-side; the image is base64-encoded in the browser, sent once for generation, and the result lives only in that page session.
- Images are capped at 5MB.
- Shopping links are always generated search-query URLs built by the app itself, not AI-generated product links — so nothing points at a product that doesn't exist.
