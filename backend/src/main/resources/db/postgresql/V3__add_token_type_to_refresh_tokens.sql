ALTER TABLE refresh_tokens ADD COLUMN IF NOT EXISTS token_type VARCHAR(20) NOT NULL DEFAULT 'USER';
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token_type ON refresh_tokens(token_type);
