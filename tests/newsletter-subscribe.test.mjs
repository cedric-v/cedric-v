import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest, onRequestPost } from '../functions/api/newsletter-subscribe.js';
import { readConfirmationToken } from '../functions/utils/newsletter-token.js';

// Faux KV Cloudflare : enregistre les clés écrites et supprimées.
function kv() {
  const m = new Map();
  return {
    m,
    get: async (k) => m.get(k) ?? null,
    put: async (k, v) => { m.set(k, v); },
    delete: async (k) => { m.delete(k); },
  };
}

// Faux réseau : Turnstile + Mailjet. Chaque appel est consigné dans `calls`.
function mockNetwork({ turnstile = { success: true, action: 'newsletter-subscribe', hostname: 'cedricv.com' }, failSend = false, failAdmin = false } = {}) {
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    const body = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ url: u, method: init.method || 'GET', body });
    const res = (status, payload) => ({ ok: status < 400, status, text: async () => JSON.stringify(payload), json: async () => payload });
    if (u.includes('turnstile')) return res(200, turnstile);
    if (u.endsWith('/REST/contact')) return res(400, { ErrorMessage: 'already exists' });
    if (/\/REST\/contact\/[^/]+$/.test(u)) return res(200, { Data: [{ ID: 42 }] });
    if (u.includes('/REST/contactdata/')) return res(200, { Data: [] });
    if (u.includes('/v3.1/send')) {
      const to = body.Messages[0].To[0].Email;
      const isAdmin = to === 'admin@cedricv.com';
      if ((failSend && !isAdmin) || (failAdmin && isAdmin)) return res(500, { ErrorMessage: 'down' });
      return res(200, { Messages: [{ Status: 'success' }] });
    }
    throw new Error(`unexpected ${u}`);
  };
  return calls;
}

const env = (extra = {}) => ({
  NEWSLETTER_KV: kv(),
  NEWSLETTER_CONFIRM_SECRET: 'secret',
  TURNSTILE_SECRET_KEY: 'ts',
  MAILJET_API_KEY: 'k',
  MAILJET_API_SECRET: 'x',
  MAILJET_SENDER_EMAIL: 'hello@cedricv.com',
  MAILJET_SENDER_NAME: 'Cédric',
  CONTACT_TO_EMAIL: 'admin@cedricv.com',
  SITE_URL: 'https://cedricv.com',
  ...extra,
});

function request(payload, { origin = 'https://cedricv.com', method = 'POST', ip = '203.0.113.7', raw } = {}) {
  const headers = { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip };
  if (origin) headers.Origin = origin;
  return new Request('https://cedricv.com/api/newsletter-subscribe', {
    method,
    headers,
    body: method === 'POST' ? (raw ?? JSON.stringify(payload)) : undefined,
  });
}

const valid = (extra = {}) => ({ email: '  Alice@Example.CH ', firstname: 'Alice', locale: 'fr', turnstile_token: 't', ...extra });

async function call(payload, options, e = env()) {
  const response = await onRequestPost({ request: request(payload, options), env: e });
  const body = await response.json();
  if (response.status >= 400) assert.equal(body.success, false, `une erreur ${response.status} doit renvoyer success: false`);
  return { status: response.status, body, env: e };
}

const sends = (calls) => calls.filter((c) => c.url.includes('/v3.1/send')).map((c) => c.body.Messages[0]);

