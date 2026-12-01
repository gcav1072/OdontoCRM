#!/usr/bin/env node
/**
 * Vigilancia periódica para PaaS (Render Cron Job):
 *  - Revisa eventos atascados en `outbox_events` de los 9 esquemas.
 *  - Revisa eventos en `events.dead_letter_events` de las últimas 24 horas.
 *  - Comprueba `GET ${PUBLIC_APP_URL}/health` si `PUBLIC_APP_URL` está definida.
 *
 * Si detecta anomalías, envía una alerta al bot de administración de Telegram (si está
 * configurado) y termina con código 1.
 */
import pg from 'pg';
import { resolvePgSsl } from '@odontocrm/db';

const nonEmpty = (val) => (typeof val === 'string' && val.trim() !== '' ? val.trim() : undefined);

const OUTBOX_SUMMARY_SQL = `
  with all_outbox as (
    select 'identity' as svc, published_at, created_at from odonto_identity.outbox_events
    union all select 'patients', published_at, created_at from odonto_patients.outbox_events
    union all select 'scheduling', published_at, created_at from odonto_scheduling.outbox_events
    union all select 'notifications', published_at, created_at from odonto_notifications.outbox_events
    union all select 'screens', published_at, created_at from odonto_screens.outbox_events
    union all select 'clinical', published_at, created_at from odonto_clinical.outbox_events
    union all select 'odontogram', published_at, created_at from odonto_odontogram.outbox_events
    union all select 'reporting', published_at, created_at from odonto_reporting.outbox_events
    union all select 'billing', published_at, created_at from odonto_billing.outbox_events
  )
  select
    count(*) filter (where published_at is null)::int as pending,
    coalesce(
      extract(epoch from (now() - min(created_at) filter (where published_at is null)))::int,
      0
    ) as oldest_seconds
  from all_outbox
`;

const notifyAdmin = async (lines) => {
  const token = nonEmpty(process.env.ADMIN_TELEGRAM_BOT_TOKEN);
  const chatId = nonEmpty(process.env.ADMIN_TELEGRAM_CHAT_ID);
  if (!token || !chatId) return;
  const apiBase = nonEmpty(process.env.TELEGRAM_API_BASE) ?? 'https://api.telegram.org';
  await fetch(`${apiBase}/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: `⚠️ OdontoCRM PaaS — Alerta de sistema:\n${lines.join('\n')}`,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => undefined);
};

const main = async () => {
  const databaseUrl = nonEmpty(process.env.DATABASE_URL);
  if (!databaseUrl) {
    throw new Error('Falta DATABASE_URL para paas-alerts.');
  }

  const ssl = resolvePgSsl(databaseUrl, {
    sslMode: process.env.DATABASE_SSL ?? 'auto',
    rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === 'true',
  });

  const client = new pg.Client({
    connectionString: databaseUrl,
    application_name: 'odontocrm-paas-alerts',
    ...(ssl === undefined ? {} : { ssl }),
  });

  const issues = [];
  await client.connect();
  try {
    const outboxRes = await client.query(OUTBOX_SUMMARY_SQL);
    const pending = Number(outboxRes.rows[0]?.pending ?? 0);
    const oldestSeconds = Number(outboxRes.rows[0]?.oldest_seconds ?? 0);
    if (pending > 50 || oldestSeconds > 300) {
      issues.push(
        `• Outbox atrasado: ${String(pending)} pendiente(s), el más antiguo lleva ${String(oldestSeconds)} s.`,
      );
    }

    const dlqRes = await client.query(
      `select count(*)::int as total
         from events.dead_letter_events
        where recorded_at > now() - interval '24 hours'`,
    );
    const dlq24h = Number(dlqRes.rows[0]?.total ?? 0);
    if (dlq24h > 0) {
      issues.push(
        `• Cola de descarte (DLQ): ${String(dlq24h)} evento(s) perdido(s) en las últimas 24 h.`,
      );
    }
  } finally {
    await client.end().catch(() => undefined);
  }

  const publicUrl = nonEmpty(process.env.PUBLIC_APP_URL);
  if (publicUrl) {
    const target = `${publicUrl.replace(/\/+$/, '')}/health`;
    try {
      const res = await fetch(target, { signal: AbortSignal.timeout(5_000) });
      if (!res.ok) {
        issues.push(`• Healthcheck web devolvió HTTP ${String(res.status)} (${target}).`);
      }
    } catch (error) {
      issues.push(
        `• Healthcheck web inaccesible (${target}): ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  if (issues.length > 0) {
    console.error(`paas-alerts: problemas detectados:\n${issues.join('\n')}`);
    await notifyAdmin(issues);
    process.exit(1);
  }

  console.log('paas-alerts: sistema sano ✔');
};

main().catch(async (error) => {
  const msg = error instanceof Error ? error.message : String(error);
  console.error(`paas-alerts falló: ${msg}`);
  await notifyAdmin([`• Error ejecutando vigilancia: ${msg}`]);
  process.exit(1);
});
