# Plan

Turn the static mock-up into a real school website with working admissions.

## What was there

| Found | Problem |
| --- | --- |
| `login.html`, `signup.html` | Submit was a link; nobody was ever signed in, nothing was saved |
| `user/user.html` | Template page for "John Doe", San Francisco |
| Contact section | No form; two different emails; the map showed New York |
| `index.html` | Google Maps API key committed in public |
| Everywhere | Titles all "Document", spelling errors, script errors, no phone menu that stays open |

## Who it is for

- **Families**: decide on the school, apply, and see where the application stands.
- **School office**: process applications, answer enquiries, publish news.

## Phases

Each phase ends with passing tests and its own commit.

### 1. Foundation
- [x] Next.js, TypeScript, lint, Vitest, Playwright
- [x] Database schema and first migration
- [x] Remove the old static pages (they stay in git history)

### 2. Backend
- [x] Accounts: signup, login, logout, hashed passwords, revocable sessions
- [x] Rate limits on login, signup and enquiries
- [x] Applications: submit, list, withdraw, status history
- [x] Enquiries and news
- [x] Staff permissions, plus a command to create a staff account
- [x] Unit tests for all of it

### 3. Public site
- [x] Design tokens, header, footer, phone menu
- [x] Home, About, Admissions, News, Contact
- [x] Page titles, sitemap, robots, share image, 404

### 4. Parent portal
- [x] Application form and constellation status tracker
- [x] Profile and password change

### 5. School office
- [x] Applications: search, filter, change status with a note to the family
- [x] Enquiries inbox
- [x] News: write, publish, unpublish, delete

### 6. Release checks
- [x] End-to-end tests of every journey, on desktop and phone
- [x] Automated accessibility checks on every page
- [x] Run against real Postgres
- [x] README with deployment steps, CI workflow

### 7. Play: games for children
Open to everyone. No sign-in, names, adverts, chat or public scores. Progress stays on the
child's own device. Needs no database.
- [x] Game rules and content, with every fact and picture checked by tests
- [x] Star Joiner: join stars in order to reveal a picture, at three levels
- [x] Star Quiz: rounds of 8 questions in five topics, for younger and older pupils
- [x] Play page, menu link, sitemap
- [x] End-to-end and accessibility tests, by touch and by keyboard

### 8. Play: later
- [ ] Memory Match and Word Builder, and a certificate to print
- [ ] Staff add quiz questions from the school office (needs the database)
- [ ] Class Challenge: classes earn stars together, with no children's names

## To confirm with the school

- Quiz questions in `src/content/quiz.ts`: a teacher should read them before launch.

- Class list (Nursery 1 to SSS 3) in `src/content/school.ts`: the old site named no classes.
- Whether every child sits an assessment: the steps shown to families say so.
- Email address: the old site gave two. The site uses info@moonstarsacademy.com.

## Not in this version

- Email (status updates, password reset): needs an email provider account.
- Online fee payment: needs a payment provider and the school's fee list.
- Document uploads: needs file storage and a retention policy for children's records.
