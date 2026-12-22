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
- [ ] Design tokens, header, footer, phone menu
- [ ] Home, About, Admissions, News, Contact
- [ ] Page titles, sitemap, robots, share image, 404

### 4. Parent portal
- [ ] Application form and constellation status tracker
- [ ] Profile and password change

### 5. School office
- [ ] Applications: search, filter, change status with a note to the family
- [ ] Enquiries inbox
- [ ] News: write, publish, unpublish, delete

### 6. Release checks
- [ ] End-to-end tests of every journey, on desktop and phone
- [ ] Automated accessibility checks on every page
- [ ] Run against real Postgres
- [ ] README with deployment steps, CI workflow

## Not in this version

- Email (status updates, password reset): needs an email provider account.
- Online fee payment: needs a payment provider and the school's fee list.
- Document uploads: needs file storage and a retention policy for children's records.
