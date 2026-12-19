import { blockKey, blockedKeys } from './newsletter-blocks.js';
import { mailjetRequest, sendBatch } from './mailjet.js';
import { createConfirmationToken } from './newsletter-token.js';

// Campagne ponctuelle « site web en 1 semaine, janvier 2027 » (texte : docs/campagne-janvier-2027.md).
// Exécutée par le cron quotidien existant (/api/newsletter-remind, 6 h 45 UTC = 7 h 45 en Suisse) :
// aucun brouillon ni clé à gérer dans Mailjet, aucune étape manuelle.
//
// - Un envoi par adresse et par campagne (clé KV `cedricv:campaign:<id>`) : relancer le job ne renvoie rien.
// - Plafond quotidien (CAMPAIGN_DAILY_CAP, 150 par défaut) : le plan gratuit Mailjet limite à 200 e-mails/jour,
//   transactionnels compris. Au-delà, l'envoi continue le lendemain (CATCH_UP_DAYS jours de rattrapage).
// - Désinscrits et exclus (CAMPAIGN_EXCLUDE, adresses séparées par des virgules) jamais écrits.
// - Relance : uniquement les destinataires de l'offre. Les personnes qui ont déjà réservé ou répondu
//   se retirent en ajoutant leur adresse à CAMPAIGN_EXCLUDE (variable Pages) avant le 18 janvier.

const SITE_URL = 'https://cedricv.com';
export const OFFER_URL = `${SITE_URL}/fr/site-web-rapide/?utm_source=mailjet&utm_campaign=janvier-2027#offre-janvier`;
export const TEASING_URL = `${SITE_URL}/fr/site-web-rapide/?utm_source=mailjet&utm_campaign=janvier-2027-teasing#offre-janvier`;
const CATCH_UP_DAYS = 3;
const DEFAULT_DAILY_CAP = 150;
const BATCH_SIZE = 50;
const END_DATE = '2027-01-31'; // clôture de l'offre : aucun envoi après cette date

const p = (t) => `<p style="margin:0 0 16px">${t}</p>`;
const btn = (label) =>
  `<p style="margin:24px 0"><a href="${OFFER_URL}" style="background:#0A6BCE;color:#fff;padding:14px 22px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block">${label}</a></p>`;
