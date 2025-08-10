# BetX Web (React 18 + Tailwind + shadcn UI) — Full-stack MVP

A neon, cyber-themed demo for a crypto gaming website. This branch extends the frontend with a real local mock backend and Docker one-command startup.

Key features
- Frontend (React 18 + TypeScript + Tailwind + shadcn UI)
  - Pages: Home, About, Games (6 titles), Blog (+ details), Contact, Support (demo chat), Auth (Sign In/Up), Wallet, Payments guide, Legal, 404.
  - Consistent neon aesthetic, responsive, accessible.
  - English-only i18n currently included.
- Backend (Node http, zero deps)
  - Endpoints: /health, /auth/register, /auth/login, /auth/refresh, /me, /games, /wallet/summary, /wallet/deposits, /wallet/withdrawals, /support/messages.
  - Cookies: betx_access, betx_refresh (HttpOnly, SameSite=Lax). CORS with credentials allowed from http://localhost:8080 and http://localhost:5173.
  - In-memory storage (users, sessions, wallets, support messages). Demo-only.
- Docker
  - docker-compose up -d launches both web (8080) and api (4000).
  - Web is built and served via a tiny static server (scripts/static-server.mjs).

Quick Start (no Docker)
1) Install deps
   npm install
2) Start the API in another terminal
   node server/index.js
3) Dev/Build the web (uses scripts/build.mjs runner)
   npm run dev   # build once for preview
   npm run build # production build to dist/
4) Serve dist locally (optional)
   node scripts/static-server.mjs
5) Open http://localhost:8080 (if using static server) or http://localhost:5173 for your own dev server.
   The frontend will call http://localhost:4000 (backend) and gracefully fallback to local demo if backend is unavailable.

Docker One-Command
- Build & run:
  docker-compose up -d
- Open:
  - Web: http://localhost:8080
  - API: http://localhost:4000
- Logs:
  docker logs -f betx-web
  docker logs -f betx-api
- Stop:
  docker-compose down

Auth Flow (demo)
- Register on Sign Up (email + >=6 char password). Email uniqueness enforced.
- Sign In sets cookies (access/refresh) and the frontend stores a light session for header/menu display.
- Wallet page shows a local demo wallet; API also exposes /wallet/summary (used by future extensions).

Games
- 6 titles exposed via GET /games and mirrored in the frontend directory. Dice includes a simple demo modal (frontend).

Support
- Frontend support chat persists locally; backend provides /support/messages for authenticated users.

Configuration
- API env: FRONT_ORIGIN to allow multiple front origins (comma-separated). Default: http://localhost:8080,http://localhost:5173
- Web connects to API at http://localhost:4000 by default (see src/api/client.ts). You can override at runtime by setting window.__BETX_API_BASE__ before app boot.

Security & Limitations
- Demo only. Do NOT use real credentials. Passwords are stored in memory without hashing.
- Cookies are HttpOnly + SameSite=Lax but not Secure (for local http). Use Secure in production over HTTPS.
- Data is in-memory; restarts reset everything.

Project Structure (highlights)
- src/
  - App.tsx — Router + Root Layout (global background, ScrollToTop, ErrorBoundary)
  - components/ — layout, forms, common UI
  - pages/ — Home, About, Games, Blog(+Detail), Contact, Support, Payments, Legal, Wallet, 404
  - api/ — typed client and types for the mock backend
  - i18n.ts — i18n bootstrap (English)
- server/index.js — zero-deps mock backend (Node http)
- scripts/build.mjs — esbuild + tailwind build
- scripts/static-server.mjs — zero-deps SPA static server
- Dockerfile.api / Dockerfile.web / docker-compose.yml — containerization

Troubleshooting
- Port conflicts: Ensure 8080 and 4000 are free or adjust docker-compose.yml.
- CORS errors: Access via http://localhost:8080 (or http://localhost:5173 in dev). The backend allows these origins by default.
- Build failed with “Expected */ to terminate multi-line comment”: This repo ships a fixed src/pages/Games.tsx. If you still see errors, clear cache and rebuild.

License
- For demo and educational purposes only.
