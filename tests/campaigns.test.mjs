import { blockKey } from '../functions/utils/newsletter-blocks.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { runCampaigns, campaignReport, CAMPAIGNS } from '../functions/utils/campaigns.js';

function kv() {
  const m = new Map();
  return { list: async ({ prefix }) => ({ list_complete: true, keys: [...m.keys()].filter(name => name.startsWith(prefix)).map(name => ({ name })) }), get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, m };
}

// Faux Mailjet : liste de `n` abonnés + contacts nommés ; enregistre les envois.
function mockMailjet(n, { unsubscribed = [], excluded = [], spam = [] } = {}) {
  const emails = Array.from({ length: n }, (_, i) => `u${i}@ex.ch`);
  const sends = [];
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    const ok = (body) => ({ ok: true, status: 200, text: async () => JSON.stringify(body) });
    if (u.includes('/listrecipient')) return ok({ Data: emails.map((e, i) => ({ ID: 100 + i, ListID: 1, ContactID: i + 1, IsUnsubscribed: unsubscribed.includes(e) })) });
    if (u.includes('/REST/contact')) return ok({ Data: emails.map((e, i) => ({ ID: i + 1, Email: e, Name: 'Alice Martin', IsSpamComplaining: spam.includes(e), IsExcludedFromCampaigns: excluded.includes(e) })) });
    if (u.includes('/v3.1/send')) {
      const { Messages } = JSON.parse(init.body);
      sends.push(...Messages);
      return ok({ Messages: Messages.map(() => ({ Status: 'success' })) });
    }
    throw new Error(`unexpected ${u}`);
  };
  return sends;
}
const env = (extra = {}) => ({ NEWSLETTER_KV: kv(), NEWSLETTER_CONFIRM_SECRET: 's', MAILJET_API_KEY: 'k', MAILJET_API_SECRET: 'x', MAILJET_LIST_ID: '1', MAILJET_SENDER_EMAIL: 'a@e.ch', MAILJET_SENDER_NAME: 'C', ...extra });
const at = (iso) => new Date(`${iso}T07:00:00Z`);

test('aucun envoi les jours sans campagne', async () => {
  const sends = mockMailjet(5);
  await runCampaigns(env(), { now: at('2026-12-10') });
  assert.equal(sends.length, 0);
});

test('teasing : un envoi par adresse, relancer le job ne renvoie rien, prénom et désinscription présents', async () => {
  const sends = mockMailjet(5, { unsubscribed: ['u4@ex.ch'] });
  const e = env();
  await runCampaigns(e, { now: at('2026-12-15') });
  assert.equal(sends.length, 4);
  assert.match(sends[0].HTMLPart, /Bonjour Alice,/);
  assert.match(sends[0].HTMLPart, /newsletter-unsubscribe\?token=/);
  assert.match(sends[0].HTMLPart, /utm_campaign=janvier-2027-teasing/);
  assert.match(sends[0].TextPart, /utm_campaign=janvier-2027-teasing/);
  assert.ok(sends[0].Headers['List-Unsubscribe']);
  await runCampaigns(e, { now: at('2026-12-15') });
  assert.equal(sends.length, 4);
});

test('plafond quotidien : reste envoyé le lendemain', async () => {
  const sends = mockMailjet(5);
  const e = env({ CAMPAIGN_DAILY_CAP: '3' });
  await runCampaigns(e, { now: at('2026-12-15') });
  assert.equal(sends.length, 3);
  await runCampaigns(e, { now: at('2026-12-16') });
  assert.equal(sends.length, 5);
});

test('relance : seulement les destinataires de l’offre, moins exclus et désinscrits', async () => {
  const sends = mockMailjet(4);
  const e = env({ CAMPAIGN_EXCLUDE: 'U1@ex.ch' });
  await runCampaigns(e, { now: at('2027-01-12') });
  assert.equal(sends.length, 3); // u1 exclu
  sends.length = 0;
  mockMailjet(4, { unsubscribed: ['u2@ex.ch'] }); // u2 se désinscrit entre-temps
  const sends2 = [];
  const base = globalThis.fetch;
  globalThis.fetch = async (u, i) => { if (String(u).includes('/v3.1/send')) sends2.push(...JSON.parse(i.body).Messages); return base(u, i); };
  await runCampaigns(e, { now: at('2027-01-18') });
  assert.deepEqual(sends2.map((m) => m.To[0].Email).sort(), ['u0@ex.ch', 'u3@ex.ch']);
});

