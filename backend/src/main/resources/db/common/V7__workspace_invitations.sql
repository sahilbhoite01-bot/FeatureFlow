CREATE TABLE workspace_invitations (
    id VARCHAR(36) PRIMARY KEY,
    company_id BIGINT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    invited_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    email VARCHAR(255) NOT NULL,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    role VARCHAR(24) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    accepted_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT ck_workspace_invite_role CHECK (role IN ('ADMIN','PRODUCT_MANAGER','MODERATOR','VIEWER'))
);

CREATE INDEX idx_workspace_invite_company ON workspace_invitations (company_id, expires_at);
