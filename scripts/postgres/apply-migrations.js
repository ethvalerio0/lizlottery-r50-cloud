#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Client } = require('pg');
const { poolConfig } = require('./connection');

function migrationBody(sql) {
  return String(sql)
    .replace(/^\uFEFF?\s*BEGIN\s*;\s*/i, '')
    .replace(/\s*COMMIT\s*;\s*$/i, '')
    .trim();
}

async function migrationState(client, version) {
  const table = await client.query(
    `SELECT to_regclass('lizlottery.schema_migrations') AS table_name`
  );
  if (!table.rows[0]?.table_name) return null;
  const result = await client.query(
    `SELECT checksum_sha256 FROM lizlottery.schema_migrations WHERE version=$1`,
    [version]
  );
  return result.rows[0]?.checksum_sha256 || null;
}

async function main() {
  const migrationsDir = path.resolve(__dirname, '..', '..', 'database', 'migrations');
  const files = fs.readdirSync(migrationsDir)
    .filter((name) => /^\d+.*\.sql$/i.test(name))
    .sort();

  if (!files.length) throw new Error('No se encontraron migraciones SQL.');

  const client = new Client(poolConfig());
  await client.connect();

  try {
    await client.query(`SELECT pg_advisory_lock(hashtext('lizlottery:r50:migrations'))`);
    for (const file of files) {
      const full = path.join(migrationsDir, file);
      const sql = fs.readFileSync(full, 'utf8');
      const checksum = crypto.createHash('sha256').update(sql).digest('hex').toUpperCase();
      const previous = await migrationState(client, file);

      if (previous) {
        if (previous !== checksum) {
          throw new Error(`La migración ${file} cambió después de aplicarse.`);
        }
        console.log(`Omitida: ${file} (ya aplicada)`);
        continue;
      }

      await client.query('BEGIN');
      try {
        await client.query(migrationBody(sql));
        await client.query(
          `INSERT INTO lizlottery.schema_migrations(version, checksum_sha256)
           VALUES ($1, $2)`,
          [file, checksum]
        );
        await client.query('COMMIT');
        console.log(`Aplicada: ${file}`);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
    }
    console.log('MIGRACIONES_POSTGRESQL_R50_OK');
  } finally {
    await client.query(`SELECT pg_advisory_unlock(hashtext('lizlottery:r50:migrations'))`).catch(() => {});
    await client.end();
  }
}

main().catch((error) => {
  console.error('MIGRACIONES_POSTGRESQL_R50_FALLO');
  console.error(String(error?.message || error));
  process.exit(1);
});
