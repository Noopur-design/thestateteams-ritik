import pg from "pg";

/** Every file starts with an empty database, so that no test meets what another one left behind. The audit log has to be asked twice. */
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(`
  do $$
  begin
    alter table audit_log disable trigger user;
    execute (select 'truncate ' || string_agg(quote_ident(tablename), ', ') || ' cascade' from pg_tables where schemaname = 'public' and tablename <> 'schema_migrations');
    alter table audit_log enable trigger user;
  end $$`);
await client.end();
