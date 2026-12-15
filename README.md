# Kids' Activities London

Helps parents find holiday clubs, camps and drop-in activities for children across all
London boroughs.

- Search and filter by borough, category, age, price and date
- Browse as cards or on a map, with a detail page for each activity
- Save favourites to a shortlist, no account needed
- Sign up to submit and manage your own listings
- Manage all listings from a password-protected admin console

## Stack

Next.js 16 (App Router), React 19, Prisma 7, Postgres on Neon, Tailwind CSS 4 and
Leaflet. Deployed on Vercel.

## Getting started

You need Node.js 20 and a Postgres database.

1. Install dependencies. This also generates the Prisma client.

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   | Variable | Purpose |
   | --- | --- |
   | `DATABASE_URL` | Postgres connection used by the app. On Neon, use the pooled URL. |
   | `DIRECT_URL` | Same database without `-pooler` in the host. Used by the Prisma CLI, because migrations hang on the pooled connection. |
   | `ADMIN_PASSWORD` | Password for `/admin`. |
   | `GEMINI_API_KEY` | Only needed for the listing scripts below. |

3. Apply the migrations, then start the app:

   ```bash
   npx prisma migrate deploy
   npm run dev
   ```

The app runs at <http://localhost:3000>.

> [!WARNING]
> Never run `npm run db:seed` against the live database. It deletes every activity before
> inserting its sample data. Local development and production currently share one
> database, so check `DATABASE_URL` first.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Apply pending migrations to the configured database, then build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Finding new listings

Two scripts use Gemini to keep listings current. Both are dry runs unless you pass `--write`.

```bash
# Expire past activities and extract new ones from the known sources
npx tsx scripts/refresh-activities-gemini.ts --write --limit=15

# Look for new source pages and add them to scripts/gemini-sources.json
npx tsx scripts/discover-sources-gemini.ts --write
```

They run from the system crontab, daily at 8:30am and Mondays at 4am respectively, and log to
`logs/`. New activities are saved as drafts and stay hidden until an admin publishes them.
The discovery script doesn't commit its changes to `scripts/gemini-sources.json`.

## Public API

`GET /api/v1/activities` returns published, current activities as JSON, with no
authentication. For example:

```
/api/v1/activities?borough=Camden&age=6&freeOnly=true&limit=20
```

See `/api-docs` in the running app for the full reference.

## Deployment

Set `DATABASE_URL`, `DIRECT_URL` and `ADMIN_PASSWORD` in Vercel. Each build applies pending
migrations automatically.

## Project layout

| Path | Contents |
| --- | --- |
| `src/app/` | Pages and API routes |
| `src/components/` | UI components |
| `src/lib/` | Database, authentication and shared helpers |
| `src/proxy.ts` | Access checks for `/admin` and `/account` |
| `prisma/` | Schema and migrations |
| `scripts/` | Listing scripts and their source list |

There is an architecture diagram in [`docs/project-structure.png`](docs/project-structure.png).
[`CLAUDE.md`](CLAUDE.md) covers design decisions in more detail.
