# Care Home Hairdresser Booking App

A simple, secure booking system for managing hairdresser appointments at a care home. Built for internal staff use on iPhone and desktop.

---

## Features

- **Dashboard** — next visit date, booking summary, quick actions
- **Book appointments** — select resident, date, available time slot, duration, service type
- **Schedule view** — scrollable day picker, full day view with blocked times and booking status
- **Resident management** — add, edit, archive residents with privacy-friendly display names
- **Settings** — configure visiting day, hours, slot durations, breaks, and privacy mode
- **Privacy mode** — toggle between display name (e.g. *Margaret W*) and full name
- **Conflict prevention** — overlapping bookings are blocked automatically
- **PWA** — installable to iPhone home screen (Add to Home Screen in Safari)
- **Responsive** — works on iPhone, tablet, and desktop

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| UI | React 18 + Tailwind CSS |
| Database + Auth | Supabase |
| Language | TypeScript |

---

## Quick Start

### 1. Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project (free tier is fine)

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in the Supabase dashboard
3. Run `supabase/schema.sql` to create tables and policies
4. Run `supabase/seed.sql` to add sample residents and bookings
5. Go to **Authentication → Users** and create two users (the two staff members)

### 3. Clone and configure

```bash
git clone <repo-url>
cd orrderapp
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Find these values in your Supabase project: **Settings → API**.

### 4. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with one of the user accounts you created.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon (public) key |

Both values are found in **Supabase → Project Settings → API**.

These are the only two variables needed. Do not use service role keys in this app.

---

## Deployment

### Vercel (recommended)

```bash
npm install -g vercel
vercel
```

Add the two environment variables when prompted. Vercel auto-deploys on push.

### Other platforms

Any platform that supports Next.js works (Netlify, Railway, Render, etc.). Set the two environment variables and run:

```bash
npm run build
npm start
```

---

## Database Schema

Tables created by `supabase/schema.sql`:

| Table | Purpose |
|-------|---------|
| `residents` | Resident records with full name, display name, room, notes |
| `bookings` | Appointment bookings with date, time, duration, service, status |
| `blocked_times` | Recurring or one-off breaks (lunch, etc.) |
| `app_settings` | Single-row config: visiting day, hours, durations, privacy mode |

All tables use Row Level Security — only authenticated users can read or write.

---

## App Icons (PWA)

For the best iPhone home screen experience, add proper PNG icons to `public/icons/`:

```
icon-32.png    (32x32)
icon-180.png   (180x180, Apple Touch Icon)
icon-192.png   (192x192)
icon-512.png   (512x512)
```

A source SVG is provided at `public/icons/icon.svg`. See `public/icons/README.md` for instructions.

---

## Project Structure

```
src/
├── app/
│   ├── (app)/           # Authenticated app pages
│   │   ├── page.tsx     # Dashboard
│   │   ├── schedule/    # Schedule view
│   │   ├── residents/   # Resident list + detail
│   │   ├── bookings/    # New booking form
│   │   └── settings/    # App settings
│   ├── login/           # Login page
│   └── layout.tsx       # Root layout
├── components/
│   ├── bookings/        # BookingCard, BookingForm, TimeSlotPicker
│   ├── layout/          # AppShell (side nav + bottom nav)
│   ├── residents/       # ResidentCard, ResidentForm
│   └── ui/              # Modal, Toast, ConfirmDialog, etc.
├── hooks/               # useBookings, useResidents, useSettings, etc.
├── lib/                 # Supabase clients, utility functions
├── middleware.ts         # Auth redirect middleware
└── types/               # TypeScript type definitions
supabase/
├── schema.sql           # Database schema + RLS policies
└── seed.sql             # Sample data
```

---

## Usage Notes

### Adding staff users

Only create users through **Supabase → Authentication → Users**. There is no self-registration — all access is controlled by Supabase Auth.

### Privacy mode

- **Display name** (default): shows `Margaret W` on all bookings and lists
- **Full name**: shows `Margaret Wilson` — change in Settings when needed

The full name is always stored securely in Supabase and visible on the resident detail page regardless of display mode.

### Booking rules

- Only the configured weekly visiting day appears in the date picker
- Time slots are shown based on the configured start/finish times
- Overlapping bookings are blocked — the form will not allow a slot that conflicts with an existing booking
- Blocked times (e.g. lunch) are shown in amber and are unselectable

### iPhone home screen

1. Open the app in Safari
2. Tap the Share button
3. Tap **Add to Home Screen**
4. The app opens full-screen without the Safari toolbar
