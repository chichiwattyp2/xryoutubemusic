# Spatial Object Recognition • A‑Frame + Vercel AI SDK

An A‑Frame scene that screenshots itself, sends it to a Next.js Route Handler on Vercel using the Vercel AI SDK with an OpenAI vision model, and then spawns interactive labels/panels above matched entities.

## Quick Start

```bash
npm i
npm run dev
```

Create `.env.local` with:

```
OPENAI_API_KEY=sk-...
```

Then deploy to Vercel (import repo, add the env var).

## File Map

- `app/page.tsx` — A‑Frame scene + UI overlay (Stash/iLabs themed).
- `app/api/recognize/route.ts` — POST endpoint that calls OpenAI vision via Vercel AI SDK and returns { items: [...] }.
- `styles/globals.css` — Brand styling variables (colors, typography).
- `public/branding/*` — Simple placeholder logos.

## Notes

- Replace placeholder logos with your official assets.
- Adjust `--brand-*` CSS variables in `styles/globals.css` to match your final brand palette.
- Scene uses simple primitives; replace them with GLTF models as needed.
