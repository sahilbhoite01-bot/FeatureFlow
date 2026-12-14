ALTER TABLE features ADD COLUMN released_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE features ADD COLUMN release_notes VARCHAR(4000);
CREATE INDEX idx_features_changelog ON features (company_id, status, released_at);