const esc = (v) => String(v || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Aperçus (preheaders) : texte lu en boîte de réception, complémentaire de l'objet (pas de doublon).
const PRE_HEADERS = {
  teasing: '3 places en janvier, livraison en 1 semaine. Réponds « oui » pour être prévenu en premier.',
  offre: 'Un échange de 25 minutes pour savoir si ton projet peut être prêt en une semaine.',
  relance: 'Une petite modification suffit parfois. Tu peux me répondre avec ton exemple.',
};
// Remplissage invisible (mot-jointeur + espace fine) : évite que le début du corps ne remonte dans l'aperçu.
const PREVIEW_FILLER = '&#847;&zwnj;&nbsp;'.repeat(20);

function wrap(body, unsubUrl, preheader = '') {
  const preview = preheader
    ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all" aria-hidden="true">${esc(preheader)}${PREVIEW_FILLER}</div>`
    : '';
  return `<!doctype html><html lang="fr"><body style="margin:0">${preview}<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#0f172a;max-width:600px;margin:0 auto;padding:24px">${body}<p style="margin:32px 0 0;font-size:12px;color:#64748b">Tu reçois cet e-mail car tu es inscrit·e à ma newsletter. <a href="${unsubUrl}" style="color:#64748b">Me désinscrire</a></p></div></body></html>`;
}

const opening = [
  'Tu changes un tarif entre deux rendez-vous. Tu dictes la modification, tu vérifies l’aperçu sur ton téléphone et tu publies quand tout te convient. C’est ce geste que j’aimerais te rendre simple.',
  '« Aujourd’hui, je peux imaginer une nouvelle offre et la mettre en ligne en moins de cinq minutes, directement depuis mon téléphone. » — Nathalie, kinésithérapeute',
  'En janvier, j’accompagne trois projets de création ou de refonte, dès 1 000 CHF HT. Ton site t’appartient, sans abonnement imposé.',
  'Pendant un échange gratuit de 25 minutes, on vérifie ensemble si ton site peut être livré en une semaine et on fixe la date de départ.',
  'Le rendez-vous Clarté est offert pour poser tes priorités, en petit groupe le 21 janvier ou le 4 février à 14 h.',
];
const reminder = [
  'Si tu pouvais modifier une seule chose sur ton site aujourd’hui, ce serait quoi ? Une offre, un tarif, une page que tu n’oses plus partager ?',
  'Tu peux simplement me répondre avec ton exemple. Je te dirai si une petite modification pourrait suffire.',
  'Si tu envisages une refonte, je prends les demandes jusqu’au 31 janvier, dans la limite des places disponibles.',
];

function januaryMessage(name, unsub, paragraphs, preheader, html) {
  const greeting = `Bonjour${name ? ' ' + name : ''},`;
  const isOpening = paragraphs === opening;
  const label = isOpening ? 'Voir l’offre et choisir un créneau' : 'Consulter l’offre de janvier';
  if (!html) return [greeting, ...paragraphs, label + ' — ' + OFFER_URL,
    'Belle journée,\\nCédric', 'Me désinscrire — ' + unsub].join('\\n\\n');
  const link = isOpening ? btn(label) : p(`<a href="${OFFER_URL}">${label}</a>`);
  return wrap(p(esc(greeting)) + paragraphs.map(p).join('') + link +
    p('Belle journée,<br>Cédric'), unsub, preheader);
}

export const CAMPAIGNS = [
  {
    id: 'janvier2027_teasing',
    date: '2026-12-15',
    catchUpDays: 4, // Incident Mailjet : deux passages les 18 et 19 décembre.
    audience: 'list',
    subject: 'Et si tu dictais les mises à jour de ton site ?',
    preheader: PRE_HEADERS.teasing,
    html: (n, u) => wrap(
      p(`Bonjour${n ? ` ${esc(n)}` : ''},`) +
      p('Une courte note avant la pause de fin d’année.') +
      p('Le point faible d’un site, ce n’est pas sa création : c’est son évolution. Chez les personnes que j’accompagne, on <strong>dicte</strong> simplement « ajoute une page Tarifs » ou « crée une offre pour mon nouveau service »… et la modification est prête, <strong>depuis le téléphone</strong>, en quelques minutes.') +
      p('En janvier, j’ouvre <strong>3 places</strong> pour créer ou refaire un site web, livré en <strong>1 semaine</strong> : un site clair qui dit ce que tu fais, sans abonnement imposé, et <strong>qui t’appartient</strong> (tes contenus restent à toi, sans verrou).') +
      p('Les 3 personnes retenues recevront aussi <strong>un RDV Clarté offert</strong> pour poser leurs priorités 2027.') +
      p(`Pour voir de quoi il s’agit : <a href="${TEASING_URL}" style="color:#0A6BCE">la page de l’offre : un site clair, à toi, en 1 semaine</a>.`) +
      p('Si l’idée t’intéresse, réponds simplement « oui » à ce mail : je te préviens en premier le 12 janvier.') +
      p('Belle fin d’année,<br>Cédric'), u, PRE_HEADERS.teasing),
    text: (n, u) => `Bonjour${n ? ` ${n}` : ''},\n\nUne courte note avant la pause de fin d’année.\n\nLe point faible d’un site, ce n’est pas sa création : c’est son évolution. Chez les personnes que j’accompagne, on dicte simplement « ajoute une page Tarifs » ou « crée une offre pour mon nouveau service »… et la modification est prête, depuis le téléphone, en quelques minutes.\n\nEn janvier, j’ouvre 3 places pour créer ou refaire un site web, livré en 1 semaine : un site clair qui dit ce que tu fais, sans abonnement imposé, et qui t’appartient (tes contenus restent à toi, sans verrou).\n\nLes 3 personnes retenues recevront aussi un RDV Clarté offert pour poser leurs priorités 2027.\n\nPour voir de quoi il s’agit : ${TEASING_URL}\n\nSi l’idée t’intéresse, réponds simplement « oui » à ce mail : je te préviens en premier le 12 janvier.\n\nBelle fin d’année,\nCédric\n\nMe désinscrire : ${u}\n`,
  },
  {
    id: 'janvier2027_offre',
    date: '2027-01-12',
    audience: 'list',
    subject: 'Pouvoir modifier ton site depuis ton téléphone',
    preheader: PRE_HEADERS.offre,
    html: (n, u) => januaryMessage(n, u, opening, PRE_HEADERS.offre, true),
    text: (n, u) => januaryMessage(n, u, opening, PRE_HEADERS.offre, false),
  },
  {
    id: 'janvier2027_relance',
    date: '2027-01-18',
    audience: 'sent:janvier2027_offre',
    subject: 'Qu’aimerais-tu pouvoir changer toi-même sur ton site ?',
    preheader: PRE_HEADERS.relance,
    html: (n, u) => januaryMessage(n, u, reminder, PRE_HEADERS.relance, true),
    text: (n, u) => januaryMessage(n, u, reminder, PRE_HEADERS.relance, false),
  },
];

const kvKey = (id) => `cedricv:campaign:${id}`;
const dayKey = (d) => `cedricv:campaign:daily:${d}`;

export function zurichDate(now) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich' }).format(now); // YYYY-MM-DD
}

