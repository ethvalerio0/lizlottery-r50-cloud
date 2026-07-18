#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function arg(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : '';
}

function normalize(value) {
  return String(value ?? '').trim().toLowerCase();
}

function hardwareOf(device) {
  return normalize(device?.androidId || device?.hardwareId || device?.imei);
}

function hashHint(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex').slice(0, 12).toUpperCase();
}

function duplicateSummary(rows, keyFn) {
  const groups = new Map();
  for (const row of rows || []) {
    const key = normalize(keyFn(row));
    if (!key) continue;
    groups.set(key, (groups.get(key) || 0) + 1);
  }
  const duplicates = [...groups.entries()]
    .filter(([, count]) => count > 1)
    .map(([key, count]) => ({ hash: hashHint(key), count }));
  return {
    duplicateGroups: duplicates.length,
    duplicateRecords: duplicates.reduce((sum, item) => sum + item.count, 0),
    samples: duplicates.slice(0, 20)
  };
}

function setOf(rows, keyFn) {
  return new Set((rows || []).map(keyFn).filter(value => value !== null && value !== undefined && value !== ''));
}

function validDate(value) {
  if (!value) return true;
  return !Number.isNaN(new Date(value).getTime());
}

const defaultDb = path.resolve(__dirname, '..', '..', 'database', 'db.json');
const dbFile = path.resolve(arg('--db') || process.env.VF_DB_FILE || defaultDb);

if (!fs.existsSync(dbFile)) {
  console.error(`No existe el archivo: ${dbFile}`);
  process.exit(1);
}

const raw = fs.readFileSync(dbFile, 'utf8');
const db = JSON.parse(raw);

const arrays = Object.fromEntries(
  Object.entries(db)
    .filter(([, value]) => Array.isArray(value))
    .map(([key, value]) => [key, value.length])
);

const users = db.users || [];
const roles = db.roles || [];
const branches = db.branches || [];
const devices = db.devices || [];
const lotteries = db.lotteries || [];
const tickets = db.tickets || [];
const payments = db.payments || [];
const customers = db.customers || [];
const sessions = db.sessions || [];
const results = db.results || [];

const roleIds = setOf(roles, item => Number(item.id));
const branchIds = setOf(branches, item => Number(item.id));
const userIds = setOf(users, item => Number(item.id));
const deviceCodes = setOf(devices, item => normalize(item.code));
const lotteryIds = setOf(lotteries, item => Number(item.id));
const customerIds = setOf(customers, item => Number(item.id));
const ticketIds = setOf(tickets, item => String(item.id));
const ticketCodes = setOf(tickets, item => normalize(item.code));

const orphanCounts = {
  usersWithoutRole: users.filter(item => !roleIds.has(Number(item.roleId))).length,
  usersWithoutPrimaryBranch: users.filter(item => item.branchId && !branchIds.has(Number(item.branchId))).length,
  userBranchLinksMissing: users.reduce((count, item) => count + (item.branchIds || []).filter(id => !branchIds.has(Number(id))).length, 0),
  usersWithMissingManager: users.filter(item => item.managedByUserId && !userIds.has(Number(item.managedByUserId))).length,
  branchesWithMissingManager: branches.filter(item => item.managedByUserId && !userIds.has(Number(item.managedByUserId))).length,
  devicesWithoutBranch: devices.filter(item => item.branchId && !branchIds.has(Number(item.branchId))).length,
  devicesWithoutUser: devices.filter(item => item.userId && !userIds.has(Number(item.userId))).length,
  sessionsWithoutUser: sessions.filter(item => !userIds.has(Number(item.userId))).length,
  sessionsWithMissingDevice: sessions.filter(item => item.deviceCode && !deviceCodes.has(normalize(item.deviceCode))).length,
  ticketsWithoutBranch: tickets.filter(item => !branchIds.has(Number(item.branchId))).length,
  ticketsWithoutUser: tickets.filter(item => !userIds.has(Number(item.userId))).length,
  ticketsWithMissingCustomer: tickets.filter(item => item.customerId && !customerIds.has(Number(item.customerId))).length,
  ticketPlaysWithMissingLottery: tickets.reduce((count, ticket) => count + (ticket.plays || []).filter(play => !lotteryIds.has(Number(play.lotteryId))).length, 0),
  ticketPlaysWithMissingLinkedLottery: tickets.reduce((count, ticket) => count + (ticket.plays || []).filter(play => play.linkedLotteryId && !lotteryIds.has(Number(play.linkedLotteryId))).length, 0),
  paymentsWithoutTicket: payments.filter(item => !ticketIds.has(String(item.ticketId)) && !ticketCodes.has(normalize(item.code))).length,
  resultsWithoutLottery: results.filter(item => !lotteryIds.has(Number(item.lotteryId))).length
};

