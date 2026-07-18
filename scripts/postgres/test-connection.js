#!/usr/bin/env node
'use strict';

const { Client } = require('pg');
const { poolConfig } = require('./connection');

async function main() {
  const client = new Client(poolConfig());
  await client.connect();
  try {
    const result = await client.query(`
      SELECT
        current_database() AS database_name,
        current_setting('server_version') AS server_version,
        EXISTS (
          SELECT 1 FROM pg_stat_ssl
          WHERE pid = pg_backend_pid() AND ssl
        ) AS ssl_active,
        to_regclass('lizlottery.schema_migrations') IS NOT NULL AS migrations_ready
    `);
    const row = result.rows[0];
    if (!row.ssl_active) throw new Error('La conexión PostgreSQL no está usando SSL.');
    console.log('CONEXION_POSTGRESQL_OK');
    console.log(`Base: ${row.database_name}`);
    console.log(`PostgreSQL: ${row.server_version}`);
    console.log('SSL: ACTIVO');
    console.log(`Esquema R50: ${row.migrations_ready ? 'APLICADO' : 'PENDIENTE'}`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error('CONEXION_POSTGRESQL_FALLO');
  console.error(String(error?.message || error));
  process.exit(1);
});