function daysBetween(from, to) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000);
}

async function readJson(env, key, fallback) {
  const raw = await env.NEWSLETTER_KV.get(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
}

// Abonnés actifs de la liste (hors désinscrits et exclus des campagnes) avec leur prénom.
async function fetchAudience(env) {
  const listId = Number(env.MAILJET_LIST_ID);
  if (!Number.isInteger(listId) || listId <= 0) throw new Error('MAILJET_CONFIGURATION_MISSING');
  // En lecture, listrecipient identifie l’abonné par ContactID. Seules les
  // adhésions actives donnent le droit d’utiliser l’adresse de /contact.
  const ids = new Set();
  for (let offset = 0; offset < 10000; offset += 1000) {
    const page = await mailjetRequest(env, `/listrecipient?ListID=${listId}&IsUnsubscribed=false&IsExcludedFromCampaigns=false&Limit=1000&Offset=${offset}`, { method: 'GET' });
    for (const row of page.Data) {
      if (row.ContactID && row.IsActive !== false && !row.IsUnsubscribed && !row.IsExcludedFromCampaigns && (!row.ListID || Number(row.ListID) === listId)) {
        ids.add(String(row.ContactID));
      }
    }
    if (page.Data.length < 1000) break;
  }
  const emails = new Set();
  const names = {};
  for (let offset = 0; ids.size && offset < 10000; offset += 1000) {
    const page = await mailjetRequest(env, `/contact?ContactsList=${listId}&Limit=1000&Offset=${offset}`, { method: 'GET' });
    for (const row of page.Data) {
      if (!ids.has(String(row.ID)) || row.IsSpamComplaining || row.IsExcludedFromCampaigns || row.IsDeleted) continue;
      const email = String(row.Email || '').trim().toLowerCase();
      if (!email) continue;
      emails.add(email);
      if (row.Name && row.Name !== row.Email) names[email] = String(row.Name).trim().split(/\s+/)[0];
    }
    if (page.Data.length < 1000) break;
  }
  return { emails: [...emails], names };
}

function addresses(value = '') {
  return new Set(value.toLowerCase().split(/[,;\s]+/).filter(Boolean));
}

function selectRecipients(env, campaign, base, sent) {
  if (env.CAMPAIGN_CLOSED === 'true') return [];
  const exclude = addresses(env.CAMPAIGN_EXCLUDE);
  const priority = addresses(env.CAMPAIGN_PRIORITY);
  if (campaign.id === 'janvier2027_relance') {
    for (const email of priority) exclude.add(email);
    for (const email of addresses(env.CAMPAIGN_NO_REMINDER)) exclude.add(email);
  }
  const pending = base.filter(email => !sent.has(email) && !exclude.has(email));
  if (campaign.id === 'janvier2027_offre') {
    pending.sort((a, b) => Number(priority.has(b)) - Number(priority.has(a)));
  }
  return pending;
}

async function applyBlocks(env, audience, summary, dryRun) {
  const blocked = await blockedKeys(env.NEWSLETTER_KV);
  const active = new Set();
  for (const email of audience.emails) {
    if (!blocked.size || !blocked.has(await blockKey(email))) active.add(email);
  }
  if (dryRun) {
    summary.privateBlocks = blocked.size;
    summary.removedByBlock = audience.emails.length - active.size;
  }
  audience.emails = [...active];
  summary.audienceSize = audience.emails.length; // abonnés actifs de la liste (contrôle du compte Mailjet)
  return active;
}

// dryRun : compte les destinataires sans rien envoyer ni écrire.
export async function runCampaigns(env, { now = new Date(), dryRun = false, siteUrl = SITE_URL } = {}) {
  const summary = { today: zurichDate(now), campaigns: [] };
  if (!env.NEWSLETTER_KV) return { ...summary, error: 'kv_missing' };
  if (!env.NEWSLETTER_CONFIRM_SECRET) return { ...summary, error: 'configuration_missing' };
  if (summary.today > END_DATE) return { ...summary, skipped: 'offer_ended' };

  const due = CAMPAIGNS.filter((c) => {
    const age = daysBetween(c.date, summary.today);
    return age >= 0 && age <= (c.catchUpDays ?? CATCH_UP_DAYS);
  });
  if (!due.length && !dryRun) return summary;

  const cap = Math.max(1, Number(env.CAMPAIGN_DAILY_CAP) || DEFAULT_DAILY_CAP);
  const daily = await readJson(env, dayKey(summary.today), { count: 0 });
  let remaining = Math.max(0, cap - daily.count);
  const audience = await fetchAudience(env);
  const active = await applyBlocks(env, audience, summary, dryRun);

  for (const campaign of due) {
    const state = await readJson(env, kvKey(campaign.id), { sent: [] });
    const sent = new Set(state.sent);
    let base = audience.emails;
    if (campaign.audience.startsWith('sent:')) {
      const source = await readJson(env, kvKey(campaign.audience.slice(5)), { sent: [] });
      base = source.sent.filter((e) => active.has(e)); // toujours abonnés
    }
    const pending = selectRecipients(env, campaign, base, sent);
    const entry = { id: campaign.id, audience: base.length, alreadySent: sent.size, pending: pending.length, sentNow: 0, failed: 0 };
    summary.campaigns.push(entry);
    if (dryRun) continue;

    const batchTodo = pending.slice(0, remaining);
    for (let i = 0; i < batchTodo.length; i += BATCH_SIZE) {
      const chunk = batchTodo.slice(i, i + BATCH_SIZE);
      const messages = await Promise.all(chunk.map(async (email) => {
        const token = await createConfirmationToken({ action: 'unsubscribe', email, locale: 'fr', created_at: Date.now() }, env.NEWSLETTER_CONFIRM_SECRET);
        const unsub = `${siteUrl}/api/newsletter-unsubscribe?token=${encodeURIComponent(token)}&locale=fr`;
        const name = audience.names[email] || '';
        return {
          to: email,
          subject: campaign.subject,
          html: campaign.html(name, unsub),
          text: campaign.text(name, unsub),
          replyTo: env.MAILJET_REPLY_TO_EMAIL || env.CONTACT_TO_EMAIL,
          headers: { 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
        };
      }));
      try {
        const ok = await sendBatch(env, messages);
        ok.forEach((e) => sent.add(e));
        entry.sentNow += ok.length;
        entry.failed += chunk.length - ok.length;
      } catch (error) {
        console.error('[campaigns]', campaign.id, error.message);
        entry.failed += chunk.length;
      }
      // Persisté après chaque lot : un incident en cours de route ne provoque jamais de doublon.
      await env.NEWSLETTER_KV.put(kvKey(campaign.id), JSON.stringify({ sent: [...sent] }));
    }
    remaining -= entry.sentNow;
    daily.count += entry.sentNow;
  }
  if (!dryRun) await env.NEWSLETTER_KV.put(dayKey(summary.today), JSON.stringify(daily), { expirationTtl: 3 * 86400 });
  return summary;
}

// Compte rendu envoyé à l'administrateur : l'observabilité du Worker est désactivée et un résultat
// en erreur reste un HTTP 200, donc sans ce message un incident passerait inaperçu.
// Retourne null s'il n'y a rien à signaler (jour sans envoi).
export function campaignReport(result) {
  if (!result) return null;
  const lines = [];
  let problem = false;
  if (result.error) { problem = true; lines.push(`Erreur : ${result.error}`); }
  for (const c of result.campaigns || []) {
    if (c.audience === 0) {
      problem = true;
      lines.push(`${c.id} : audience vide, aucun envoi. Vérifier la liste Mailjet et les destinataires de la campagne.`);
    } else if (c.sentNow || c.failed) {
      if (c.failed) problem = true;
      lines.push(`${c.id} : ${c.sentNow} envoyé(s), ${c.failed} échec(s), ${c.pending - c.sentNow} restant(s) sur ${c.audience} destinataires`);
    }
  }
  if (!lines.length) return null;
  const text = `Campagne janvier 2027 (${result.today})\n\n${lines.join('\n')}\n\nNotification automatique, cedricv.com`;
  return {
    subject: `${problem ? '🚨' : '✅'} Campagne janvier 2027, compte rendu du ${result.today}`,
    text,
    html: `<pre style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6">${text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</pre>`,
  };
}
