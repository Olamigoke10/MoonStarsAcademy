# Moon 'N' Stars Scholars Academy

School website and admissions portal. Next.js (App Router) + TypeScript, with the
backend in the same app: server actions, a service layer, and Postgres via Drizzle.
Work through `PLAN.md` in order and tick items only once their tests pass.

## The rule: test after every change

After adding or changing any feature, attribute, field, style or copy:

1. Add or update a test that would fail without the change.
2. Run `npm run check` (types, lint, unit tests).
3. If it touches a page or a form, run `npm run e2e` and look at the page at 390px and 1280px.
4. Only then tick it in `PLAN.md` and commit. Never skip or weaken a test to get green.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on :3000. No database setup needed (see below) |
| `npm run check` | Typecheck + lint + unit tests |
| `npm run e2e` | Builds, then runs Playwright against a throwaway database |
| `npm run db:generate` | Create a migration after editing `src/server/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` |
| `npm run user -- --email a@b.c --role admin` | Create, promote, or reset the password of a user (reads `USER_PASSWORD`) |

## Architecture

- `src/app/(site)` public pages; `(auth)` login and signup; `portal` parents; `admin` staff.
- `src/server/*.ts` is the service layer: all rules, permissions and queries. Functions take
  `db` first so tests can pass an in-memory database. No Next.js imports in there,
  except `session.ts`.
- `src/actions/*.ts` are thin server actions: check the session, validate with Zod, call a
  service, revalidate. No business rules here.
- `src/lib/validation.ts` holds every Zod schema. `src/content/school.ts` holds every
  school fact (address, phone, class levels). Never hard-code those in a component.
- Games: rules in `src/lib/play` (pure, unit tested), content in `src/content/quiz.ts` and
  `src/content/pictures.ts`, screens in `src/components/play`.
- Database: `DATABASE_URL` set → Postgres. Unset → PGlite (Postgres in-process) in `.data/`.
  Always change the schema through a generated migration.

## Security rules

- Every portal/admin **page and action** calls `requireUser()` / `requireAdmin()` itself.
  A layout check alone is not protection.
- Parents' queries are always filtered by `userId`. Someone else's record is a 404.
- Applications hold children's data: never log it, never put it in a URL, collect no more
  than admissions needs.
- Games never collect names, send answers anywhere or link to other sites. Progress is kept
  only in the browser.
- No secrets or API keys in the repo.

## Design rules

- Cut-paper look: flat fields of marigold, cobalt, tomato and moon-cream with ink text.
  Tokens are at the top of `src/app/globals.css`; use them, add no loose hex values.
- Gabarito for headings, Atkinson Hyperlegible for text. Sentence case.
- The constellation is the signature: stars joined by lines for things that connect or
  progress (hero, achievements, application status). Do not scatter stars as decoration.
- WCAG AA contrast, visible focus, 44px targets, works at 360px, honours reduced motion.
  Forms work without JavaScript.
- Games: a wrong answer is never a loss. Say what to try, never "wrong". Sound is off until
  the child turns it on. Colour is never the only sign of right or wrong.
- Never invent facts, results, testimonials or fees about the school. Ask, or leave it out.
