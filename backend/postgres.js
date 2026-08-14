'use strict';

// Se aplica antes de que el servidor empiece a servir el POS.
require('../scripts/runtime-pos-fix-v114');

const { Pool } = require('pg');

const R50_MARKER = 'LIZLOTTERY_R50_H1_POSTGRES_CONNECTION';

function envBool(name, fallback = false) {
  const value = process.env[name];
  if (value === undefined || value === null || value === '') return fallback;
  return ['1', 'true', 'yes', 'si', 'on'].includes(String(value).trim().toLowerCase());
}

function envInt(name, fallback, min, max) {
  const value = Number(process.env[name]);
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

function storageMode() {
  return String(process.env.VF_STORAGE || 'json').trim().toLowerCase();
}

function postgresRequested() {
  return storageMode() === 'postgres'
    || envBool('VF_POSTGRES_ENABLED', false)
    || envBool('VF_POSTGRES_SHADOW', false);
}

function normalizeConnectionString(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';

  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error('DATABASE_URL no tiene un formato PostgreSQL válido.');
  }

  if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
    throw new Error('DATABASE_URL debe comenzar con postgres:// o postgresql://');
  }

  // Render exige conexión cifrada para el acceso externo. No se registra la URL.
  if (!parsed.searchParams.has('sslmode')) {
    parsed.searchParams.set('sslmode', 'require');
  }

  if (!parsed.searchParams.has('application_name')) {
    parsed.searchParams.set('application_name', 'lizlottery-r50');
  }

  return parsed.toString();
}

function publicError(error) {
  const code = String(error?.code || '').trim();
  if (code === 'ENOTFOUND') return 'No se pudo resolver el servidor PostgreSQL.';
  if (code === 'ECONNREFUSED') return 'El servidor PostgreSQL rechazó la conexión.';
  if (code === '28P01') return 'Las credenciales PostgreSQL fueron rechazadas.';
  if (code === '3D000') return 'La base de datos PostgreSQL indicada no existe.';
  if (code === '42501') return 'El usuario PostgreSQL no tiene permisos suficientes.';
  if (code === 'SELF_SIGNED_CERT_IN_CHAIN' || code === 'DEPTH_ZERO_SELF_SIGNED_CERT') {
    return 'No se pudo validar el certificado TLS de PostgreSQL.';
  }
  return 'No se pudo establecer la conexión PostgreSQL.';
}

let pool = null;
let state = {
  marker: R50_MARKER,
  enabled: false,
  ready: false,
  storageMode: storageMode(),
  schemaReady: false,
  connectedAt: null,
  lastCheckedAt: null,
  lastError: '',
};

function status() {
  return { ...state };
}

function createPool() {
  const connectionString = normalizeConnectionString(process.env.DATABASE_URL);
  if (!connectionString) {
    throw new Error('Falta DATABASE_URL para habilitar PostgreSQL.');
  }

  const created = new Pool({
    connectionString,
    max: envInt('VF_PG_POOL_MAX', 5, 1, 30),
    min: 0,
    idleTimeoutMillis: envInt('VF_PG_IDLE_TIMEOUT_MS', 30000, 5000, 300000),
    connectionTimeoutMillis: envInt('VF_PG_CONNECT_TIMEOUT_MS', 12000, 3000, 60000),
    keepAlive: true,
    allowExitOnIdle: false,
  });

  created.on('error', (error) => {
    state.ready = false;
    state.lastCheckedAt = new Date().toISOString();
    state.lastError = publicError(error);
    console.error(`[R50][POSTGRES] ${state.lastError}`);
  });

  return created;
}

async function initializePostgres() {
  const mode = storageMode();
  state.storageMode = mode;
  state.enabled = postgresRequested();

  if (!state.enabled) {
    state.ready = false;
    state.schemaReady = false;
    state.lastError = '';
    return status();
  }

  // R50 H1 conecta y valida PostgreSQL, pero todavía no reemplaza el JSON.
  if (mode === 'postgres') {
    throw new Error(
      'VF_STORAGE=postgres todavía no debe activarse en R50 H1. '
      + 'Use VF_STORAGE=json y VF_POSTGRES_ENABLED=true hasta completar la migración transaccional.'
    );
  }

  if (!pool) pool = createPool();

  const client = await pool.connect();
  try {
    const connection = await client.query(`
      SELECT
        current_database() AS database_name,
        EXISTS (
          SELECT 1
          FROM pg_catalog.pg_namespace
          WHERE nspname = 'lizlottery'
        ) AS schema_exists,
        EXISTS (
          SELECT 1
          FROM pg_catalog.pg_class c
          JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
          WHERE n.nspname = 'lizlottery'
            AND c.relname = 'schema_migrations'
            AND c.relkind = 'r'
        ) AS migrations_table_exists
    `);

    const row = connection.rows[0] || {};
    state.ready = true;
    state.schemaReady = Boolean(row.schema_exists && row.migrations_table_exists);
    state.connectedAt = state.connectedAt || new Date().toISOString();
    state.lastCheckedAt = new Date().toISOString();
    state.lastError = state.schemaReady
      ? ''
      : 'La conexión funciona, pero las migraciones R50 todavía no están aplicadas.';

    if (!state.schemaReady) {
      throw new Error(state.lastError);
    }

    console.log('[R50][POSTGRES] Conexión SSL y esquema lizlottery verificados. Almacenamiento principal: JSON.');
    return status();
  } catch (error) {
    state.ready = false;
    state.lastCheckedAt = new Date().toISOString();
    state.lastError = String(error?.message || publicError(error));
    throw error;
  } finally {
    client.release();
  }
}

function requirePool() {
  if (!pool || !state.ready) {
    throw new Error('PostgreSQL no está inicializado.');
  }
  return pool;
}

async function query(text, values = []) {
  return requirePool().query(text, values);
}

async function withTransaction(callback, options = {}) {
  if (typeof callback !== 'function') {
    throw new TypeError('withTransaction requiere una función.');
  }

  const client = await requirePool().connect();
  const isolation = String(options.isolation || 'READ COMMITTED').trim().toUpperCase();
  const allowed = new Set(['READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE']);
  if (!allowed.has(isolation)) {
    client.release();
    throw new Error('Nivel de aislamiento PostgreSQL no permitido.');
  }

  try {
    await client.query(`BEGIN ISOLATION LEVEL ${isolation}`);
    if (Number.isFinite(Number(options.statementTimeoutMs))) {
      const timeout = Math.max(1000, Math.min(120000, Math.trunc(Number(options.statementTimeoutMs))));
      await client.query(`SET LOCAL statement_timeout = '${timeout}ms'`);
    }
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function closePostgres() {
  if (!pool) return;
  const closing = pool;
  pool = null;
  state.ready = false;
  state.schemaReady = false;
  await closing.end();
}

module.exports = {
  R50_MARKER,
  postgresRequested,
  initializePostgres,
  closePostgres,
  postgresStatus: status,
  query,
  withTransaction,
};
