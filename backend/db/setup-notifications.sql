\getenv notifications_password NOTIFICATIONS_DB_PASSWORD

SELECT 'CREATE ROLE featureflow_notifications LOGIN'
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'featureflow_notifications')
\gexec

ALTER ROLE featureflow_notifications PASSWORD :'notifications_password';
ALTER SCHEMA featureflow_notifications OWNER TO featureflow_notifications;
ALTER TABLE featureflow_notifications.notifications OWNER TO featureflow_notifications;
ALTER TABLE featureflow_notifications.deleted_accounts OWNER TO featureflow_notifications;
GRANT USAGE ON SCHEMA public TO featureflow_notifications;
GRANT SELECT, DELETE ON public.notification_outbox TO featureflow_notifications;