const invalidDates = {};
for (const [collection, fields] of Object.entries({
  users: ['createdAt', 'lastLoginAt', 'passwordChangedAt'],
  branches: ['createdAt', 'licenseExpiresAt'],
  devices: ['createdAt', 'activatedAt', 'lastSeenAt'],
  sessions: ['createdAt', 'lastSeenAt', 'expiresAt', 'idleExpiresAt'],
  tickets: ['createdAt', 'updatedAt', 'canceledAt', 'prizeCanceledAt'],
  payments: ['createdAt'],
  results: ['createdAt', 'registeredAt', 'publishedAt', 'lastSeenAt']
})) {
  invalidDates[collection] = (db[collection] || []).reduce(
    (count, item) => count + fields.filter(field => !validDate(item[field])).length,
    0
  );
}

const duplicateChecks = {
  usernames: duplicateSummary(users, item => item.username),
  branchCodes: duplicateSummary(branches, item => item.code),
  deviceCodes: duplicateSummary(devices, item => item.code),
  activationCodes: duplicateSummary(devices, item => item.enrollmentCode),
  hardwareFingerprints: duplicateSummary(devices, hardwareOf),
  installationIds: duplicateSummary(devices, item => item.installationId),
  publicKeys: duplicateSummary(devices, item => item.devicePublicKey),
  sessionTokenHashes: duplicateSummary(sessions, item => item.tokenHash),
  ticketCodes: duplicateSummary(tickets, item => item.code),
  clientSaleIds: duplicateSummary(tickets, item => item.clientSaleId),
  resultIdentity: duplicateSummary(results, item =>
    `${Number(item.lotteryId) || 0}|${String(item.date || '')}|${String(item.drawTime || '')}`
  )
};

const report = {
  generatedAt: new Date().toISOString(),
  source: {
    fileName: path.basename(dbFile),
    sizeBytes: Buffer.byteLength(raw),
    sha256: crypto.createHash('sha256').update(raw).digest('hex').toUpperCase()
  },
  meta: {
    version: String(db.meta?.version || ''),
    buildId: String(db.meta?.buildId || ''),
    dataRevision: Number(db.meta?.dataRevision || 0),
    settingsRevision: Number(db.meta?.settingsRevision || 0),
    resultRevision: Number(db.settings?.resultRevision || db.meta?.resultRevision || 0)
  },
  counts: arrays,
  duplicateChecks,
  orphanCounts,
  invalidDates,
  privacy: {
    actualUsernamesIncluded: false,
    actualDeviceCodesIncluded: false,
    actualTicketCodesIncluded: false,
    duplicateValuesAreHashed: true
  }
};

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const desktop = process.env.USERPROFILE
  ? path.join(process.env.USERPROFILE, 'Desktop')
  : process.cwd();
const output = path.join(desktop, `LIZLOTTERY_POSTGRESQL_PREFLIGHT_${stamp}.json`);

fs.writeFileSync(output, JSON.stringify(report, null, 2), 'utf8');

console.log('');
console.log('PREVALIDACIÓN POSTGRESQL COMPLETADA');
console.log(`Reporte: ${output}`);
console.log('Base modificada: NO');
console.log('Datos privados incluidos en el reporte: NO');
console.log('');
console.log(JSON.stringify({
  counts: report.counts,
  duplicateGroups: Object.fromEntries(
    Object.entries(report.duplicateChecks).map(([key, value]) => [key, value.duplicateGroups])
  ),
  orphanCounts: report.orphanCounts,
  invalidDates: report.invalidDates
}, null, 2));
