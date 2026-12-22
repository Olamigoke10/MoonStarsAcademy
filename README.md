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

On Vercel, with a Neon database:

1. In Vercel, choose **Add New, Project**, import this repository and deploy. The first
   deployment has no database yet, so signing in will not work until step 3.
2. In the project, open **Storage**, create a **Neon** database in Frankfurt and connect it
   to the project. This sets `DATABASE_URL` for you.
3. Redeploy from the **Deployments** tab. Each production build updates the database tables
   by itself. `/api/health` should now show `{"ok":true}`.
4. Make yourself staff: create an account at `/signup`, then run this in Neon's SQL editor
   and open `/admin`:

```sql
update users set role = 'admin' where email = 'you@example.com';
```

With your own domain, set `SITE_URL` to it and redeploy.

On another Node host, set `DATABASE_URL` and `SITE_URL`, and run `npm run db:migrate`
before starting each new version.

The host must set `x-forwarded-for` itself (Vercel does), because the limits on sign-in
attempts and enquiries rely on it.

To reset a forgotten password, run the `npm run user` command again for that email with
the same role (`parent` or `admin`). It also signs them out everywhere.
