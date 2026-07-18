BEGIN;

CREATE TABLE IF NOT EXISTS lizlottery.customers (
    id bigint PRIMARY KEY,
    name text NOT NULL,
    phone text,
    branch_id bigint REFERENCES lizlottery.branches(id),
    managed_by_user_id bigint REFERENCES lizlottery.users(id),
    tickets_count integer NOT NULL DEFAULT 0,
    sold_total numeric(16,2) NOT NULL DEFAULT 0,
    prize_total numeric(16,2) NOT NULL DEFAULT 0,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lizlottery.tickets (
    id bigint PRIMARY KEY,
    code text NOT NULL,
    client_sale_id text,
    local_id text,
    branch_id bigint NOT NULL REFERENCES lizlottery.branches(id),
    user_id bigint NOT NULL REFERENCES lizlottery.users(id),
    customer_id bigint REFERENCES lizlottery.customers(id),
    customer_name text,
    customer_phone text,
    total numeric(16,2) NOT NULL DEFAULT 0,
    status text NOT NULL,
    prize numeric(16,2) NOT NULL DEFAULT 0,
    paid_amount numeric(16,2) NOT NULL DEFAULT 0,
    cancel_reason text,
    canceled_at timestamptz,
    canceled_by_user_id bigint REFERENCES lizlottery.users(id),
    duplicated_from text,
    thermal_text text,
    prize_canceled boolean NOT NULL DEFAULT false,
    prize_cancel_reason text,
    prize_canceled_at timestamptz,
    prize_canceled_by_user_id bigint REFERENCES lizlottery.users(id),
    last_payment_branch_id bigint REFERENCES lizlottery.branches(id),
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_tickets_code_ci
    ON lizlottery.tickets (lower(code));
CREATE UNIQUE INDEX IF NOT EXISTS uq_tickets_client_sale_id
    ON lizlottery.tickets (client_sale_id)
    WHERE client_sale_id IS NOT NULL AND btrim(client_sale_id) <> '';
CREATE INDEX IF NOT EXISTS ix_tickets_branch_created
    ON lizlottery.tickets (branch_id, created_at DESC);
CREATE INDEX IF NOT EXISTS ix_tickets_user_created
    ON lizlottery.tickets (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS ix_tickets_status_created
    ON lizlottery.tickets (status, created_at DESC);

CREATE TABLE IF NOT EXISTS lizlottery.ticket_plays (
    id bigint PRIMARY KEY,
    ticket_id bigint NOT NULL REFERENCES lizlottery.tickets(id) ON DELETE CASCADE,
    lottery_id bigint NOT NULL REFERENCES lizlottery.lotteries(id),
    linked_lottery_id bigint REFERENCES lizlottery.lotteries(id),
    lottery_name_snapshot text,
    linked_lottery_name_snapshot text,
    play_type text NOT NULL,
    number_value text NOT NULL,
    raw_number text,
    amount numeric(16,2) NOT NULL,
    position integer NOT NULL DEFAULT 0,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS ix_ticket_plays_ticket
    ON lizlottery.ticket_plays (ticket_id, position);
CREATE INDEX IF NOT EXISTS ix_ticket_plays_limit_lookup
    ON lizlottery.ticket_plays (lottery_id, play_type, number_value);

CREATE TABLE IF NOT EXISTS lizlottery.payments (
    id bigint PRIMARY KEY,
    ticket_id bigint NOT NULL REFERENCES lizlottery.tickets(id),
    code_snapshot text,
    ticket_branch_id bigint REFERENCES lizlottery.branches(id),
    paid_at_branch_id bigint REFERENCES lizlottery.branches(id),
    user_id bigint REFERENCES lizlottery.users(id),
    amount numeric(16,2) NOT NULL,
    cross_branch boolean NOT NULL DEFAULT false,
    reversed_at timestamptz,
    reversed_by_user_id bigint REFERENCES lizlottery.users(id),
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_payments_ticket
    ON lizlottery.payments (ticket_id, created_at DESC);
CREATE INDEX IF NOT EXISTS ix_payments_branch
    ON lizlottery.payments (paid_at_branch_id, created_at DESC);

CREATE TABLE IF NOT EXISTS lizlottery.cash_sessions (
    id bigint PRIMARY KEY,
    branch_id bigint NOT NULL REFERENCES lizlottery.branches(id),
    user_id bigint NOT NULL REFERENCES lizlottery.users(id),
    opening_amount numeric(16,2) NOT NULL DEFAULT 0,
    closing_amount numeric(16,2),
    status text NOT NULL,
    opened_at timestamptz NOT NULL,
    closed_at timestamptz,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS lizlottery.cash_movements (
    id bigint PRIMARY KEY,
    cash_session_id bigint REFERENCES lizlottery.cash_sessions(id),
    branch_id bigint NOT NULL REFERENCES lizlottery.branches(id),
    user_id bigint REFERENCES lizlottery.users(id),
    movement_type text NOT NULL,
    amount numeric(16,2) NOT NULL,
    concept text,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_cash_movements_branch_created
    ON lizlottery.cash_movements (branch_id, created_at DESC);

CREATE TABLE IF NOT EXISTS lizlottery.daily_closures (
    id bigint PRIMARY KEY,
    closure_date date NOT NULL,
    branch_id bigint NOT NULL REFERENCES lizlottery.branches(id),
    managed_by_user_id bigint REFERENCES lizlottery.users(id),
    closed_by_user_id bigint REFERENCES lizlottery.users(id),
    totals jsonb NOT NULL DEFAULT '{}'::jsonb,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_daily_closures_branch_date
    ON lizlottery.daily_closures (branch_id, closure_date);

CREATE TABLE IF NOT EXISTS lizlottery.special_limits (
    id bigint PRIMARY KEY,
    branch_id bigint REFERENCES lizlottery.branches(id),
    lottery_id bigint REFERENCES lizlottery.lotteries(id),
    managed_by_user_id bigint REFERENCES lizlottery.users(id),
    play_type text,
    number_value text,
    max_amount numeric(16,2) NOT NULL,
    active boolean NOT NULL DEFAULT true,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lizlottery.lottery_results (
    id bigint PRIMARY KEY,
    lottery_id bigint NOT NULL REFERENCES lizlottery.lotteries(id),
    lottery_name_snapshot text,
    draw_date date NOT NULL,
    draw_time text,
    draw_name text,
    first_number text NOT NULL,
    second_number text,
    third_number text,
    fourth_number text,
    source text,
    user_id bigint REFERENCES lizlottery.users(id),
    revision integer NOT NULL DEFAULT 1,
    draw_key text,
    requires_master_review boolean NOT NULL DEFAULT false,
    registered_at timestamptz,
    registered_date date,
    published_at timestamptz,
    last_seen_at timestamptz,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_results_draw_identity
    ON lizlottery.lottery_results (
        lottery_id,
        draw_date,
        coalesce(draw_time, '')
    );
CREATE INDEX IF NOT EXISTS ix_results_date
    ON lizlottery.lottery_results (draw_date DESC, draw_time DESC);

CREATE TABLE IF NOT EXISTS lizlottery.result_history (
    id bigserial PRIMARY KEY,
    result_id bigint,
    event_type text NOT NULL,
    actor_username text,
    result_snapshot jsonb NOT NULL,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lizlottery.result_conflicts (
    id text PRIMARY KEY,
    conflict_key text NOT NULL,
    status text NOT NULL,
    candidate jsonb NOT NULL,
    current_results jsonb NOT NULL DEFAULT '[]'::jsonb,
    resolved_at timestamptz,
    resolved_by text,
    resolution_note text,
    approved_result_id bigint,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_result_conflicts_status
    ON lizlottery.result_conflicts (status, created_at DESC);

CREATE TABLE IF NOT EXISTS lizlottery.result_ledger (
    id bigint PRIMARY KEY,
    result_id bigint,
    dedupe_key text,
    event_type text NOT NULL,
    actor_username text,
    payload jsonb NOT NULL,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_result_ledger_dedupe
    ON lizlottery.result_ledger (dedupe_key)
    WHERE dedupe_key IS NOT NULL AND btrim(dedupe_key) <> '';

CREATE TABLE IF NOT EXISTS lizlottery.result_sources (
    id bigint PRIMARY KEY,
    name text NOT NULL,
    source_url text NOT NULL,
    source_type text,
    lottery_id bigint REFERENCES lizlottery.lotteries(id),
    default_lottery_id bigint REFERENCES lizlottery.lotteries(id),
    priority integer NOT NULL DEFAULT 1,
    active boolean NOT NULL DEFAULT true,
    mapping_approved_at timestamptz,
    mapping_approved_by text,
    config_fingerprint text,
    config jsonb NOT NULL DEFAULT '{}'::jsonb,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lizlottery.result_source_logs (
    id bigserial PRIMARY KEY,
    source_id bigint REFERENCES lizlottery.result_sources(id) ON DELETE SET NULL,
    level text,
    message text,
    payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lizlottery.result_preview_audit (
    id bigint PRIMARY KEY,
    source_id bigint REFERENCES lizlottery.result_sources(id) ON DELETE SET NULL,
    actor_username text,
    action text,
    payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lizlottery.printers (
    id bigint PRIMARY KEY,
    name text NOT NULL,
    printer_type text,
    width text,
    branch_id bigint REFERENCES lizlottery.branches(id),
    device_id bigint REFERENCES lizlottery.devices(id),
    is_default boolean NOT NULL DEFAULT false,
    active boolean NOT NULL DEFAULT true,
    connection jsonb NOT NULL DEFAULT '{}'::jsonb,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lizlottery.print_jobs (
    id bigint PRIMARY KEY,
    client_print_id text,
    ticket_id bigint REFERENCES lizlottery.tickets(id),
    code_snapshot text,
    printer_id bigint REFERENCES lizlottery.printers(id),
    printer_type text,
    width text,
    status text NOT NULL,
    attempts integer NOT NULL DEFAULT 0,
    thermal_text text,
    created_by text,
    error_message text,
    legacy_data jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_print_jobs_client_id
    ON lizlottery.print_jobs (client_print_id)
    WHERE client_print_id IS NOT NULL AND btrim(client_print_id) <> '';

COMMIT;
