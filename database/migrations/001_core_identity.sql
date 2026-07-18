BEGIN;

CREATE SCHEMA IF NOT EXISTS lizlottery;

CREATE TABLE IF NOT EXISTS lizlottery.schema_migrations (
    version text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now(),
    checksum_sha256 text NOT NULL
);

CREATE OR REPLACE FUNCTION lizlottery.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

CREATE TABLE IF NOT EXISTS lizlottery.app_meta (
    key text PRIMARY KEY,
    value jsonb NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lizlottery.app_settings (
    id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    data jsonb NOT NULL DEFAULT '{}'::jsonb,
    data_revision bigint NOT NULL DEFAULT 0,
    settings_revision bigint NOT NULL DEFAULT 0,
    result_revision bigint NOT NULL DEFAULT 0,
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lizlottery.permissions (
    code text PRIMARY KEY,
    description text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lizlottery.roles (
    id bigint PRIMARY KEY,
    name text NOT NULL,
    code text NOT NULL,
    active boolean NOT NULL DEFAULT true,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_roles_code_ci
    ON lizlottery.roles (lower(code));

CREATE TABLE IF NOT EXISTS lizlottery.role_permissions (
    role_id bigint NOT NULL REFERENCES lizlottery.roles(id) ON DELETE CASCADE,
    permission_code text NOT NULL REFERENCES lizlottery.permissions(code) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_code)
);

CREATE TABLE IF NOT EXISTS lizlottery.branches (
    id bigint PRIMARY KEY,
    code text NOT NULL,
    name text NOT NULL,
    active boolean NOT NULL DEFAULT true,
    license_active boolean NOT NULL DEFAULT true,
    license_expires_at timestamptz,
    license_key text,
    address text,
    phone text,
    commission_percent numeric(9,4) NOT NULL DEFAULT 0,
    can_pay_other_branches boolean NOT NULL DEFAULT false,
    managed_by_user_id bigint,
    workspace_settings jsonb NOT NULL DEFAULT '{}'::jsonb,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_branches_code_ci
    ON lizlottery.branches (lower(code));

CREATE TABLE IF NOT EXISTS lizlottery.users (
    id bigint PRIMARY KEY,
    username text NOT NULL,
    password_hash text NOT NULL,
    name text NOT NULL,
    role_id bigint NOT NULL REFERENCES lizlottery.roles(id),
    primary_branch_id bigint REFERENCES lizlottery.branches(id),
    managed_by_user_id bigint REFERENCES lizlottery.users(id),
    active boolean NOT NULL DEFAULT true,
    blocked boolean NOT NULL DEFAULT false,
    temp_password text,
    last_login_at timestamptz,
    last_device_code text,
    last_device_id bigint,
    password_changed_at timestamptz,
    lottery_access_mode text NOT NULL DEFAULT 'all',
    admin_theme text,
    admin_design_id text,
    device_limit integer NOT NULL DEFAULT -1,
    module_permissions jsonb NOT NULL DEFAULT '{}'::jsonb,
    workspace_settings jsonb NOT NULL DEFAULT '{}'::jsonb,
    admin_grants jsonb NOT NULL DEFAULT '[]'::jsonb,
    admin_service_keys jsonb NOT NULL DEFAULT '[]'::jsonb,
    super_pale_pairs jsonb NOT NULL DEFAULT '[]'::jsonb,
    super_pale_blocked_pairs jsonb NOT NULL DEFAULT '[]'::jsonb,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_username_ci
    ON lizlottery.users (lower(username));

ALTER TABLE lizlottery.branches
    DROP CONSTRAINT IF EXISTS fk_branches_managed_by;
ALTER TABLE lizlottery.branches
    ADD CONSTRAINT fk_branches_managed_by
    FOREIGN KEY (managed_by_user_id)
    REFERENCES lizlottery.users(id)
    DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE IF NOT EXISTS lizlottery.user_branches (
    user_id bigint NOT NULL REFERENCES lizlottery.users(id) ON DELETE CASCADE,
    branch_id bigint NOT NULL REFERENCES lizlottery.branches(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, branch_id)
);

CREATE TABLE IF NOT EXISTS lizlottery.lotteries (
    id bigint PRIMARY KEY,
    name text NOT NULL,
    group_name text NOT NULL DEFAULT 'Dominicanas',
    active boolean NOT NULL DEFAULT true,
    open_time text,
    close_time text,
    allowed_types jsonb NOT NULL DEFAULT '[]'::jsonb,
    max_by_number numeric(14,2) NOT NULL DEFAULT 0,
    short_code text,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_lotteries_name_ci
    ON lizlottery.lotteries (lower(name));

CREATE TABLE IF NOT EXISTS lizlottery.user_lotteries (
    user_id bigint NOT NULL REFERENCES lizlottery.users(id) ON DELETE CASCADE,
    lottery_id bigint NOT NULL REFERENCES lizlottery.lotteries(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, lottery_id)
);

CREATE TABLE IF NOT EXISTS lizlottery.devices (
    id bigint PRIMARY KEY,
    code text NOT NULL,
    enrollment_code text,
    name text,
    branch_id bigint REFERENCES lizlottery.branches(id),
    user_id bigint REFERENCES lizlottery.users(id),
    type text,
    model text,
    android_version text,
    android_id text,
    imei text,
    hardware_fingerprint text,
    installation_id text,
    ip_address text,
    apk_version text,
    device_public_key text,
    device_public_key_sha256 text,
    authorized boolean NOT NULL DEFAULT false,
    blocked boolean NOT NULL DEFAULT false,
    linked boolean NOT NULL DEFAULT true,
    activated_at timestamptz,
    last_seen_at timestamptz,
    proof_bound_at timestamptz,
    repair_claim_expires_at timestamptz,
    module_permissions jsonb,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_devices_code_ci
    ON lizlottery.devices (lower(code));
CREATE UNIQUE INDEX IF NOT EXISTS uq_devices_enrollment_code_ci
    ON lizlottery.devices (lower(enrollment_code))
    WHERE enrollment_code IS NOT NULL AND btrim(enrollment_code) <> '';
CREATE UNIQUE INDEX IF NOT EXISTS uq_devices_hardware_ci
    ON lizlottery.devices (lower(hardware_fingerprint))
    WHERE hardware_fingerprint IS NOT NULL AND btrim(hardware_fingerprint) <> '';
CREATE UNIQUE INDEX IF NOT EXISTS uq_devices_installation_ci
    ON lizlottery.devices (lower(installation_id))
    WHERE installation_id IS NOT NULL AND btrim(installation_id) <> '';
CREATE UNIQUE INDEX IF NOT EXISTS uq_devices_public_key_sha256
    ON lizlottery.devices (device_public_key_sha256)
    WHERE device_public_key_sha256 IS NOT NULL AND btrim(device_public_key_sha256) <> '';

CREATE TABLE IF NOT EXISTS lizlottery.device_keys (
    id bigserial PRIMARY KEY,
    device_id bigint NOT NULL REFERENCES lizlottery.devices(id) ON DELETE CASCADE,
    public_key text NOT NULL,
    public_key_sha256 text NOT NULL,
    status text NOT NULL DEFAULT 'ACTIVE',
    bound_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz,
    revoke_reason text,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_device_keys_active_hash
    ON lizlottery.device_keys (public_key_sha256)
    WHERE status = 'ACTIVE' AND revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS lizlottery.device_assignment_history (
    id bigserial PRIMARY KEY,
    device_id bigint NOT NULL REFERENCES lizlottery.devices(id) ON DELETE CASCADE,
    user_id bigint REFERENCES lizlottery.users(id),
    branch_id bigint REFERENCES lizlottery.branches(id),
    assigned_at timestamptz NOT NULL DEFAULT now(),
    unassigned_at timestamptz,
    assigned_by_user_id bigint REFERENCES lizlottery.users(id),
    reason text,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS lizlottery.sessions (
    id bigint PRIMARY KEY,
    token_hash text NOT NULL,
    user_id bigint NOT NULL REFERENCES lizlottery.users(id) ON DELETE CASCADE,
    username_snapshot text,
    device_code text,
    hardware_id text,
    client_type text NOT NULL DEFAULT 'web',
    ip_address text,
    offline_until text,
    created_at timestamptz NOT NULL,
    last_seen_at timestamptz NOT NULL,
    expires_at timestamptz NOT NULL,
    idle_expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    revoke_reason text,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_sessions_token_hash
    ON lizlottery.sessions (token_hash);
CREATE INDEX IF NOT EXISTS ix_sessions_user_active
    ON lizlottery.sessions (user_id, expires_at);
CREATE INDEX IF NOT EXISTS ix_sessions_device_active
    ON lizlottery.sessions (lower(device_code), expires_at);

CREATE TRIGGER trg_roles_updated_at
BEFORE UPDATE ON lizlottery.roles
FOR EACH ROW EXECUTE FUNCTION lizlottery.touch_updated_at();

CREATE TRIGGER trg_branches_updated_at
BEFORE UPDATE ON lizlottery.branches
FOR EACH ROW EXECUTE FUNCTION lizlottery.touch_updated_at();

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON lizlottery.users
FOR EACH ROW EXECUTE FUNCTION lizlottery.touch_updated_at();

CREATE TRIGGER trg_lotteries_updated_at
BEFORE UPDATE ON lizlottery.lotteries
FOR EACH ROW EXECUTE FUNCTION lizlottery.touch_updated_at();

CREATE TRIGGER trg_devices_updated_at
BEFORE UPDATE ON lizlottery.devices
FOR EACH ROW EXECUTE FUNCTION lizlottery.touch_updated_at();

COMMIT;
