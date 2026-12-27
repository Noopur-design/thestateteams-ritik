drop table jobs, idempotency_keys, rate_limits, audit_log, payments, paper_items, papers, leads, clients, business, uploads, site_versions, site_parts, recovery_codes, user_tokens, sessions, users;
drop function refuse_change();
drop function touch_updated_at();
do $$
begin
  execute format('alter database %I reset statement_timeout', current_database());
  execute format('alter database %I reset idle_in_transaction_session_timeout', current_database());
end $$;
