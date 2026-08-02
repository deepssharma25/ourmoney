# OurMoney

A shared finance app for two — transactions, budgets, goals & trip planning,
and a weekly AI-drafted recap. Built for a 21-day MVP window.

Plan and design docs (source of truth for scope and decisions):
- Product & Build Plan — problem framing, data model, decisions log, roadmap
- Design Foundations — personas, user flows, IA, locked design language system

## Stack

- React + TypeScript + Vite, Tailwind CSS v4
- Supabase (Postgres + Row Level Security) — schema in `supabase/migrations/`
- React Router, Recharts
- `vite-plugin-pwa` for installable/offline support

## Local setup

```bash
npm install
cp .env.example .env.local   # fill in your Supabase project URL + anon key
npm run dev
```

## Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/0001_init.sql` against it (SQL editor or the Supabase CLI).
3. Copy the project URL and anon public key from Settings → API into `.env.local`.

RLS on every household-scoped table checks a `household_id` claim on the
caller's JWT — that claim gets set once the household PIN verification flow
is wired up (Phase 0, in progress).

## Status

Phase 0 — foundations. PIN lock currently stores its hash in `localStorage`
per device as a placeholder; it moves to a household-level Supabase-backed
check once the project above is connected.
