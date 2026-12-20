# Menday

**A calmer bench for repair cafés.**

**Live app:** <https://menday.embarko.app/> *(hosted on Embarko)*

Menday is an intake desk and bench journal for volunteer repair cafés. When a
neighbour brings in a broken lamp, toaster or coat, you log a ticket, add a photo
and write short bench notes as you work. The next volunteer — or future you —
can pick up exactly where things stopped.

Everything is private by default: each volunteer sees only their own tickets.
Admins can see aggregate totals and a volunteer directory, never another
person's ticket details, notes or photos.

## Features

- **Sign in your way** — email magic link, Google or GitHub through Supabase Auth.
- **Protected workspace** — `/dashboard`, `/tickets`, `/tickets/[id]`, `/settings`
  and `/admin` redirect signed-out visitors to `/sign-in` and return them to the
  page they wanted afterwards.
- **Repair tickets with full CRUD** — item, owner, contact, category, priority,
  status, intake date, target date, owner's description, diagnosis and outcome.
- **Intake photos** — JPG, PNG or WebP up to 5 MB, stored in a private Supabase
  Storage bucket and previewed with short-lived signed URLs.
- **Bench notes** — timestamped notes with optional minutes spent, editable and
  deletable, newest first.
- **Dashboard** — open items, ready-for-pickup shelf, bench time this month,
  recent activity and what you repair most.
- **Search, filter and sort** — keyword search across items, owners, problems,
  diagnoses and outcomes; filter by status, category, priority and target date;
  sort by newest activity, oldest first, target date or priority.
- **Admin overview** — aggregate totals, repair outcomes, category and status
  breakdowns, and a volunteer directory. Ticket content stays private.