test('dry run : compte sans envoyer ni écrire', async () => {
  const sends = mockMailjet(5);
  const e = env();
  const r = await runCampaigns(e, { now: at('2026-12-15'), dryRun: true });
  assert.equal(sends.length, 0);
  assert.equal(r.campaigns[0].pending, 5);
  assert.equal(e.NEWSLETTER_KV.m.size, 0);
});

test('dry run hors date : renvoie quand même la taille de la liste', async () => {
  mockMailjet(7);
  const r = await runCampaigns(env(), { now: at('2026-12-10'), dryRun: true });
  assert.equal(r.audienceSize, 7);
});

test('aucun envoi après la clôture', async () => {
  const sends = mockMailjet(5);
  const r = await runCampaigns(env(), { now: at('2027-02-02') });
  assert.equal(sends.length, 0);
  assert.equal(r.skipped, 'offer_ended');
});

test('trois campagnes aux dates prévues', () => {
  assert.deepEqual(CAMPAIGNS.map((c) => c.date), ['2026-12-15', '2027-01-12', '2027-01-18']);
});

test('preheader : caché, en tête du HTML, complémentaire de l’objet', () => {
  for (const c of CAMPAIGNS) {
    const html = c.html('Alice', 'https://cedricv.com/u');
    // Caché juste après <body>, avant tout contenu lisible.
    assert.match(html, /^<!doctype html><html lang="fr"><body style="margin:0"><div style="display:none[^"]*" aria-hidden="true">/);
    assert.ok(html.includes(c.preheader), `${c.id} : preheader absent du HTML`);
    assert.ok(c.preheader.length <= 100, `${c.id} : preheader trop long (${c.preheader.length})`);
    // Preheader et objet ne se répètent pas : l'aperçu sert à compléter, pas à redire l'objet.
    assert.notEqual(c.preheader.trim(), c.subject.trim());
    // Le preheader ne doit pas fuiter dans la version texte.
    assert.ok(!c.text('Alice', 'https://cedricv.com/u').includes(c.preheader));
  }
});

test('compte rendu : rien les jours sans envoi, alerte en cas d’échec ou d’erreur', () => {
  assert.equal(campaignReport({ today: '2026-12-10', campaigns: [] }), null);
  const ok = campaignReport({ today: '2026-12-15', campaigns: [{ id: 'a', audience: 275, pending: 275, sentNow: 150, failed: 0 }] });
  assert.match(ok.subject, /✅/);
  assert.match(ok.text, /150 envoyé\(s\), 0 échec\(s\), 125 restant/);
  assert.match(campaignReport({ today: '2026-12-15', campaigns: [{ id: 'a', audience: 5, pending: 5, sentNow: 3, failed: 2 }] }).subject, /🚨/);
  assert.match(campaignReport({ today: '2026-12-15', error: 'MAILJET_CONFIGURATION_MISSING', campaigns: [] }).subject, /🚨/);
});

test('incident du 15 décembre : rattrapage par ContactID les 18 et 19, sans doublon', async () => {
  const sends = mockMailjet(277, { unsubscribed: ['u0@ex.ch'], excluded: ['u1@ex.ch'] });
  const e = env();
  const first = await runCampaigns(e, { now: at('2026-12-18') });
  assert.equal(first.audienceSize, 275);
  assert.equal(first.campaigns[0].sentNow, 150);
  const last = await runCampaigns(e, { now: at('2026-12-19') });
  assert.equal(last.campaigns[0].alreadySent, 150);
  assert.equal(last.campaigns[0].sentNow, 125);
  const recipients = new Set(sends.map(m => m.To[0].Email));
  assert.equal(recipients.size, 275);
  assert.ok(!recipients.has('u0@ex.ch') && !recipients.has('u1@ex.ch'));
  for (const date of ['2026-12-20', '2027-01-16', '2027-01-22']) {
    assert.deepEqual((await runCampaigns(e, { now: at(date) })).campaigns, []);
  }
});

test('alerte si audience vide, silence si tous ont déjà reçu la campagne', async () => {
  const e = env();
  const now = at('2026-12-17');
  mockMailjet(0);
  const report = campaignReport(await runCampaigns(e, { now }));
  assert.match(report.subject, /🚨/);
  assert.match(report.text, /janvier2027_teasing : audience vide/);
  mockMailjet(1);
  await runCampaigns(e, { now });
  assert.equal(campaignReport(await runCampaigns(e, { now })), null);
});

