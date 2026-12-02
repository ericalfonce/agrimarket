CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('farmer', 'buyer', 'admin', 'inspector', 'logistics')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'suspended')),
    country_code CHAR(2),
    verification_level SMALLINT NOT NULL DEFAULT 0 CHECK (verification_level BETWEEN 0 AND 3),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES users(id),
    name TEXT NOT NULL,
    commodity_code TEXT,
    lot_number TEXT NOT NULL,
    harvest_date DATE,
    grade TEXT,
    certification_ids TEXT[] NOT NULL DEFAULT '{}',
    country_code CHAR(2),
    location TEXT NOT NULL,
    quantity NUMERIC(18, 3) NOT NULL CHECK (quantity >= 0),
    unit_code TEXT NOT NULL DEFAULT 'KGM',
    price NUMERIC(18, 4) NOT NULL CHECK (price >= 0),
    currency_code CHAR(3) NOT NULL DEFAULT 'USD',
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('draft', 'available', 'reserved', 'sold', 'recalled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (farmer_id, lot_number)
);

CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id UUID NOT NULL REFERENCES users(id),
    product_id UUID NOT NULL REFERENCES products(id),
    quantity NUMERIC(18, 3) NOT NULL CHECK (quantity > 0),
    total_price NUMERIC(18, 4) NOT NULL CHECK (total_price >= 0),
    currency_code CHAR(3) NOT NULL,
    incoterm TEXT,
    delivery_location TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'funded', 'shipped', 'delivered', 'disputed', 'completed', 'cancelled')),
    blockchain_network TEXT,
    escrow_trade_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trace_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id),
    event_type TEXT NOT NULL,
    actor_id UUID REFERENCES users(id),
    event_time TIMESTAMPTZ NOT NULL,
    location TEXT,
    evidence_uri TEXT,
    evidence_sha256 CHAR(64),
    blockchain_tx_hash TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_available ON products(status, country_code, name);
CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_trace_product_time ON trace_events(product_id, event_time);