- **Polished states & Android PWA** — loading skeletons, helpful empty states,
  inline validation, friendly errors, Android-style top bar, slide-out drawer,
  bottom navigation bar with pill indicator, Material-style bottom sheets,
  camera photo capture, offline fallback, and installable PWA manifest.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) with React 19 and TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [Supabase](https://supabase.com) for Auth, Postgres (with row-level security)
  and private file storage
- [Zod](https://zod.dev) for server-side validation
- [OpenNext for Cloudflare](https://opennext.js.org/cloudflare) deployed on
  [Embarko](https://embarko.app)

## Install on Android & run in browser

Menday runs in any desktop or mobile browser and installs onto Android home
screens as a standalone Progressive Web App (PWA):

1. Open the deployed site (HTTPS) — or `http://localhost:3000` in Chrome — on Android.
2. Tap **Install Android app** when prompted, or open Chrome's **⋮** menu and
   tap **Install app** / **Add to Home screen**.
3. Use **Take photo** on any ticket to capture items straight from your Android
   camera into private Supabase Storage.

## Quick start

You need [Node.js](https://nodejs.org) 20.9 or newer and a free
[Supabase](https://supabase.com) account.

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
# fill in the two values from your Supabase project (steps below)
npm run dev
```

Open <http://localhost:3000>.

### 1. Create the database, policies and storage bucket

1. Create a new project at <https://supabase.com/dashboard>.
2. Open **SQL Editor → New query**, paste the whole of
   [`supabase/migrations/20261219000000_init.sql`](supabase/migrations/20261219000000_init.sql)
   and click **Run**.

That single script creates:

- `public.profiles` — one row per auth user, created automatically by a trigger
- `public.tickets` — repair tickets owned by a volunteer
- `public.repair_notes` — bench notes attached to a ticket
- Enum types, check constraints, indexes and `updated_at` triggers
- Row-level security policies for every table
- The aggregate functions `my_dashboard_stats()` and `admin_ticket_stats()`
- The private `ticket-photos` storage bucket (5 MB limit, JPG/PNG/WebP only)
  and its per-user storage policies

It is safe to run more than once. If you use the Supabase CLI, you can run
`supabase db push` instead.

### 2. Add your keys

In your Supabase project open **Project Settings → API** and copy:

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **Publishable key** or **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Paste them into `.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

Restart `npm run dev` after changing `.env.local`. Never put a `service_role` or
secret key in a `NEXT_PUBLIC_` variable; the app only needs the anon/publishable
key because all access is enforced by row-level security.

If the keys are missing, the landing page and sign-in screen still load but show
a short setup notice, and protected routes send you back to sign-in.

### 3. Configure sign-in providers

Open **Authentication → URL Configuration** in Supabase:

- **Site URL:** `http://localhost:3000` while developing (or your live
  production URL, such as `https://menday.embarko.app`).
- **Redirect URLs:** add `http://localhost:3000/auth/callback` and your live
  callback URL (such as `https://menday.embarko.app/auth/callback` or
  `https://your-domain.com/auth/callback`). Add any preview URLs you use as
  well.

**Email magic link** works with the default Supabase email setup — no extra
provider is needed. The app requests a link with a PKCE challenge, Supabase's
hosted verification redirects back to `/auth/callback`, and the app exchanges
the code for a session.

Google and GitHub are optional. Enable them under
**Authentication → Providers**:

- **Google:** create an OAuth client in the Google Cloud Console and add
  `https://<project-ref>.supabase.co/auth/v1/callback` as an authorised redirect
  URI. Paste the client ID and secret into the Google provider in Supabase.
- **GitHub:** create a GitHub OAuth App and set its authorization callback URL to
  the same `https://<project-ref>.supabase.co/auth/v1/callback`. Paste the client
  ID and secret into the GitHub provider in Supabase.

The sign-in screen shows a clear message if a provider is not enabled yet, and
the email link still works.

<details>
<summary>Optional: custom magic-link email template</summary>

If you would rather send the email link straight to the app instead of through
Supabase's hosted verification, edit the Magic Link template under
**Authentication → Email Templates**:

```html
<a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=magiclink&next=/dashboard">
  Sign in to Menday
</a>
```

The callback route accepts `token_hash` with the types `magiclink`, `signup`,
`email`, `recovery`, `email_change` and `invite`, and also keeps the default
PKCE `code` flow working.
</details>

### 4. Optional demo data

To preview Menday with realistic content:

1. Sign in to the app once with the email you want to own the demo data.
2. Open [`supabase/seed.sql`](supabase/seed.sql), replace `you@example.com` with
   your email and run it in the SQL Editor.

The seed adds four tickets (lamp, toaster, coat, balance bike) and six bench
notes to your own account, so they stay inside your row-level security
boundary. It skips accounts that already have tickets.

## Scripts

| Command             | What it does                              |
| ------------------- | ----------------------------------------- |
| `npm run dev`       | Start the development server              |
| `npm run build`     | Create a production build                 |
| `npm run start`     | Serve the production build                |
| `npm run lint`      | Run ESLint                                |
| `npm run typecheck` | Run the TypeScript compiler without output |

On the development machine this project was built on, an Application Control
policy blocks Next.js's native SWC compiler DLL. The scripts therefore run
through `scripts/next.mjs`, which points Next.js at the WebAssembly SWC package
(`@next/swc-wasm-nodejs`) and uses Webpack. On Linux, macOS or a normal Windows
PC this works the same way; nothing extra is needed on Vercel.

## Make someone an admin

Every new account starts as a regular volunteer. To promote a volunteer, run
this in the Supabase SQL Editor:

```sql
update public.profiles
set role = 'admin'
where email = 'person@example.com';
```

The volunteer should sign out and back in (or refresh) to see **Admin overview**.
Admins can see:

- Total tickets, open tickets, active volunteers and bench hours across the café
- Repair outcomes, tickets by status and tickets by category
- Names, emails, workshops, roles and join dates in the volunteer directory

Admins cannot read or change anyone else's tickets, notes or photos. Row-level
security still limits ticket and note rows to their owner, and a user can never
change their own role because `profiles` only grants updates to three preference
columns.

## Deployed on Embarko

Menday is live at **<https://menday.embarko.app/>**, hosted on Embarko using
`@opennextjs/cloudflare` and Cloudflare Workers (`embarko.json`, `sites.json`,
`freebuff.open-next.config.ts`, and `freebuff.wrangler.jsonc`).

If you redeploy or connect your own Supabase project for the hosted app:

1. In Supabase **Authentication → URL Configuration**, set **Site URL** to
   `https://menday.embarko.app` and add
   `https://menday.embarko.app/auth/callback` to **Redirect URLs**.
2. Keep `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or the
   browser fallback values in `src/lib/supabase/public-config.ts`) pointed at
   your Supabase project, and run
   [`supabase/migrations/20261219000000_init.sql`](supabase/migrations/20261219000000_init.sql)
   in the Supabase SQL Editor.

## Deploy on Vercel

1. Push this project to a GitHub, GitLab or Bitbucket repository.
2. In [Vercel](https://vercel.com/new), import the repository. Next.js is
   detected automatically — no custom build command is needed; `npm run build`
   is used.
3. Add these environment variables for Production, Preview and Development:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy.
5. In Supabase **Authentication → URL Configuration**, set **Site URL** to
   `https://your-domain.vercel.app` and add
   `https://your-domain.vercel.app/auth/callback` to **Redirect URLs**. Add your
   Vercel preview URLs too if you want sign-in to work on preview deployments.
6. If you change `NEXT_PUBLIC_*` variables later, trigger a new deployment so
   the new values are included in the client bundle.

Your Supabase project keeps hosting the database and files; nothing else needs
to be installed on Vercel. The migration and optional seed are run once in the
Supabase dashboard as described above.

## How data is protected

- Every server action and protected page calls `requireAuth` / `requireProfile`
  before querying, and every ticket, note, profile and photo mutation filters by
  the signed-in user's id.
- Postgres row-level security backs that up:
  - `tickets` and `repair_notes` rows are visible and writable only to their
    owner (`auth.uid() = user_id`), and a note must belong to a ticket the user
    owns.
  - `profiles` rows are visible to their owner; admins may read all rows; a user
    may update only `full_name`, `workshop_name` and `default_priority`.
  - Storage objects live under `ticket-photos/<user-id>/<ticket-id>/<file>` and
    the storage policies only allow a user to read, write or delete files in
    their own folder. Photos are served through one-hour signed URLs.
- `admin_ticket_stats()` checks `is_admin()` server-side and returns only
  aggregate numbers. It never returns ticket text.
- Zod schemas validate every form on the server, and the database repeats the
  important limits as check constraints.

## Project structure

```
src/
  app/
    page.tsx                      Landing page
    sign-in/                      Sign-in screen (Google, GitHub, magic link)
    auth/callback/route.ts        Handles OAuth / magic-link return
    (app)/                        Signed-in area (dynamic, guarded)
      layout.tsx                  App shell with sidebar + mobile nav
      dashboard/                  Summary cards, recent activity, pickup shelf
      tickets/                    List, search, filters, create dialog
        [id]/                     Ticket detail, photo, notes, status, outcome
      settings/                   Profile and preferences
      admin/                      Aggregate totals + volunteer directory
  components/                     UI, layout, auth, tickets, settings
  lib/
    actions/                      Server actions (auth, tickets, notes, profile)
    supabase/                     Browser and server Supabase clients
    validation.ts                 Zod schemas
    ticket-query.ts               URL filter parsing and query building
    ...
  proxy.ts                        Session refresh + route protection
supabase/
  migrations/20261219000000_init.sql   Schema, RLS, RPCs, storage setup
  seed.sql                             Optional demo data
scripts/next.mjs                  Next.js launcher with WASM SWC fallback
```

## Pages

| Route            | Purpose                                                             |
| ---------------- | ------------------------------------------------------------------- |
| `/`              | Landing page explaining Menday, with a **Get started** call to action |
| `/sign-in`       | Google, GitHub and email magic-link sign in                         |
| `/dashboard`     | Open items, ready for pickup, bench time, recent activity           |
| `/tickets`       | All your tickets with search, filters, sorting and creation         |
| `/tickets/[id]`  | One ticket: intake details, photo, notes, status, diagnosis, delete |
| `/settings`      | Your name, workshop, default priority and sign out                  |
| `/admin`         | Admin-only totals, outcomes, directory (ticket content stays private) |

## Troubleshooting

- **Sign-in buttons are disabled or a setup banner shows.** Add both variables
  to `.env.local` and restart `npm run dev`. The URL must start with `http://`
  or `https://`.
- **"That sign-in method is not switched on…"** Enable that provider in
  Supabase, or use the email magic link.
- **"This site address is not on the Supabase redirect list yet…"** Add
  `<your-site>/auth/callback` to Authentication → URL Configuration → Redirect
  URLs, with the exact scheme and domain you are using (`localhost` and
  `127.0.0.1` are different hosts).
- **Magic-link email does not arrive.** Check spam, wait a minute and resend;
  Supabase's built-in email service has rate limits, so configure your own SMTP
  provider for production use.
- **Photo upload fails.** Make sure the migration ran in the right project; it
  creates the `ticket-photos` bucket and its policies.
- **Admin overview link is missing.** Promote the account with the SQL above,
  then sign out and back in.