test('la clé de diagnostic ne peut déclencher ni campagne ni relance', async () => {
  const { onRequest } = await import('../functions/api/newsletter-remind.js');
  const { createHash } = await import('node:crypto');
  const e = env({
    NEWSLETTER_REMIND_KEY: 'cron',
    NEWSLETTER_DRY_SHA256: createHash('sha256').update('diagnostic').digest('hex'),
  });
  const sends = mockMailjet(3);
  const call = (key, query, method = 'GET') => onRequest({
    env: e,
    request: new Request('https://cedricv.com/api/newsletter-remind' + query, {
      method, headers: { Authorization: 'Bearer ' + key },
    }),
  });
  for (const query of ['', '?dry=0', '?dry=0&dry=1']) {
    for (const method of ['GET', 'POST']) {
      assert.equal((await call('diagnostic', query, method)).status, 403);
    }
  }
  assert.equal((await call('incorrect', '?dry=1')).status, 403);
  for (const key of ['diagnostic', 'cron']) {
    const response = await call(key, '?dry=1');
    assert.equal(response.status, 200);
    assert.equal((await response.json()).dry, true);
  }
  assert.equal(sends.length, 0);
  assert.equal(e.NEWSLETTER_KV.m.size, 0);
});

test('configuration incomplète : arrêt avant de contacter Mailjet', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => assert.fail('requête inattendue'));
  const options = { now: at('2026-12-15') };
  assert.equal((await runCampaigns({}, options)).error, 'kv_missing');
  assert.equal((await runCampaigns({ NEWSLETTER_KV: kv() }, options)).error, 'configuration_missing');
  assert.equal(fetch.mock.callCount(), 0);
});

test('lot refusé par Mailjet : les destinataires restent à traiter et le quota est préservé', async (t) => {
  const e = env({ CAMPAIGN_DAILY_CAP: '2' });
  const options = { now: at('2026-12-15') };
  const sends = mockMailjet(2);
  const mailjet = globalThis.fetch;
  const log = t.mock.method(console, 'error', () => {});
  const request = t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (String(url).includes('/v3.1/send')) throw new Error('lot refusé');
    return mailjet(url, init);
  });
  const [batch] = (await runCampaigns(e, options)).campaigns;
  assert.equal(batch.failed, 2);
  assert.equal(batch.sentNow, 0);
  assert.equal(log.mock.callCount(), 1);
  request.mock.restore();
  const [retry] = (await runCampaigns(e, options)).campaigns;
  assert.equal(retry.sentNow, 2);
  assert.equal(sends.length, 2);
});

test('plainte Mailjet et blocage privé priment sur une adhésion active', async () => {
  const sends = mockMailjet(3, { spam: ['u0@ex.ch'] });
  const e = env();
  await e.NEWSLETTER_KV.put(await blockKey(' U1@EX.CH '), 'spam');
  const now = at('2026-12-15');
  const dry = await runCampaigns(e, { now, dryRun: true });
  assert.equal(dry.privateBlocks, 1);
  assert.equal(dry.removedByBlock, 1);
  assert.equal(dry.audienceSize, 1);
  await runCampaigns(e, { now });
  assert.deepEqual(sends.map(m => m.To[0].Email), ['u2@ex.ch']);
});

test('janvier : priorité sans réinscription, conversations et réservations hors relance', async () => {
  const sends = mockMailjet(6, { unsubscribed: ['u5@ex.ch'] });
  const e = env({ CAMPAIGN_DAILY_CAP: '2', CAMPAIGN_PRIORITY: 'U4@ex.ch,u5@ex.ch',
    CAMPAIGN_NO_REMINDER: 'u0@ex.ch', CAMPAIGN_EXCLUDE: 'u2@ex.ch' });
  for (const day of [12, 13, 18]) await runCampaigns(e, { now: at('2027-01-' + day) });
  assert.deepEqual(sends.map(m => m.To[0].Email), ['u4@ex.ch', 'u0@ex.ch', 'u1@ex.ch', 'u3@ex.ch', 'u1@ex.ch', 'u3@ex.ch']);
  assert.ok(sends.every(m => m.Headers['List-Unsubscribe-Post'] === 'List-Unsubscribe=One-Click'));
  const closed = env({ CAMPAIGN_CLOSED: 'true' });
  await runCampaigns(closed, { now: at('2027-01-12') });
  assert.equal(sends.length, 6);
});

test('la version texte des campagnes contient de vrais retours à la ligne', () => {
  for (const campaign of CAMPAIGNS) {
    const text = campaign.text('Léa', 'https://example.test/unsub');
    assert.ok(!text.includes('\\n'), campaign.id);
    assert.ok(text.includes('\n\n'), campaign.id);
  }
});
