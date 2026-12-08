# Puzzle to Path

A step-by-step guide for families navigating an autism diagnosis: screening, state programs, insurance, therapy and school. Arizona first, built to add more states.

Built with [Astro](https://astro.build) as a static site. No database and no server: it deploys free on Vercel.

## Run it locally

You need Node.js 22 or newer.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # builds the site into dist/
npm run preview    # serves the built site
npm run check-data # flags listings and guides not checked in 6 months
```

## Deploy on Vercel

1. Push this folder to a new GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Vercel detects Astro automatically. Keep the defaults (build command `npm run build`, output `dist`) and deploy.
4. Add your domain under **Settings → Domains**, then update `site` in `astro.config.mjs`.

Every push to `main` redeploys. Pull requests get their own preview link.

## Where things live

| What | Where | How to edit |
|---|---|---|
| Guide pages (roadmap steps, IEP guide, hard days…) | `src/content/guides/az/*.md` | Plain Markdown. Front matter sets the title, step number and review date. |
| Directory of organizations | `src/data/az/directory.json` | One entry per organization: `categories` (Diagnosis, ABA therapy, Family support, State program, School), `regions` (phx, tuc, north, rural), `ages`, `insurance`, `source`, and `familyPick` for a short note on places your family used. Update `lastVerified` whenever you call to confirm. |
| Program table (AzEIP, DDD, AHCCCS…) | `src/data/az/programs.json` | One entry per program. |
| Community events | `src/content/events/az/*.md` | One Markdown file per event. See "Adding a community event" below. |
| Glossary | `src/data/glossary.json` | `"TERM": "definition"`. Terms are underlined automatically on guide pages. |
| Quiz logic | `src/components/Quiz.astro` | The `build()` function turns answers into steps. |
| Letter templates | `src/pages/tools/letters.astro` | Text lives in the `T` object. |
| Colours and fonts | `src/styles/global.css` | CSS variables at the top. Dark mode is built in. |
| Logo | `src/components/Logo.astro`, `public/favicon.svg` | Gold infinity loop that runs on into a path. |

### Adding a community event

Create one file per event in `src/content/events/az/`, named something like `2027-02-gilbert-sensory-swim.md`:

```yaml
---
title: Sensory-friendly swim night
city: Gilbert              # shows in the city filter automatically
venue: Name of the place
address: Street address, Gilbert, AZ   # optional; adds a Map link
date: 2027-02-20
endDate: 2027-02-21        # optional, for multi-day events
start: "18:00"             # optional 24-hour local time; leave out for all-day
end: "19:30"
category: Recreation       # Support group | Sensory-friendly | Workshop | Recreation | Fundraiser | Other
ages: 4 to 12              # optional
cost: $5 per family        # defaults to "Free"
link: https://example.org/signup   # optional; adds a "Details and sign-up" button
sensoryFriendly: true      # optional; shows in the sensory-friendly filter
---
A sentence or two about the event, in plain Markdown.
```

Commit and push, and Vercel publishes it. Each event gets an **Add to calendar** file automatically. Events hide themselves once they're over, and `npm run check-data` lists old ones you can delete. The five files starting with `sample-` are placeholders: delete them before launch.

### Guide front matter

```yaml
---
title: Getting a diagnostic evaluation
description: One sentence shown under the title and in search results.
section: roadmap      # roadmap | schools | support | later
step: 2               # only for roadmap pages; sets the order
reviewed: 2026-12-07  # date someone last checked the facts
---
```

Use a blockquote that starts with **In Arizona** for the state-specific box:

```markdown
> **In Arizona**
>
> - Apply to DDD…
```

## Adding a new state

1. Copy `src/content/guides/az/` to `src/content/guides/<state>/` (for example `ca`) and rewrite the state-specific parts. Set `state: ca` in each file's front matter.
2. Add `src/data/<state>/directory.json` and `programs.json`.
3. Add state-specific terms to `glossary.json`.
4. Then add a state picker to the nav and make the home page, quiz and pages read the chosen state. Right now they use `az`.

## Accounts and the database

Sign-in (email + password, or Google) and saved data run on **Supabase**, connected through Vercel's Marketplace. Vercel adds the settings (`PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY` and others) to the project automatically.

- Tables and security rules: `supabase/schema.sql`. To change them, edit the file and run it in Supabase → SQL Editor.
- Every table uses row-level security: a person can only read and change their own rows. Signed-out visitors get no access.
- What needs an account: the waitlist tracker, saving events and saving letter drafts. Everything else works without one.
- Bot protection: email confirmation is required, the sign-up form has a hidden honeypot field and a minimum fill time, Supabase rate-limits sign-ups, and each account is capped at 200 waitlist rows. To add Cloudflare Turnstile later, turn on CAPTCHA in Supabase → Authentication → Attack Protection and pass `captchaToken` in `src/pages/account/index.astro`.
- To run accounts locally: install the Vercel CLI, run `vercel link` then `vercel env pull .env`, then `npm run dev`. Never commit `.env`.

## Privacy

The quiz, letter templates and checklist run entirely in the visitor's browser. The checklist uses `localStorage` on that device only. The waitlist tracker, saved events and saved letter drafts are stored in Supabase under the visitor's account, visible only to them, and they can delete it all from their account page. Add a privacy policy page before launch that says this plainly.

## Content still to do before launch

- [ ] Call every organization in `directory.json` to confirm the phone, website and services, then update `lastVerified`.
- [ ] Find and add the websites for Arizona Pediatric Assessment Center and Pilot Parents of Southern Arizona.
- [ ] Rewrite the "Why this exists" story on `/about` in your own words.
- [ ] Have a parent advocate (for example, someone from Raising Special Kids) review the guides.
- [ ] Add an "Suggest an update" form (Formspree, Tally or a Vercel function).
- [ ] Add analytics that respect privacy (Vercel Web Analytics or Plausible).

## Ideas on the roadmap

- Parent reviews of providers and schools (verified parents only, no pay-to-rank)
- Family stories
- Spanish version
- More states
