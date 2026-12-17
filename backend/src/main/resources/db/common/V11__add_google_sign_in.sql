ALTER TABLE users ADD COLUMN google_subject VARCHAR(255);
ALTER TABLE users ADD CONSTRAINT users_google_subject_unique UNIQUE (google_subject);
ALTER TABLE auth_sessions ADD COLUMN personal_only BOOLEAN NOT NULL DEFAULT FALSE;
