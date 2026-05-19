# Goal Portal

Enterprise Goal Setting & Tracking Portal built with Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, Prisma, and Supabase.

## Getting Started

### 1. Environment

Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

### 2. Database

```bash
npm run db:push      # Push schema to Supabase Postgres
npm run db:migrate   # Or use migrations for production
```

### 3. Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run format` | Prettier format |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run migrations |
| `npm run db:studio` | Prisma Studio |

## Project Structure

```
src/
├── app/           # Next.js App Router (auth + portal route groups)
├── actions/       # Server Actions
├── components/    # UI + layout components
├── hooks/         # Custom React hooks
├── lib/           # Supabase, Prisma, utilities, RBAC
├── stores/        # Zustand state
└── types/         # Shared TypeScript types
```

## Tech Stack

- **Next.js 15** — App Router
- **TypeScript** — Strict mode
- **Tailwind CSS v4** — Styling
- **shadcn/ui** — Component library
- **Prisma 7** — ORM
- **Supabase** — Auth + PostgreSQL
- **Zustand** — Client state
- **Sonner** — Toast notifications
- **next-themes** — Dark/light mode
