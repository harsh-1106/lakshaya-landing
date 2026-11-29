# lakshaya-landing

Public website and alumni portal for **Lakshaya International School, Ahmedabad**, built with Next.js (App Router).
Every page is pre-rendered to static HTML at build time, with its own `<title>`, description, canonical URL
and a generated `sitemap.xml`.

## The three repos

| Repo | What | Local URL |
|---|---|---|
| **lakshaya-landing** (this) | Website + alumni portal (Next.js) | http://localhost:5173 |
| [lakshaya-school](https://github.com/harsh-1106/lakshaya-school) | Result portal + admin console (Vite + React) | http://localhost:5174 |
| [Lakshya-backend](https://github.com/harsh-1106/Lakshya-backend) | API used by both (FastAPI) | http://localhost:8000 |

Enquiries, alumni registrations and RSVPs made here are saved through Lakshya-backend, so they appear in
the admin console immediately. Easiest way to run everything: `run_local.bat` in lakshaya-school.

## Run this app alone

```bash
npm install
npm run dev        # http://localhost:5173  (start Lakshya-backend on :8000 for live data)
npm run build      # production build (pre-renders every page)
npm start          # serve the production build on :5173
```

Without the backend the site still works: forms are kept in the browser and sent once the API is reachable.

## Configuration

Copy `.env.example` to `.env.local`.

| Variable | Default | Purpose |
|---|---|---|
| `BACKEND_URL` | `http://127.0.0.1:8000` | Where `/api/*` and `/docs` are proxied (server side) |
| `NEXT_PUBLIC_API_URL` | – | Call the API directly from the browser instead of the proxy |
| `NEXT_PUBLIC_PORTAL_URL` | `http://localhost:5174/` | lakshaya-school app, for "Result Portal" / "Staff login" links |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:5173` | Public address, used for canonical URLs and the sitemap |

## Code layout

```
src/app/                Next.js routes: one catch-all route pre-renders every site page
src/site/               Pages, components and styles of the website
src/site/router.tsx     usePath / Link / navigate on top of next/navigation
src/site/paths.ts       Every public URL + its title/description
src/site/data/          Site content (plain data)
src/services/  src/types/   SHARED with lakshaya-school (see below)
```

### Shared code

`src/services/dataService.ts`, `src/services/useDataSync.ts` and `src/types/index.ts` are identical copies of
the files in lakshaya-school. **Edit them there**, then run `npm run sync:shared` in lakshaya-school to copy
them here (`npm run sync:shared -- --check` reports drift).

Old `lakshayaschool.com/*.aspx` links are forwarded to their new pages.
