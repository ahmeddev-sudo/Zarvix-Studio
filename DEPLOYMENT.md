# ZARVIX STUDIO — Architecture, Admin Setup & Deployment Guide

## 1. Local & Full-Stack Runtime
The application runs a full-stack Express + React + TypeScript server (`server.ts`) backed by a persistent relational SQLite database (`data/zarvix.db`) and persistent file upload storage (`data/uploads/`).

- **Development**: `npm run dev` (starts Express + Vite middleware on port 3000)
- **Production Build**: `npm run build` followed by `npm start`

## 2. First-Run Admin Account Setup
1. Open `/admin/login`.
2. If `ADMIN_PASSCODE` is not set in environment variables and no admin account exists yet, an interactive **Claim Studio Admin Account** form is shown.
3. Enter your admin email (for example `zarvixstudio1@gmail.com`) and a strong password (minimum 8 characters).
4. Once claimed, the password is hashed with Node `scrypt` + random salt and stored in the database; the one-time setup endpoint automatically locks.
5. Alternatively, set `ADMIN_PASSCODE` and `SESSION_SECRET` in your hosting environment Secrets panel to enforce a server-level passcode override.

## 3. Optional Supabase PostgreSQL Migration
If deploying to serverless infrastructure alongside Supabase:
1. Create a new Supabase project and open the SQL Editor.
2. Execute `/supabase/migrations/001_initial_schema.sql` to provision tables, Row Level Security policies, and the `zarvix-media` public storage bucket.
3. Create your first authorized admin user inside Supabase Authentication -> Users (`Auto Confirm User` enabled).
4. Configure `SESSION_SECRET` and `ADMIN_PASSCODE` in your deployment environment variables.
