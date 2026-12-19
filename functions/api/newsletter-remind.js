import { blockKey } from '../utils/newsletter-blocks.js';
import { sendEmail } from '../utils/mailjet.js';
import { reminderEmail } from '../utils/newsletter-emails.js';
import { runCampaigns, campaignReport } from '../utils/campaigns.js';

// Relance des doubles opt-in non confirmés. Pages Functions ne supporte pas
// les cron triggers : un workflow GitHub Actions (newsletter-remind.yml)
// appelle cet endpoint chaque jour avec le secret NEWSLETTER_REMIND_KEY.
//
// File d'attente : clés KV `newsletter:pending:<email>` écrites à
// l'inscription (voir newsletter-subscribe.js). Une seule relance par
// opt-in : la clé est supprimée après un envoi réussi.

const PREFIX = 'cedricv:newsletter:pending:';
// On laisse ~20 h au confirmé spontané avant de relancer (cron quotidien :
// l'âge effectif sera entre 20 h et ~44 h). Au-delà de 7 jours, le lien
// de confirmation expire : on purge la file sans envoyer.
const MIN_AGE_MS = 20 * 60 * 60 * 1000;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

async function sha256(value) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}

// En-tête uniquement (une clé en ?key= finit dans les journaux), comparée en
// temps constant (empreintes SHA-256 de même longueur, octet par octet).
async function authorized(request, env, dryRun) {
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Bearer ')) return false;
  const token = header.slice(7).trim();
  if (!token) return false;
  const digest = await sha256(token);
  const expected = env.NEWSLETTER_DRY_SHA256;
  if (dryRun && /^[a-f0-9]{64}$/.test(expected || '')) {
    const bytes = Uint8Array.from(expected.match(/../g), hex => parseInt(hex, 16));
    if (equalDigest(digest, bytes)) return true;
  }
  const key = String(env.NEWSLETTER_REMIND_KEY || '').trim();
  return !!key && equalDigest(digest, await sha256(key));
}

function equalDigest(a, b) {
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function listPendingKeys(env) {
  const names = [];
  let cursor;
  do {
    const page = await env.NEWSLETTER_KV.list({ prefix: PREFIX, cursor });
    names.push(...page.keys.map((key) => key.name));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return names;
}

async function run(request, env) {
  const dryRun = new URL(request.url).searchParams.get('dry') === '1';
  if (!(await authorized(request, env, dryRun))) return json({ success: false, error: 'unauthorized' }, 403);
  if (!env.NEWSLETTER_KV) return json({ success: false, error: 'kv_missing' }, 503);
  if (!String(env.NEWSLETTER_REMIND_KEY || '').trim()) return json({ success: false, error: 'configuration_missing' }, 503);

  // ?dry=1 : compte les destinataires de la campagne du jour sans rien envoyer.
  if (dryRun) {
    return json({ success: true, dry: true, campaigns: await runCampaigns(env, { dryRun: true }).catch((e) => ({ error: e.message })) });
  }

  const now = Date.now();
  const summary = { reminded: [], skipped: 0, expired: 0, failed: [] };
  for (const name of await listPendingKeys(env)) {
    const raw = await env.NEWSLETTER_KV.get(name);
    if (!raw) { summary.skipped += 1; continue; }
    let entry;
    try { entry = JSON.parse(raw); } catch {
      await env.NEWSLETTER_KV.delete(name);
      summary.expired += 1;
      continue;
    }
    const age = now - Number(entry.created_at || 0);
    if (!entry.email || !entry.token || age < MIN_AGE_MS) { summary.skipped += 1; continue; }
    if (await env.NEWSLETTER_KV.get(await blockKey(entry.email))) {
      await env.NEWSLETTER_KV.delete(name);
      summary.skipped += 1;
      continue;
    }
    if (age > MAX_AGE_MS) {
      await env.NEWSLETTER_KV.delete(name);
      summary.expired += 1;
      continue;
    }
    const siteUrl = env.SITE_URL || new URL(request.url).origin;
    const mail = reminderEmail({
      expiresAt: Number(entry.created_at) + MAX_AGE_MS,
      firstname: entry.firstname,
      locale: entry.locale,
      confirmUrl: `${siteUrl}/api/newsletter-confirm?token=${encodeURIComponent(entry.token)}`,
    });
    try {
      await sendEmail(env, {
        to: entry.email,
        replyTo: env.MAILJET_REPLY_TO_EMAIL || env.CONTACT_TO_EMAIL,
        ...mail,
      });
      // Supprimée seulement après un envoi réussi : en cas d'échec Mailjet,
      // la relance sera retentée au prochain passage du cron.
      await env.NEWSLETTER_KV.delete(name);
      summary.reminded.push(entry.email);
    } catch (error) {
      console.error('[newsletter-remind]', entry.email, error.message);
      summary.failed.push({ email: entry.email, error: error.message });
    }
  }
  // Campagne ponctuelle janvier 2027 : un échec ne doit jamais bloquer les relances d'opt-in.
  try {
    summary.campaigns = await runCampaigns(env, { siteUrl: env.SITE_URL || new URL(request.url).origin });
  } catch (error) {
    console.error('[newsletter-remind] campagnes', error.message);
    summary.campaigns = { error: error.message };
  }
  // Compte rendu par e-mail (aucun message les jours sans envoi). Un échec d'envoi ne casse rien.
  try {
    const report = campaignReport(summary.campaigns.today ? summary.campaigns : (summary.campaigns.error ? { ...summary.campaigns, today: 'erreur' } : null));
    if (report && env.CONTACT_TO_EMAIL) await sendEmail(env, { to: env.CONTACT_TO_EMAIL, ...report });
  } catch (error) {
    console.error('[newsletter-remind] compte rendu', error.message);
  }
  return json({ success: true, ...summary });
}

export async function onRequestGet(context) {
  return run(context.request, context.env);
}

export async function onRequestPost(context) {
  return run(context.request, context.env);
}

export async function onRequest(context) {
  if (context.request.method !== 'GET' && context.request.method !== 'POST') {
    return json({ success: false, error: 'method_not_allowed' }, 405);
  }
  return run(context.request, context.env);
}
