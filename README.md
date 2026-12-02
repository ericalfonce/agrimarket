# AgriMarket

AgriMarket is an early-stage agricultural marketplace for farmers and buyers.
The current application is a foundation, not yet a production-ready global
commodity exchange.

## Local setup

1. Create a PostgreSQL database.
2. Copy `.env.example` to `.env` and set strong values.
3. Apply `migrations/001_marketplace_foundation.sql`.
4. Install dependencies with `pip install -r requirements.txt`.
5. Export the environment variables and run `gunicorn app:app`.

Never expose database credentials, AI keys, or blockchain private keys to the
browser. The application intentionally does not accept or store a blockchain
private key.

## AI market assistant

Authenticated clients can call `POST /api/ai/market-insight` with:

```json
{"crop":"coffee","location":"Mbeya, TZ","quantity":"500 kg","currency":"TZS"}
```

Set `AI_API_KEY`, `AI_API_URL`, and `AI_MODEL` to enable it. The assistant is
instructed not to invent live prices. Production price intelligence must use
licensed, timestamped market and weather data with source attribution.

## Blockchain

`contracts/AgriTradeEscrow.sol` documents the intended stablecoin escrow and
trade-document anchoring boundary. It is deliberately non-deployable until the
settlement rules, jurisdiction, supported token, arbitration process, oracle
model, and independent smart-contract audit are complete. PostgreSQL remains
the system of record; a blockchain stores settlement and document hashes, not
personal data or large files.

## Verification

```bash
python -m unittest discover -s tests -v
python -m py_compile app.py services/*.py
```

See [docs/GLOBAL_MARKET_ROADMAP.md](docs/GLOBAL_MARKET_ROADMAP.md) for the
production roadmap and launch gates.
