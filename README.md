# 🛠️ Menday

### A Calmer Bench for Repair Cafés

A privacy-first repair management platform designed for volunteer repair cafés. Manage repair tickets, document progress, upload item photographs, and maintain a digital bench journal — all in one organized workspace.

Built with **Next.js 16, React 19, TypeScript, Tailwind CSS v4, and Supabase**.

<p align="center">
  <a href="https://menday.embarko.app/">
    <img src="https://img.shields.io/badge/Live%20Demo-Menday-2E8B75?style=for-the-badge" alt="Live Demo"/>
  </a>
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js"/>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react" alt="React"/>
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/Supabase-Backend-3FCF8E?style=for-the-badge&logo=supabase" alt="Supabase"/>
</p>

<p align="center">
  <a href="https://menday.embarko.app/"><strong>🌐 Visit Live Application</strong></a>
</p>

---

## 📌 Overview

**Menday** provides volunteer repair cafés with a simple digital workspace to manage the entire repair journey.

From registering broken items such as lamps, toasters, bicycles, and clothing to recording diagnoses, repair outcomes, and volunteer work, Menday helps keep repair activities organized and accessible.

### 🎯 Core Objectives

- Digitize repair requests using structured tickets.
- Maintain a history of diagnoses, outcomes, and repair notes.
- Track repair activity and volunteer contributions.
- Provide administrators with useful workshop statistics.
- Protect volunteer information through role-based access and database-level security.

---

## ✨ Key Features

### 🔐 1. Secure Authentication
- Email magic-link authentication.
- Google and GitHub sign-in.
- Supabase Auth integration.
- Protected application routes.
- Automatic redirection to the originally requested page after sign-in.

### 🎫 2. Repair Ticket Management
- Create, view, update, and delete repair tickets.
- Record item name, owner, and contact information.
- Categorize repair requests.
- Set priority, status, intake date, and target date.
- Document problem descriptions, diagnoses, and repair outcomes.

### 📸 3. Intake Photo Management
- Upload photographs of items submitted for repair.
- Supports JPG, PNG, and WebP formats.
- Maximum upload size: 5 MB.
- Private Supabase Storage.
- Short-lived signed URLs for secure photo previews.
- Android camera capture support.

### 📝 4. Digital Bench Journal
- Add timestamped repair notes.
- Record optional time spent on repairs.
- Edit and delete existing notes.
- Display notes in newest-first order.
- Maintain repair progress for future reference.

### 📊 5. Interactive Dashboard
- View open repair tickets.
- Track items ready for pickup.
- Monitor monthly bench hours.
- View recent repair activity.
- Identify frequently repaired categories.

### 🔎 6. Search, Filter & Sort
- Search by item, owner, problem, diagnosis, and outcome.
- Filter by status, category, priority, and target date.
- Sort by newest activity, oldest first, target date, or priority.

### 👨‍💼 7. Admin Overview
- View aggregate repair statistics.
- Monitor repair outcomes and category breakdowns.
- Track ticket status distribution.
- Access the volunteer directory.
- Monitor overall workshop activity without accessing individual volunteers' private ticket details.

### 📱 8. Android Progressive Web App
- Installable Android PWA.
- Responsive mobile and desktop interface.
- Android-style top bar and navigation drawer.
- Bottom navigation with pill indicator.
- Material-style bottom sheets.
- Direct camera photo capture.
- Loading skeletons and helpful empty states.
- Offline fallback experience.

---

## 🏗️ Application Architecture

Menday uses a Next.js application connected to Supabase for authentication, database operations, and private file storage.

```mermaid
flowchart TD
    A["Volunteer / Admin"] --> B["Next.js 16 Application"]
    B --> C["Authentication & Protected Routes"]
    C --> D["Server Actions + Zod Validation"]
    D --> E["Supabase Backend"]

    E --> F["PostgreSQL Database"]
    E --> G["Supabase Auth"]
    E --> H["Private Supabase Storage"]

    F --> I["Row Level Security"]
    I --> J["User-Specific Tickets & Notes"]
    F --> K["Aggregate Admin Statistics"]
```

### Main Components

| Component | Responsibility |
|---|---|
| Next.js App Router | Application routing and page rendering |
| React 19 | Interactive user interface |
| Server Actions | Server-side application operations |
| Zod | Form and data validation |
| Supabase Auth | User authentication |
| PostgreSQL | Persistent application data |
| Row Level Security | Database access control |
| Supabase Storage | Private repair photographs |
| Tailwind CSS v4 | Responsive interface styling |

---

## 🔒 Privacy & Data Security

Privacy is a core part of Menday's architecture.

### Volunteer Privacy
- Volunteers can access only their own repair tickets.
- Bench notes and photographs remain private.
- Users cannot modify their own administrative role.
- Server-side authentication and validation protect application operations.

### Database Security
- PostgreSQL Row Level Security (RLS) policies protect ticket and note records.
- Profile updates are restricted to permitted preference fields.
- Storage policies restrict photographs to their owner's storage folder.
- Admin statistics provide aggregate information rather than private ticket content.

### Admin Access Boundaries

| Information | Volunteer | Admin |
|---|:---:|:---:|
| Own tickets | ✓ | ✓ |
| Own bench notes | ✓ | ✓ |
| Own photographs | ✓ | ✓ |
| Aggregate statistics | — | ✓ |
| Volunteer directory | — | ✓ |
| Other volunteers' ticket details | — | — |

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js 16, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| File Storage | Supabase Storage |
| Validation | Zod |
| Deployment | OpenNext, Cloudflare Workers, Embarko |
| PWA | Progressive Web App |

