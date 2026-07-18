BEGIN;

CREATE TABLE IF NOT EXISTS lizlottery.audit_events (
    id bigint PRIMARY KEY,
    action text NOT NULL,
    detail text,
    actor_username text,
    user_id bigint REFERENCES lizlottery.users(id),
    branch_id bigint REFERENCES lizlottery.branches(id),
    device_id bigint REFERENCES lizlottery.devices(id),
    device_code text,
    target text,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    previous_hash text,
    event_hash text,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_audit_event_hash
    ON lizlottery.audit_events (event_hash)
    WHERE event_hash IS NOT NULL AND btrim(event_hash) <> '';
CREATE INDEX IF NOT EXISTS ix_audit_created
    ON lizlottery.audit_events (created_at DESC);

CREATE TABLE IF NOT EXISTS lizlottery.audit_archives (
    archive_id text PRIMARY KEY,
    batch_id text,
    archive_mode text,
    archived_at timestamptz NOT NULL,
    archived_by text,
    audit_record jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS lizlottery.deleted_ticket_archives (
    archive_id text PRIMARY KEY,
    deleted_at timestamptz NOT NULL,
    deleted_by text,
    delete_reason text,
    branch_id bigint,
    ticket_snapshot jsonb NOT NULL,
    payments_snapshot jsonb NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS lizlottery.recovery_log (
    id bigserial PRIMARY KEY,
    action text,
    detail text,
    payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lizlottery.hardware_acceptance_runs (
    id bigint PRIMARY KEY,
    client_run_id text,
    device_code text,
    status text,
    passed boolean,
    report jsonb NOT NULL,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_hardware_acceptance_client_device
    ON lizlottery.hardware_acceptance_runs (client_run_id, lower(device_code))
    WHERE client_run_id IS NOT NULL AND device_code IS NOT NULL;

CREATE TABLE IF NOT EXISTS lizlottery.go_live_approvals (
    id text PRIMARY KEY,
    approved_at timestamptz NOT NULL,
    approved_by text,
    source_digest text,
    payload jsonb NOT NULL,
    revoked_at timestamptz,
    revoked_by text,
    revoke_reason text
);

CREATE TABLE IF NOT EXISTS lizlottery.deployment_rollback_requests (
    id text PRIMARY KEY,
    requested_at timestamptz NOT NULL,
    requested_by text,
    reason text,
    status text,
    payload jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS lizlottery.sync_revisions (
    stream text PRIMARY KEY,
    revision bigint NOT NULL DEFAULT 0,
    updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO lizlottery.sync_revisions(stream, revision)
VALUES ('data', 0), ('settings', 0), ('results', 0)
ON CONFLICT (stream) DO NOTHING;

CREATE TABLE IF NOT EXISTS lizlottery.outbox_events (
    id bigserial PRIMARY KEY,
    event_type text NOT NULL,
    aggregate_type text,
    aggregate_id text,
    branch_id bigint,
    revision bigint,
    payload jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    available_at timestamptz NOT NULL DEFAULT now(),
    published_at timestamptz,
    attempts integer NOT NULL DEFAULT 0,
    last_error text
);
CREATE INDEX IF NOT EXISTS ix_outbox_pending
    ON lizlottery.outbox_events (available_at, id)
    WHERE published_at IS NULL;

CREATE TABLE IF NOT EXISTS lizlottery.sync_change_log (
    revision bigserial PRIMARY KEY,
    stream text NOT NULL,
    entity_type text NOT NULL,
    entity_id text NOT NULL,
    operation text NOT NULL,
    branch_id bigint,
    payload jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_sync_changes_after
    ON lizlottery.sync_change_log (stream, revision);

CREATE TABLE IF NOT EXISTS lizlottery.ws_auth_tickets (
    id bigserial PRIMARY KEY,
    ticket_hash text NOT NULL,
    session_id bigint NOT NULL REFERENCES lizlottery.sessions(id) ON DELETE CASCADE,
    user_id bigint NOT NULL REFERENCES lizlottery.users(id) ON DELETE CASCADE,
    device_id bigint REFERENCES lizlottery.devices(id) ON DELETE CASCADE,
    device_code text,
    hardware_id text,
    client_type text,
    expires_at timestamptz NOT NULL,
    used_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_ws_auth_ticket_hash
    ON lizlottery.ws_auth_tickets (ticket_hash);
CREATE INDEX IF NOT EXISTS ix_ws_auth_ticket_expiry
    ON lizlottery.ws_auth_tickets (expires_at)
    WHERE used_at IS NULL;

CREATE TABLE IF NOT EXISTS lizlottery.legacy_collection_records (
    collection_name text NOT NULL,
    record_key text NOT NULL,
    payload jsonb NOT NULL,
    imported_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (collection_name, record_key)
);

COMMIT;
