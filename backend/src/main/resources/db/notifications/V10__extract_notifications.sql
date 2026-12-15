CREATE SCHEMA featureflow_notifications;
ALTER TABLE public.notifications SET SCHEMA featureflow_notifications;

CREATE TABLE featureflow_notifications.deleted_accounts (
    user_id BIGINT PRIMARY KEY
);

CREATE TABLE public.notification_outbox (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    operation VARCHAR(16) NOT NULL CHECK (operation IN ('CREATE', 'DELETE_ACCOUNT')),
    type VARCHAR(255),
    title VARCHAR(255),
    message VARCHAR(255),
    feature_id BIGINT,
    created_at TIMESTAMP NOT NULL
);
