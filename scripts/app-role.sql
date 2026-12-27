-- Gives the role "clipbomber_app" exactly what the app needs: rows, no tables. Run it as the owner of the database after the
-- migrations, and let DATABASE_URL use this role. The migrations keep using the owner, in DATABASE_URL_UNPOOLED.
--
--   create role clipbomber_app login password '<a long random password>';
grant usage on schema public to clipbomber_app;
grant select, insert, update, delete on all tables in schema public to clipbomber_app;
revoke update, delete on audit_log from clipbomber_app;
revoke insert, update, delete on schema_migrations from clipbomber_app;
alter default privileges in schema public grant select, insert, update, delete on tables to clipbomber_app;
