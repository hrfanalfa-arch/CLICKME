# CLICKME — Project Notes

## Run / verify
- Start dev server: `npm run dev` (Next.js 15, port 3000).
- Typecheck: `npm run typecheck`; production build: `npm run build`.

## Setup (first run)
- Copy `.env.example` → `.env.local` and fill `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Run Supabase SQL in order: `supabase/schema.sql`, `stage-5-community.sql`, `stage-6-free-forever.sql`, `stage-7-production.sql`.
- Without env vars, protected routes (/studio, /gallery, /events, /admin) redirect to /login.

## Pitfalls
- `lib/supabase/server.ts` and `middleware.ts` cookie callbacks need explicit `{ name; value; options?: CookieOptions }[]` types (TS strict).
- Auth callback (`app/auth/callback/route.ts`): `safeNext` must be computed outside the `if (!error)` block.