test('inscription valide : contact Mailjet, e-mail de confirmation, alerte admin, relance en file', async () => {
  const calls = mockNetwork();
  const { status, body, env: e } = await call(valid());
  assert.equal(status, 200);
  assert.deepEqual(body, { success: true });

  const contactdata = calls.find((c) => c.url.includes('/contactdata/42'));
  const props = Object.fromEntries(contactdata.body.Data.map(({ Name, Value }) => [Name, Value]));
  assert.equal(props.statut_double_optin, 'en_attente', 'le contact reste en attente tant que le lien n’est pas cliqué');
  assert.equal(props.langue_source, 'fr');
  assert.equal(props.prenom, 'Alice', 'le prénom est conservé tel quel');
  assert.equal(props.source_optin, 'newsletter_site', 'source par défaut');
  assert.equal(props.interets_declares, 'editorial,promotions', 'le double opt-in couvre aussi les offres');

  const [confirmation, admin] = sends(calls);
  assert.equal(confirmation.To[0].Email, 'alice@example.ch', 'l’adresse est normalisée (trim + minuscules)');
  assert.equal(admin.To[0].Email, 'admin@cedricv.com');
  assert.equal(confirmation.Headers['Reply-To'], 'admin@cedricv.com', 'sans MAILJET_REPLY_TO_EMAIL, on répond à CONTACT_TO_EMAIL');

  const link = /https:\/\/cedricv\.com\/api\/newsletter-confirm\?token=([^"\s<]+)/.exec(confirmation.HTMLPart + confirmation.TextPart);
  assert.ok(link, 'l’e-mail contient le lien de confirmation');
  const token = await readConfirmationToken(decodeURIComponent(link[1]), 'secret', 7 * 24 * 3600 * 1000);
  assert.equal(token.email, 'alice@example.ch', 'le jeton signé porte l’adresse inscrite');

  assert.ok(e.NEWSLETTER_KV.m.has('cedricv:newsletter:pending:alice@example.ch'), 'la relance à 24 h est mise en file');
  assert.ok(e.NEWSLETTER_KV.m.has('cedricv:newsletter:ip:203.0.113.7'), 'le quota par IP est consommé');
});

test('origine étrangère : refus 403 sans aucun appel réseau', async () => {
  const calls = mockNetwork();
  const { status, body } = await call(valid(), { origin: 'https://evil.example' });
  assert.equal(status, 403);
  assert.equal(body.error, 'origin_not_allowed');
  assert.equal(calls.length, 0);
});

test('requête sans en-tête Origin (client non navigateur) : acceptée', async () => {
  mockNetwork();
  assert.equal((await call(valid(), { origin: null })).status, 200);
});

test('Origin illisible : refus 403', async () => {
  const calls = mockNetwork();
  assert.equal((await call(valid(), { origin: 'not a url' })).status, 403);
  assert.equal(calls.length, 0);
});

test('adresse de 254 caractères exactement : acceptée', async () => {
  mockNetwork();
  const email = `${'x'.repeat(254 - '@ex.ch'.length)}@ex.ch`;
  assert.equal(email.length, 254);
  assert.equal((await call(valid({ email }))).status, 200);
});

test('JSON invalide et adresse invalide : 400', async () => {
  mockNetwork();
  assert.equal((await call(null, { raw: '{not json' })).status, 400);
  for (const email of ['', 'pas-une-adresse', 'a@b', `${'x'.repeat(250)}@ex.ch`]) {
    const { status, body } = await call(valid({ email }));
    assert.equal(status, 400, `refusé : ${email.slice(0, 20)}`);
    assert.equal(body.error, 'invalid_request');
  }
});

test('pot de miel rempli : faux succès, rien n’est envoyé', async () => {
  const calls = mockNetwork();
  const { status, body } = await call(valid({ website: 'http://spam' }));
  assert.equal(status, 200);
  assert.deepEqual(body, { success: true });
  assert.equal(calls.length, 0);
});

test('formulaire soumis en moins de 1,5 s : 400 (bot)', async () => {
  const calls = mockNetwork();
  assert.equal((await call(valid({ started_at: Date.now() - 200 }))).status, 400);
  assert.equal(calls.length, 0);
  assert.equal((await call(valid({ started_at: Date.now() - 5000 }))).status, 200, 'au-delà de 1,5 s, accepté');
});

test('Turnstile refusé, mauvaise action ou autre domaine : 400 et quota consommé', async () => {
  for (const turnstile of [
    { success: false },
    { success: true, action: 'contact', hostname: 'cedricv.com' },
    { success: true, action: 'newsletter-subscribe', hostname: 'evil.example' },
  ]) {
    const calls = mockNetwork({ turnstile });
    const { status, body, env: e } = await call(valid());
    assert.equal(status, 400);
    assert.equal(body.error, 'bot_check_failed');
    assert.equal(sends(calls).length, 0, 'aucun e-mail envoyé');
    assert.ok(e.NEWSLETTER_KV.m.has('cedricv:newsletter:email:alice@example.ch'), 'le quota reste consommé');
  }
});

test('deuxième inscription dans l’heure : 429', async () => {
  mockNetwork();
  const e = env();
  assert.equal((await call(valid(), {}, e)).status, 200);
  const { status, body } = await call(valid(), {}, e);
  assert.equal(status, 429);
  assert.equal(body.error, 'rate_limited');
});

test('secret Turnstile absent : 503 configuration_missing et quota libéré', async () => {
  mockNetwork();
  const { status, body, env: e } = await call(valid(), {}, env({ TURNSTILE_SECRET_KEY: '' }));
  assert.equal(status, 503);
  assert.equal(body.error, 'configuration_missing');
  assert.equal(e.NEWSLETTER_KV.m.size, 0);
});

test('Mailjet en panne : 500 et quota libéré pour pouvoir réessayer', async () => {
  mockNetwork({ failSend: true });
  const { status, body, env: e } = await call(valid());
  assert.equal(status, 500);
  assert.equal(body.error, 'server_error');
  assert.equal(e.NEWSLETTER_KV.m.size, 0, 'aucune clé de quota ni de relance ne reste');
});

test('alerte admin en échec : l’inscription réussit quand même', async () => {
  mockNetwork({ failAdmin: true });
  const { status } = await call(valid());
  assert.equal(status, 200);
});

test('locale en, sinon fr par défaut', async () => {
  const calls = mockNetwork();
  await call(valid({ locale: 'en' }));
  const props = calls.find((c) => c.url.includes('/contactdata/')).body.Data;
  assert.equal(props.find((p) => p.Name === 'langue_source').Value, 'en');
  const calls2 = mockNetwork();
  await call(valid({ locale: 'de' }));
  assert.equal(calls2.find((c) => c.url.includes('/contactdata/')).body.Data.find((p) => p.Name === 'langue_source').Value, 'fr');
});

test('méthode autre que POST : 405 ; POST via onRequest : traité', async () => {
  const response = await onRequest({ request: request(null, { method: 'GET' }), env: env() });
  assert.equal(response.status, 405);
  assert.equal((await response.json()).success, false);
  mockNetwork();
  assert.equal((await onRequest({ request: request(valid()), env: env() })).status, 200);
});

test('alerte admin : repli sur MAILJET_REPLY_TO_EMAIL sans CONTACT_TO_EMAIL', async () => {
  const calls = mockNetwork();
  await call(valid(), {}, env({ CONTACT_TO_EMAIL: '', MAILJET_REPLY_TO_EMAIL: 'reply@cedricv.com' }));
  const [confirmation, admin] = sends(calls);
  assert.equal(confirmation.Headers['Reply-To'], 'reply@cedricv.com');
  assert.equal(admin.To[0].Email, 'reply@cedricv.com');
});
