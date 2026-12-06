# Fika Break

A weekly 20-minute coffee with people you haven't met yet. Toronto pilot, King & Bay.
Next.js 16 + Tailwind + Supabase. See `CLAUDE.md` for the brief, decisions and data model.

## Run it locally

Needs Node 22+ and Docker.

```bash
npm install
npx supabase start       # local Postgres, Auth and a test inbox (Mailpit)
npx supabase db reset    # apply supabase/migrations
cp .env.example .env.local
```

Fill `.env.local` with the URL and keys from `npx supabase status`, then:

```bash
npm run seed             # 40 fake members, 2 placeholder cafés, 1 test season
npm run dev
```

- Sign up at http://localhost:3000/login. The magic-link email lands in Mailpit at http://127.0.0.1:54324.
- Sign in as a seeded member without email: `npm run seed -- link member01@example.com`
- Make yourself an admin (after signing in once): `npm run seed -- admin you@example.com`
- Remove test data: `npm run seed -- reset`
- After a schema change: `npm run db:types`

## Hosted Supabase + Vercel

1. Create a Supabase project and run the migration (`npx supabase link` then `npx supabase db push`).
2. Auth → URL Configuration: set Site URL to your Vercel URL and add `https://<your-domain>/**` to redirect URLs.
3. Auth → Email Templates → Magic Link *and* Confirm signup: paste `supabase/templates/magic_link.html`.
   It links to `/auth/confirm?token_hash=…`, which works even when the email opens in a different browser.
4. Vercel env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`.
   Don't put `SUPABASE_SECRET_KEY` on Vercel yet; nothing in the app needs it.
5. Supabase's built-in email sender is rate-limited; set up custom SMTP (e.g. Resend) before inviting 40 people.
