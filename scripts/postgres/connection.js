'use strict';

function normalizeConnectionString(value) {
  const raw = String(value || '').trim();
  if (!raw) throw new Error('Falta DATABASE_URL.');
  const parsed = new URL(raw);
  if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
    throw new Error('DATABASE_URL debe ser PostgreSQL.');
  }
  if (!parsed.searchParams.has('sslmode')) parsed.searchParams.set('sslmode', 'require');
  if (!parsed.searchParams.has('application_name')) {
    parsed.searchParams.set('application_name', 'lizlottery-r50-migration');
  }
  return parsed.toString();
}

function poolConfig() {
  return {
    connectionString: normalizeConnectionString(process.env.DATABASE_URL),
    max: 2,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 10000,
    keepAlive: true,
    allowExitOnIdle: true,
  };
}

module.exports = { normalizeConnectionString, poolConfig };
