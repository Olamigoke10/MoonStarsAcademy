# Moon 'N' Stars Scholars Academy

The school's website, with online admissions for families and an office for staff.

- **Families** create an account, apply for each child and follow every step.
- **Staff** review applications, write notes to families, answer enquiries and publish news.

Built with Next.js, TypeScript and Postgres. See `CLAUDE.md` for how the code is organised
and `PLAN.md` for what is done and what comes next.

## Run it

Needs Node 22 or newer. No database setup: a built-in one is created in `.data/`.

```bash
npm install
```

Create a staff account (do this while the site is not running):

```bash
USER_PASSWORD="choose a long password" npm run user -- --email office@example.com --role admin
```

```bash
npm run dev
```

Open http://localhost:3000. Staff and families both sign in at `/login`.

## Test it

```bash
npm run check
```

```bash
npx playwright install chromium
```

```bash
npm run e2e
```

## Put it online

Any Node host works; Vercel with a Neon or Supabase Postgres is the simplest.

1. Create a Postgres database and set `DATABASE_URL` and `SITE_URL` (see `.env.example`).
2. Create the tables: `DATABASE_URL=... npm run db:migrate`. Repeat after any update that adds a file to `drizzle/`.
3. Create the staff account with `DATABASE_URL` set, as above.
4. Deploy. `/api/health` returns 200 when the site can reach its database.

The host must set `x-forwarded-for` itself (Vercel does), because the limits on sign-in
attempts and enquiries rely on it.

To reset a forgotten password, run the `npm run user` command again for that email with
the same role (`parent` or `admin`). It also signs them out everywhere.
