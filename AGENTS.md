# CLICKME — Project Notes

## Run / verify
- Start dev server: `npm run dev` (Next.js 15, port 3000).
- Typecheck: `npm run typecheck`; production build: `npm run build`.

## Deployment
- Vercel project: `clickme1`, production URL https://workspace-lime-rho.vercel.app (aliased to workspace-lime-rho).
- `npx vercel deploy --prod --token <TOKEN> --yes` from /workspace.
- Supabase env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) must be set in Vercel or `/api/health` reports `supabaseConfigured:false`.
- Supabase project ref: `odkktfzdifklwdoebafi` (CLICKME), URL https://odkktfzdifklwdoebafi.supabase.co. SQL schema applied via Management API (POST /v1/projects/{ref}/database/query).

## Setup (first run)
- Copy `.env.example` → `.env.local` and fill `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Run Supabase SQL in order: `supabase/schema.sql`, `stage-5-community.sql`, `stage-6-free-forever.sql`, `stage-7-production.sql`, `stage-8-enhancements.sql`.
- Without env vars, protected routes (/studio, /gallery, /events, /admin) redirect to /login.

## New features (this session)
- Dark mode (`components/ThemeProvider.tsx`), multi-bahasa ID/EN (`components/LanguageProvider.tsx`, `lib/i18n.ts`), SEO meta + PWA manifest + Vercel Analytics (`app/layout.tsx`, `public/manifest.webmanifest`, `public/icon.svg`).
- Gallery: upload dari galeri HP, pencarian, filter visibilitas, pagination, tombol share (`app/gallery/page.tsx`, `components/ShareButton.tsx`, `components/studio.tsx`).
- Halaman baru: `app/popular/page.tsx` (leaderboard), `app/profile/[id]/page.tsx` (profil publik).
- Event RSVP (`app/events/[id]/page.tsx`, `supabase/stage-8-enhancements.sql`).
- Komentar realtime di community, auto-flag laporan ≥3 via trigger SQL.
- Studio: 36 filter, 24 layout, 52 template cover (`lib/studio-data.ts`, `components/studio.tsx`). Layout kinds: strip/grid/mosaic/polaroid/cinematic.

## Pitfalls
- `lib/supabase/server.ts` and `middleware.ts` cookie callbacks need explicit `{ name; value; options?: CookieOptions }[]` types (TS strict).
- Auth callback (`app/auth/callback/route.ts`): `safeNext` must be computed outside the `if (!error)` block.
