#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Client } = require('pg');
const { poolConfig } = require('./connection');

function arg(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : '';
}

function text(value, fallback = null) {
  if (value === undefined || value === null) return fallback;
  const result = String(value).trim();
  return result || fallback;
}

function number(value, fallback = null) {
  const result = Number(value);
  return Number.isFinite(result) ? result : fallback;
}

function boolean(value, fallback = false) {
  return value === undefined || value === null ? fallback : value !== false;
}

function iso(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function dateOnly(value) {
  const raw = text(value);
  return raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null;
}

function hardwareOf(device) {
  return text(device.androidId || device.hardwareId || device.imei, '');
}

function publicKeyHash(device) {
  const key = text(device.devicePublicKey, '');
  return key ? crypto.createHash('sha256').update(key).digest('hex') : null;
}

async function ensureEmpty(client) {
  const { rows } = await client.query(`
    SELECT
      (SELECT count(*)::int FROM lizlottery.users) AS users,
      (SELECT count(*)::int FROM lizlottery.devices) AS devices,
      (SELECT count(*)::int FROM lizlottery.tickets) AS tickets,
      (SELECT count(*)::int FROM lizlottery.lottery_results) AS results
  `);
  const counts = rows[0];
  if (Object.values(counts).some(value => Number(value) > 0)) {
    throw new Error(`La base destino no está vacía: ${JSON.stringify(counts)}`);
  }
}

async function insertLegacyCollection(client, collection, rows) {
  let index = 0;
  for (const row of rows || []) {
    index += 1;
    const key = text(row?.id ?? row?.archiveId ?? row?.code, String(index));
    await client.query(
      `INSERT INTO lizlottery.legacy_collection_records(collection_name, record_key, payload)
       VALUES ($1, $2, $3::jsonb)
       ON CONFLICT (collection_name, record_key) DO UPDATE
       SET payload = EXCLUDED.payload, imported_at = now()`,
      [collection, key, JSON.stringify(row)]
    );
  }
}

async function main() {
  const defaultDb = path.resolve(__dirname, '..', '..', 'database', 'db.json');
  const dbFile = path.resolve(arg('--db') || process.env.VF_DB_FILE || defaultDb);
  const commit = process.argv.includes('--commit');
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) throw new Error('Falta DATABASE_URL');
  if (!fs.existsSync(dbFile)) throw new Error(`No existe ${dbFile}`);

  const db = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
  const client = new Client(poolConfig());
  await client.connect();

  try {
    await client.query('BEGIN');
    await ensureEmpty(client);

    for (const [key, value] of Object.entries(db.meta || {})) {
      await client.query(
        `INSERT INTO lizlottery.app_meta(key, value)
         VALUES ($1, $2::jsonb)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
        [key, JSON.stringify(value)]
      );
    }

    await client.query(
      `INSERT INTO lizlottery.app_settings(id, data, data_revision, settings_revision, result_revision)
       VALUES (1, $1::jsonb, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE SET
         data = EXCLUDED.data,
         data_revision = EXCLUDED.data_revision,
         settings_revision = EXCLUDED.settings_revision,
         result_revision = EXCLUDED.result_revision,
         updated_at = now()`,
      [
        JSON.stringify(db.settings || {}),
        number(db.meta?.dataRevision, 0),
        number(db.meta?.settingsRevision, 0),
        number(db.settings?.resultRevision ?? db.meta?.resultRevision, 0)
      ]
    );

    for (const code of db.permissions || []) {
      await client.query(
        `INSERT INTO lizlottery.permissions(code) VALUES ($1)
         ON CONFLICT (code) DO NOTHING`,
        [String(code)]
      );
    }

    for (const role of db.roles || []) {
      await client.query(
        `INSERT INTO lizlottery.roles(id, name, code, active, legacy_data)
         VALUES ($1,$2,$3,$4,$5::jsonb)`,
        [number(role.id), text(role.name, 'Rol'), text(role.code, String(role.id)), boolean(role.active, true), JSON.stringify(role)]
      );
      for (const permission of role.permissions || []) {
        if (permission === '*') {
          await client.query(
            `INSERT INTO lizlottery.permissions(code) VALUES ('*')
             ON CONFLICT (code) DO NOTHING`
          );
        }
        await client.query(
          `INSERT INTO lizlottery.permissions(code) VALUES ($1)
           ON CONFLICT (code) DO NOTHING`,
          [String(permission)]
        );
        await client.query(
          `INSERT INTO lizlottery.role_permissions(role_id, permission_code)
           VALUES ($1,$2) ON CONFLICT DO NOTHING`,
          [number(role.id), String(permission)]
        );
      }
    }

    for (const branch of db.branches || []) {
      await client.query(
        `INSERT INTO lizlottery.branches(
          id, code, name, active, license_active, license_expires_at, license_key,
          address, phone, commission_percent, can_pay_other_branches,
          workspace_settings, legacy_data, created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,coalesce($14::timestamptz,now()))`,
        [
          number(branch.id), text(branch.code, `BR-${branch.id}`), text(branch.name, 'Banca'),
          boolean(branch.active, true), boolean(branch.licenseActive, true), iso(branch.licenseExpiresAt),
          text(branch.licenseKey), text(branch.address), text(branch.phone),
          number(branch.commissionPercent, 0), boolean(branch.canPayOtherBranches, false),
          JSON.stringify(branch.workspaceSettings || {}), JSON.stringify(branch), iso(branch.createdAt)
        ]
      );
    }

    for (const user of db.users || []) {
      await client.query(
        `INSERT INTO lizlottery.users(
          id, username, password_hash, name, role_id, primary_branch_id,
          managed_by_user_id, active, blocked, temp_password, last_login_at,
          last_device_code, last_device_id, password_changed_at, lottery_access_mode,
          admin_theme, admin_design_id, device_limit, module_permissions,
          workspace_settings, admin_grants, admin_service_keys, super_pale_pairs,
          super_pale_blocked_pairs, legacy_data, created_at
        ) VALUES (
          $1,$2,$3,$4,$5,$6,null,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,
          $18::jsonb,$19::jsonb,$20::jsonb,$21::jsonb,$22::jsonb,$23::jsonb,$24::jsonb,
          coalesce($25::timestamptz,now())
        )`,
        [
          number(user.id), text(user.username), text(user.password, ''),
          text(user.name, user.username || 'Usuario'), number(user.roleId),
          number(user.branchId), boolean(user.active, true), Boolean(user.blocked),
          text(user.tempPassword), iso(user.lastLoginAt), text(user.lastDeviceCode),
          number(user.lastDeviceId), iso(user.passwordChangedAt),
          text(user.lotteryAccessMode, 'all'), text(user.adminTheme),
          text(user.adminDesignId), number(user.deviceLimit, -1),
          JSON.stringify(user.modulePermissions || {}),
          JSON.stringify(user.workspaceSettings || {}),
          JSON.stringify(user.adminGrants || []),
          JSON.stringify(user.adminServiceKeys || []),
          JSON.stringify(user.superPalePairs || []),
          JSON.stringify(user.superPaleBlockedPairs || []),
          JSON.stringify(user), iso(user.createdAt)
        ]
      );
    }

    for (const user of db.users || []) {
      if (user.managedByUserId) {
        await client.query(
          `UPDATE lizlottery.users SET managed_by_user_id=$2 WHERE id=$1`,
          [number(user.id), number(user.managedByUserId)]
        );
      }
      for (const branchId of user.branchIds || [user.branchId]) {
        if (!branchId) continue;
        await client.query(
          `INSERT INTO lizlottery.user_branches(user_id, branch_id)
           VALUES ($1,$2) ON CONFLICT DO NOTHING`,
          [number(user.id), number(branchId)]
        );
      }
    }

    for (const branch of db.branches || []) {
      if (branch.managedByUserId) {
        await client.query(
          `UPDATE lizlottery.branches SET managed_by_user_id=$2 WHERE id=$1`,
          [number(branch.id), number(branch.managedByUserId)]
        );
      }
    }

    for (const lottery of db.lotteries || []) {
      await client.query(
        `INSERT INTO lizlottery.lotteries(
          id,name,group_name,active,open_time,close_time,allowed_types,
          max_by_number,short_code,legacy_data,created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10::jsonb,coalesce($11::timestamptz,now()))`,
        [
          number(lottery.id), text(lottery.name), text(lottery.group, 'Dominicanas'),
          boolean(lottery.active, true), text(lottery.openTime), text(lottery.closeTime),
          JSON.stringify(lottery.allowedTypes || []), number(lottery.maxByNumber, 0),
          text(lottery.shortCode), JSON.stringify(lottery), iso(lottery.createdAt)
        ]
      );
    }

    for (const user of db.users || []) {
      for (const lotteryId of user.allowedLotteryIds || []) {
        await client.query(
          `INSERT INTO lizlottery.user_lotteries(user_id, lottery_id)
           VALUES ($1,$2) ON CONFLICT DO NOTHING`,
          [number(user.id), number(lotteryId)]
        );
      }
    }

    for (const device of db.devices || []) {
      await client.query(
        `INSERT INTO lizlottery.devices(
          id,code,enrollment_code,name,branch_id,user_id,type,model,android_version,
          android_id,imei,hardware_fingerprint,installation_id,ip_address,apk_version,
          device_public_key,device_public_key_sha256,authorized,blocked,linked,
          activated_at,last_seen_at,proof_bound_at,repair_claim_expires_at,
          module_permissions,legacy_data,created_at
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,
          $18,$19,$20,$21,$22,$23,$24,$25::jsonb,$26::jsonb,coalesce($27::timestamptz,now())
        )`,
        [
          number(device.id), text(device.code), text(device.enrollmentCode),
          text(device.name), number(device.branchId), number(device.userId),
          text(device.type), text(device.model), text(device.androidVersion),
          text(device.androidId), text(device.imei), hardwareOf(device),
          text(device.installationId), text(device.ip), text(device.apkVersion),
          text(device.devicePublicKey), publicKeyHash(device),
          Boolean(device.authorized), Boolean(device.blocked),
          device.linked !== false, iso(device.activatedAt), iso(device.lastSeenAt),
          iso(device.deviceProofBoundAt), iso(device.deviceRepairClaimExpiresAt),
          JSON.stringify(device.modulePermissions || null),
          JSON.stringify(device), iso(device.createdAt)
        ]
      );
    }

    for (const session of db.sessions || []) {
      await client.query(
        `INSERT INTO lizlottery.sessions(
          id,token_hash,user_id,username_snapshot,device_code,hardware_id,
          client_type,ip_address,offline_until,created_at,last_seen_at,
          expires_at,idle_expires_at,legacy_data
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb)`,
        [
          number(session.id), text(session.tokenHash), number(session.userId),
          text(session.username), text(session.deviceCode), text(session.hardwareId),
          text(session.clientType, 'web'), text(session.ip),
          text(session.offlineUntil), iso(session.createdAt), iso(session.lastSeenAt),
          iso(session.expiresAt), iso(session.idleExpiresAt), JSON.stringify(session)
        ]
      );
    }

    for (const customer of db.customers || []) {
      await client.query(
        `INSERT INTO lizlottery.customers(
          id,name,phone,branch_id,managed_by_user_id,tickets_count,sold_total,
          prize_total,legacy_data,created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,coalesce($10::timestamptz,now()))`,
        [
          number(customer.id), text(customer.name, 'Cliente'), text(customer.phone),
          number(customer.branchId), number(customer.managedByUserId),
          number(customer.tickets, 0), number(customer.sold, 0),
          number(customer.prize, 0), JSON.stringify(customer), iso(customer.createdAt)
        ]
      );
    }

    for (const ticket of db.tickets || []) {
      await client.query(
        `INSERT INTO lizlottery.tickets(
          id,code,client_sale_id,local_id,branch_id,user_id,customer_id,
          customer_name,customer_phone,total,status,prize,paid_amount,
          cancel_reason,canceled_at,canceled_by_user_id,duplicated_from,
          thermal_text,prize_canceled,prize_cancel_reason,prize_canceled_at,
          prize_canceled_by_user_id,last_payment_branch_id,legacy_data,
          created_at,updated_at
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,
          $18,$19,$20,$21,$22,$23,$24::jsonb,$25,$26
        )`,
        [
          number(ticket.id), text(ticket.code), text(ticket.clientSaleId),
          text(ticket.localId), number(ticket.branchId), number(ticket.userId),
          number(ticket.customerId), text(ticket.customerName), text(ticket.customerPhone),
          number(ticket.total, 0), text(ticket.status, 'PENDIENTE'),
          number(ticket.prize, 0), number(ticket.paidAmount, 0),
          text(ticket.cancelReason), iso(ticket.canceledAt), number(ticket.canceledBy),
          text(ticket.duplicatedFrom), text(ticket.thermal), Boolean(ticket.prizeCanceled),
          text(ticket.prizeCancelReason), iso(ticket.prizeCanceledAt),
          number(ticket.prizeCanceledBy), number(ticket.lastPaymentBranchId),
          JSON.stringify(ticket), iso(ticket.createdAt) || new Date().toISOString(),
          iso(ticket.updatedAt) || iso(ticket.createdAt) || new Date().toISOString()
        ]
      );

      let position = 0;
      for (const play of ticket.plays || []) {
        position += 1;
        await client.query(
          `INSERT INTO lizlottery.ticket_plays(
            id,ticket_id,lottery_id,linked_lottery_id,lottery_name_snapshot,
            linked_lottery_name_snapshot,play_type,number_value,raw_number,
            amount,position,legacy_data
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb)`,
          [
            number(play.id), number(ticket.id), number(play.lotteryId),
            number(play.linkedLotteryId || play.lotteryId2),
            text(play.lottery), text(play.linkedLottery), text(play.type),
            text(play.number), text(play.rawNumber), number(play.amount, 0),
            position, JSON.stringify(play)
          ]
        );
      }
    }

    for (const payment of db.payments || []) {
      await client.query(
        `INSERT INTO lizlottery.payments(
          id,ticket_id,code_snapshot,ticket_branch_id,paid_at_branch_id,
          user_id,amount,cross_branch,legacy_data,created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10)`,
        [
          number(payment.id), number(payment.ticketId), text(payment.code),
          number(payment.ticketBranchId || payment.branchId),
          number(payment.paidAtBranchId || payment.branchId),
          number(payment.userId), number(payment.amount, 0),
          Boolean(payment.crossBranch), JSON.stringify(payment),
          iso(payment.createdAt) || new Date().toISOString()
        ]
      );
    }

    for (const result of db.results || []) {
      const resultDate = dateOnly(result.date);
      if (!resultDate) throw new Error(`Resultado ${result.id} tiene fecha inválida`);
      await client.query(
        `INSERT INTO lizlottery.lottery_results(
          id,lottery_id,lottery_name_snapshot,draw_date,draw_time,draw_name,
          first_number,second_number,third_number,fourth_number,source,user_id,
          revision,draw_key,requires_master_review,registered_at,registered_date,
          published_at,last_seen_at,legacy_data,created_at
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,
          $18,$19,$20::jsonb,$21
        )`,
        [
          number(result.id), number(result.lotteryId), text(result.lottery),
          resultDate, text(result.drawTime), text(result.drawName),
          text(result.first), text(result.second), text(result.third),
          text(result.fourth), text(result.source), number(result.userId),
          number(result.revision, 1), text(result.drawKey),
          Boolean(result.requiresMasterReview), iso(result.registeredAt),
          dateOnly(result.registeredDate), iso(result.publishedAt),
          iso(result.lastSeenAt), JSON.stringify(result),
          iso(result.createdAt) || new Date().toISOString()
        ]
      );
    }

    const normalizedCollections = new Set([
      'meta','settings','permissions','roles','users','sessions','branches',
      'devices','lotteries','tickets','results','payments','customers'
    ]);

    for (const [collection, rows] of Object.entries(db)) {
      if (normalizedCollections.has(collection) || !Array.isArray(rows)) continue;
      await insertLegacyCollection(client, collection, rows);
    }

    const counts = {};
    for (const table of [
      'users','branches','devices','sessions','lotteries','customers',
      'tickets','ticket_plays','payments','lottery_results',
      'legacy_collection_records'
    ]) {
      const { rows } = await client.query(`SELECT count(*)::int AS count FROM lizlottery.${table}`);
      counts[table] = rows[0].count;
    }

    if (commit) {
      await client.query('COMMIT');
      console.log('IMPORTACIÓN CONFIRMADA');
    } else {
      await client.query('ROLLBACK');
      console.log('ENSAYO COMPLETADO Y REVERTIDO');
      console.log('Para guardar de verdad, repita con --commit después de revisar el reporte.');
    }

    console.log(JSON.stringify(counts, null, 2));
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    await client.end();
  }
}

main().catch(error => {
  console.error(error.stack || error.message || error);
  process.exit(1);
});
