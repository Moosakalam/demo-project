# Aegis Booking Demo

This project now includes a working repair-booking frontend with two operating modes:

- `demo` mode: works immediately in the browser with seeded slots stored in `localStorage`
- `supabase` mode: switches on automatically when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are present

## What is included

- Real booking page with slot selection and customer form
- Live slot updates
  - same-browser and multi-tab sync in demo mode
  - Supabase Realtime subscriptions in production mode
- Supabase schema under [`supabase/sql/001_booking_schema.sql`](./supabase/sql/001_booking_schema.sql)
- Supabase Edge Function under [`supabase/functions/book-slot/index.ts`](./supabase/functions/book-slot/index.ts)
- Admin email notification hook using Resend

## Local run

```bash
npm install
npm run dev
```

If you do nothing else, the app works in demo mode and lets you book seeded repair slots locally.

## Supabase setup

1. Create a free Supabase project.
2. Run the SQL from `supabase/sql/001_booking_schema.sql`.
3. Optionally seed demo slots from `supabase/sql/002_seed_demo_slots.sql`.
4. Enable Realtime for the `slots` table in the Supabase dashboard.
5. Copy `.env.example` to `.env` and fill in:

```bash
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

6. Deploy the Edge Function:

```bash
supabase functions deploy book-slot
```

7. Add function secrets:

```bash
supabase secrets set RESEND_API_KEY=your-resend-key
supabase secrets set ADMIN_NOTIFICATION_EMAIL=you@example.com
supabase secrets set RESEND_FROM_EMAIL=bookings@yourdomain.com
```

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided automatically in hosted Supabase Edge Functions, so you do not need to set them manually.

## Suggested zero-cost demo stack

- Database and realtime: Supabase free tier
- Frontend hosting: Vercel free tier
- Admin notifications: Resend free tier

For a demo in India, email is the simplest and most cost-effective business-style notification channel. It is also already wired in the included Edge Function.

## Recommended next step

Seed your real slot rows in Supabase, add your `.env` keys, and the local demo instantly becomes a shared online booking system.
