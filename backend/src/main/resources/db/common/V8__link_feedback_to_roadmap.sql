ALTER TABLE feedback ADD COLUMN feature_id BIGINT REFERENCES features(id) ON DELETE SET NULL;
ALTER TABLE feedback ADD COLUMN promoted_at TIMESTAMP WITH TIME ZONE;
CREATE UNIQUE INDEX uk_feedback_feature ON feedback (feature_id);
