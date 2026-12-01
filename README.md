# My Finance — Personal Finance Manager

A private, mobile-friendly personal finance starter built with Next.js, TypeScript and Supabase.

## Included
- Email/password sign-in and account creation
- Dashboard with monthly AUD income, expenses and net cash flow
- Income and expense transaction entry
- Transaction history
- Recurring-bill register (read view)
- Document register for payslips and tax files
- Monthly AUD report
- PWA manifest and installable home-screen experience
- PostgreSQL schema with per-user Row Level Security
- Private Supabase Storage bucket for financial documents
- GitHub Actions weekly database dump and daily API health check

## Important status
This is a starter implementation, not a fully audited financial product. The dashboard currently totals AUD transactions only; it does not convert AUD/IDR. The documents page is a register placeholder; upload UI and signed file downloads are a next development step. Recurring bill creation, budget management, tax entry forms, and automated currency conversion are also not yet implemented.

## 1. Create Supabase project
1. Create a project at https://supabase.com.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Authentication > URL Configuration, set your local and deployed site URLs.
4. In Authentication > Providers, enable Email.
5. Copy Project URL and publishable/anon key from Project Settings > API.

## 2. Configure locally
```bash
cp .env.example .env.local
npm install
npm run dev
```
Fill `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
Open http://localhost:3000 and create your account.

## 3. Deploy to Vercel
1. Push this project to a private GitHub repository.
2. Import it into Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Environment Variables.
4. Deploy.
5. Add the deployed URL to Supabase Auth URL Configuration.

## 4. GitHub Actions secrets
In GitHub repository Settings > Secrets and variables > Actions, add:
- `SUPABASE_URL`: project URL.
- `SUPABASE_ANON_KEY`: publishable/anon key.
- `SUPABASE_DB_URL`: PostgreSQL connection string from Supabase Database settings.

The backup workflow stores a 30-day GitHub Actions artifact. Download it periodically and keep a second copy in a location you control. GitHub Actions artifacts are not a permanent backup strategy.

## Supabase inactivity pause note
The daily workflow is a health check and monitoring convenience. **Do not treat it as a guaranteed keep-alive or a way to bypass Supabase's inactivity policy.** Supabase controls project pausing. Check current Supabase Free plan rules and dashboard status. Use the app normally and maintain independent backups.

## Security checklist
- Keep the repository private.
- Never commit `.env.local`, service-role keys, database passwords, or backups.
- Never expose Supabase service-role key in browser code.
- Keep RLS enabled.
- Use a strong unique password and enable MFA where available.
- Use a private bucket for payslips and tax files.
- Review database policies before adding new tables or storage actions.
- This starter does not provide tax advice or calculate official tax liability.

## Suggested next build milestones
1. CRUD for recurring bills and budgets.
2. Secure document upload and signed downloads.
3. Tax records form and payslip details (gross, tax withheld, net, super).
4. Currency conversion with a stored exchange-rate snapshot.
5. CSV/PDF exports and richer charts.
6. Automated encrypted backup to user-controlled storage.
