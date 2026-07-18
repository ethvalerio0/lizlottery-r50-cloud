#!/usr/bin/env node
'use strict';

const { Client } = require('pg');
const { poolConfig } = require('./connection');

const requiredTables = [
  'app_meta', 'app_settings', 'roles', 'permissions', 'role_permissions',
  'branches', 'users', 'devices', 'device_keys', 'sessions', 'lotteries',
  'tickets', 'ticket_plays', 'payments', 'customers', 'lottery_results',
  'audit_events', 'sync_revisions', 'outbox_events', 'sync_change_log',
  'ws_auth_tickets', 'schema_migrations'
];

const requiredIndexes = [
  'uq_users_username_ci', 'uq_branches_code_ci', 'uq_devices_code_ci',
  'uq_devices_enrollment_code_ci', 'uq_devices_hardware_ci',
  'uq_devices_installation_ci', 'uq_devices_public_key_sha256',
  'uq_sessions_token_hash', 'uq_tickets_code_ci',
  'uq_tickets_client_sale_id', 'uq_results_draw_identity',
  'uq_ws_auth_ticket_hash'
];

async function main() {
  const client = new Client(poolConfig());
  await client.connect();
  try {
    const tables = await client.query(`
      SELECT tablename
      FROM pg_catalog.pg_tables
      WHERE schemaname = 'lizlottery'
    `);
    const indexes = await client.query(`
      SELECT indexname
      FROM pg_catalog.pg_indexes
      WHERE schemaname = 'lizlottery'
    `);
    const migrations = await client.query(`
      SELECT version, checksum_sha256
      FROM lizlottery.schema_migrations
      ORDER BY version
    `);

    const tableSet = new Set(tables.rows.map((row) => row.tablename));
    const indexSet = new Set(indexes.rows.map((row) => row.indexname));
    const missingTables = requiredTables.filter((name) => !tableSet.has(name));
    const missingIndexes = requiredIndexes.filter((name) => !indexSet.has(name));

    if (missingTables.length || missingIndexes.length || migrations.rows.length < 3) {
      throw new Error(JSON.stringify({ missingTables, missingIndexes, migrations: migrations.rows.length }));
    }

    console.log('ESQUEMA_POSTGRESQL_R50_OK');
    console.log(`Tablas: ${tables.rows.length}`);
    console.log(`Indices: ${indexes.rows.length}`);
    console.log(`Migraciones: ${migrations.rows.length}`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error('ESQUEMA_POSTGRESQL_R50_FALLO');
  console.error(String(error?.message || error));
  process.exit(1);
});