---

## 📂 Project Structure

```text
Menday/
│
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── sign-in/
│   │   ├── auth/
│   │   │   ├── callback/
│   │   │   └── complete/
│   │   └── (app)/
│   │       ├── dashboard/
│   │       ├── tickets/
│   │       │   └── [id]/
│   │       ├── settings/
│   │       └── admin/
│   │
│   ├── components/
│   ├── lib/
│   │   ├── actions/
│   │   ├── supabase/
│   │   ├── validation.ts
│   │   └── ticket-query.ts
│   │
│   └── proxy.ts
│
├── public/
│   ├── icons/
│   └── sw.js
│
├── supabase/
│   ├── migrations/
│   │   └── 20261219000000_init.sql
│   └── seed.sql
│
├── scripts/
│   └── next.mjs
│
├── embarko.json
├── sites.json
├── freebuff.open-next.config.ts
├── freebuff.wrangler.jsonc
├── menday-reel.mp4
├── menday-challenge-reel.mp4
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have:

- Node.js 20.9 or newer
- npm
- A Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/nigamkumar3435-spec/Menday.git
cd Menday
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

Get these values from:

**Supabase Dashboard → Project Settings → API**

> Never expose a Supabase service-role key or secret key through a `NEXT_PUBLIC_` variable.

### 4. Configure the Database

1. Create a project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor → New Query**.
3. Copy the contents of:

```text
supabase/migrations/20261219000000_init.sql
```

4. Execute the SQL script.

The migration creates:

- Profiles table.
- Repair tickets table.
- Repair notes table.
- Database constraints and indexes.
- Row Level Security policies.
- Dashboard aggregate functions.
- Private `ticket-photos` storage bucket.

### 5. Configure Authentication

In Supabase, open:

**Authentication → URL Configuration**

For local development:

```text
Site URL:
http://localhost:3000

Redirect URL:
http://localhost:3000/auth/callback
```

Enable your preferred authentication providers under:

**Authentication → Providers**

Supported methods:

- Email magic link
- Google OAuth
- GitHub OAuth

### 6. Start the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 📱 Install on Android

Menday supports installation as a Progressive Web App.

1. Open the [Menday Live Application](https://menday.embarko.app/) in Chrome on Android.
2. Tap **Install Android app** if prompted.
3. Alternatively, open Chrome's three-dot menu.
4. Select **Install app** or **Add to Home screen**.
5. Launch Menday from your home screen.

Use the **Take photo** option on a repair ticket to capture an item directly using your Android camera.

---

## 📄 Application Routes

| Route | Description |
|---|---|
| `/` | Landing page |
| `/sign-in` | Authentication |
| `/dashboard` | Repair activity dashboard |
| `/tickets` | Repair ticket listing and management |
| `/tickets/[id]` | Ticket details, photographs, and bench notes |
| `/settings` | Profile and preferences |
| `/admin` | Admin statistics and volunteer directory |

---

## ⚙️ Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |

---

## 👨‍💼 Admin Management

Every new account starts as a regular volunteer.

To promote a volunteer to admin, execute the following SQL in the Supabase SQL Editor:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'person@example.com';
```

The volunteer should sign out and sign in again to access the Admin Overview.

Admins can view:

- Total and open tickets.
- Active volunteer count.
- Total bench hours.
- Repair outcomes.
- Ticket status and category breakdowns.
- Volunteer names, emails, workshops, roles, and join dates.

Administrative access does not grant access to other volunteers' ticket details, notes, or photographs.

---

## 🎬 Demo Reels

Two vertical (9:16) product showcase reels are included in the repository.

| Demo | Duration | Focus |
|---|---:|---|
| [Menday Product Reel](menday-reel.mp4) | 75 seconds | Full product walkthrough, Embarko hosting, RLS privacy, and Android PWA |
| [Menday Challenge Reel](menday-challenge-reel.mp4) | 26 seconds | Built with Freebuff and shipped live through Embarko for the Student Challenge |

**Project showcase:** `#DeployWithEmbarko`

---

## 🌐 Deployment

### Live Deployment

Menday is deployed on Embarko using OpenNext for Cloudflare and Cloudflare Workers.

- **Live Application:** https://menday.embarko.app/
- **Hosting:** Embarko
- **Application Adapter:** OpenNext
- **Backend:** Supabase

Production Supabase authentication URLs:

```text
Site URL:
https://menday.embarko.app

Redirect URL:
https://menday.embarko.app/auth/callback
```

### Deploy on Vercel

1. Push the project to GitHub.
2. Import the repository into [Vercel](https://vercel.com/new).
3. Configure the environment variables:

```dotenv
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```

4. Deploy the application.
5. Configure the production callback URL in Supabase Authentication settings.

Example:

```text
https://your-domain.vercel.app/auth/callback
```

Your Supabase project continues to host the database and private photographs.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome!

1. Fork the repository.
2. Create a new feature branch.
3. Implement your changes.
4. Test the affected functionality.
5. Submit a pull request.

---

## 📜 License

Add a `LICENSE` file to the repository to specify the terms under which the project can be used and distributed.

---

<p align="center">
  <strong>🛠️ Menday — Repair More. Waste Less. Keep Things Working.</strong>
  <br/>
  <sub>A calmer digital workspace for people who believe broken things deserve another chance.</sub>
</p>
