# AgriMarket backend

The production backend is implemented with Next.js route handlers, TypeScript,
PostgreSQL and server-side sessions in `apps/web`. The Flask application remains
only as a migration reference and should not be deployed alongside it.

## Setup

1. Create PostgreSQL 15 or newer.
2. Apply the SQL files in `migrations/` in numerical order.
3. Set the variables in `.env.example`, using independent random values for
   `SECRET_KEY`, `SESSION_SECRET`, database credentials and indexer credentials.
4. From `apps/web`, run `npm ci`, `npm test`, then `npm run build`.

## API surface

| Area | Routes |
|---|---|
| Session | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Wallet ownership | `POST /api/auth/wallet/challenge`, `POST /api/auth/wallet/verify` |
| Products | `GET/POST /api/products`, `GET/PATCH /api/products/:id` |
| Orders | `GET/POST /api/orders`, `PATCH /api/orders/:id/status` |
| Escrow | `POST /api/orders/:id/escrow`, `POST /api/blockchain/events` |
| Traceability | `GET/POST /api/trace/:productId` |
| Intelligence | `POST /api/ai/market-insight` |
| Operations | `GET /api/health`, `GET /api/admin/audit` |

## Invariants

- Product quantity is reserved inside the same database transaction that creates
  an order. Concurrent buyers cannot oversell one lot.
- Cancelling an unfunded order restores inventory exactly once.
- An order can only move through the declared state transition table.
- `funded`, `completed`, `disputed` and blockchain-refund states are reconciled
  from authenticated, idempotent chain events.
- Wallet addresses are linked only after signature verification of a short-lived
  account-specific nonce.
- AI requests require authentication, are limited per account, and keep an
  operational record without storing the full prompt.
- Public traceability exposes evidence hashes, not private evidence locations.
- Material writes create audit events.

## Deployment responsibilities

- Put the API behind TLS and a trusted reverse proxy.
- Run migrations as a release step, never from request handlers.
- Use a connection pooler for serverless PostgreSQL.
- Give the blockchain indexer a dedicated secret and rotate it periodically.
- Run at least two independent chain RPC providers and wait for an appropriate
  confirmation depth before posting events.
- Add a production SMS provider, account recovery, moderation operations and a
  smart-contract audit before accepting real funds.
- Back up PostgreSQL, test restoration and monitor health, authentication
  failures, inventory conflicts, AI failures and chain-reconciliation lag.
