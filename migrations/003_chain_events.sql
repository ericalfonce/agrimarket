CREATE TABLE IF NOT EXISTS chain_events (
    network TEXT NOT NULL,
    transaction_hash TEXT NOT NULL,
    log_index INTEGER NOT NULL,
    event_name TEXT NOT NULL,
    trade_id TEXT NOT NULL,
    block_number BIGINT NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}',
    processed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (network, transaction_hash, log_index)
);

CREATE INDEX IF NOT EXISTS idx_chain_trade ON chain_events(trade_id, block_number);

CREATE TABLE IF NOT EXISTS wallet_nonces (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    nonce TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
