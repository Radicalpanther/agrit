# AgriTrails

Find farm stays and day visits across India, from coffee estates in Coorg to small family farms.
Travelers can plan a visit and save a travel card. Farmers can publish stays, list produce and manage incoming bookings.

[Open the live demo](https://agrit-jnk4.vercel.app)

## Screenshots

| Landing page | Explore farms |
| --- | --- |
| ![AgriTrails landing page](docs/screenshots/home.png) | ![Farm discovery and filters](docs/screenshots/explore.png) |
| **Coorg Cloud Coffee Estate** | **AgriGuide** |
| ![Farm details and EcoScore](docs/screenshots/farm-detail.png) | ![Open AgriGuide chat panel](docs/screenshots/agriguide.png) |

## Core features

- Switch between English, Hindi and Marathi throughout the booking flow.
- Filter farm listings, check activities and guest reviews, and see the estimated environmental impact of a stay. After booking, open TripMap for the route to the farm.
- Book a day visit or overnight stay and download a PDF travel card with trip details.
- Tourists can revisit bookings in their dashboard. Farmers can manage listings, review booking requests and update produce stock.
- Link Telegram to receive booking updates and respond to requests from the bot.
- Ask AgriGuide about farms and activities. Its retrieval-augmented generation (RAG) pipeline searches indexed content using embeddings and PostgreSQL full-text search.

## Tech stack

| Area | Tools |
| --- | --- |
| Application | Next.js App Router, React, TypeScript |
| Styling and translations | Tailwind CSS, next-intl |
| Data and authentication | Supabase Postgres, row-level security, Supabase Auth |
| Maps and travel cards | Leaflet, OpenStreetMap, jsPDF |
| Chat and search | Google Gemini, pgvector, PostgreSQL full-text search |
| Notifications | Telegram Bot API |

## Local setup

1. Install Node.js and the pnpm version pinned in `package.json`. From the repository root, run `pnpm install`.
2. Create a fresh Supabase project and run [supabase/setup.sql](supabase/setup.sql) in its SQL editor. This script drops and recreates the application tables and seeds the farm listings. Apply the SQL files in [supabase/migrations](supabase/migrations/) in filename order, including both files with each repeated numeric prefix. For an existing installation, review and apply only outstanding migrations.
3. Copy [.env.example](.env.example) to `.env.local`. Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and the server-only `SUPABASE_SERVICE_ROLE_KEY`. Set the public app and site URLs to `http://localhost:3000`.
4. For local notification previews, set `NOTIFY_CHANNEL=mock`. To use Telegram, configure the bot token, username and webhook secret from the example and register the webhook against a publicly reachable HTTPS deployment.
5. For live AgriGuide responses, set `GEMINI_API_KEY` and run `pnpm rag:index` after applying the RAG migration. Set `CHAT_MOCK=true` to exercise the chat interface without calling Gemini.
6. Run `pnpm dev` and open [localhost:3000](http://localhost:3000).
