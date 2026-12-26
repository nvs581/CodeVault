# CodeVault

A full-stack developer utility platform and personal code snippet library built with **Next.js**, **React**, **TypeScript**, **Tailwind CSS**, **CodeMirror 6**, **IndexedDB**, **Supabase**, **Lightning CSS**, and **Prettier**.

## Features

- **Code Library**: Create, view, edit, duplicate, copy, favorite, search, filter (by language & category), and delete code snippets.
- **Language-Based Categorization**: Built-in categories for 10 languages (HTML, CSS, JavaScript, TypeScript, PHP, JSON, SQL, XML, Python, Bash) plus custom category creation.
- **CodeMirror 6 Editor**: Syntax highlighting, line numbers, folding, word wrap, and configurable font/tab size.
- **Guest Mode (IndexedDB)**: Works immediately without an account; snippets persist locally in the browser, with JSON export/import backup.
- **Google Auth & Cloud Sync (Supabase)**: Optional Google OAuth sign-in with PostgreSQL cloud storage, Row Level Security (RLS), and safe Guest-to-Cloud snippet migration.
- **CSS Compressor & Cleaner**: Syntax-aware CSS minification (Lightning CSS) and formatting (Prettier), file upload/download, and compression statistics.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Guest mode and the CSS Compressor work immediately without any environment variables.

## Enabling Google Auth & Cloud Sync (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. Run the SQL migration in `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor.
3. In **Authentication → Providers → Google**, enable Google OAuth and add your Google Client ID and Secret.
4. Add `http://localhost:3000/auth/callback` (and your production Vercel URL `/auth/callback`) to **Authentication → URL Configuration → Redirect URLs**.
5. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Testing

```bash
# Unit tests (Vitest)
npm run test:unit

# Production build check
npm run build

# End-to-end tests (Playwright)
npx playwright install
npm run test:e2e
```
