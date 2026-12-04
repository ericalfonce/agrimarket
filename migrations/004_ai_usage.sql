CREATE TABLE IF NOT EXISTS ai_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    feature TEXT NOT NULL,
    input_hash CHAR(64) NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('started','completed','failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_ai_user_created ON ai_requests(user_id, created_at DESC);
