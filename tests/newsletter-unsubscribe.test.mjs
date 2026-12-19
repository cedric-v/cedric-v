import { updateContactData } from '../functions/utils/mailjet.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/api/newsletter-unsubscribe.js';
import { createConfirmationToken } from '../functions/utils/newsletter-token.js';

const env = { MAILJET_API_KEY: 'k', MAILJET_API_SECRET: 's', MAILJET_LIST_ID: '42', NEWSLETTER_CONFIRM_SECRET: 'test' };
const token = await createConfirmationToken({
  action: 'unsubscribe', email: 'a@example.org', created_at: Date.now(),
}, env.NEWSLETTER_CONFIRM_SECRET);

for (const [scenario, statuses, expected] of [
  ['retrait', [200, 201, 200, 200], 200],
  ['propriétés indisponibles', [200, 201, 200, 503], 200],
  ['contact supprimé', [404], 200],
  ['liste introuvable', [200, 404], 502],
  ['retrait refusé', [200, 403], 502],
  ['signature invalide', [], 200],
]) {
  test(scenario, async (t) => {
    const calls = [];
    t.mock.method(globalThis, 'fetch', async (url, options) => {
      calls.push([new URL(url).pathname, options.method, JSON.parse(options.body || '{}')]);
      return Response.json({ Data: [{ ID: 123 }] }, { status: statuses[calls.length - 1] });
    });
    const request = new Request('https://example.org/?token=' + (statuses.length ? token : token + 'x'));
    const response = await onRequest({ request, env });
    assert.equal(response.status, expected);
    assert.match(await response.text(), !statuses.length ? /Lien invalide/ :
      expected === 200 ? /Vous êtes désinscrit/ : /Désinscription indisponible/);
    assert.equal(calls.length, statuses.length);
    if (calls.length) assert.equal(calls[0][0], '/v3/REST/contact/a%40example.org');
    if (calls.length > 1) assert.deepEqual(calls[1], [
      '/v3/REST/contact/123/managecontactslists', 'POST',
      { ContactsLists: [{ ListID: 42, Action: 'unsub' }] },
    ]);
  });
}

test('POST en un clic : exige le champ attendu et un lien signé', async (t) => {
  const calls = t.mock.method(globalThis, 'fetch', async () => Response.json({}, { status: 404 }));
  const post = (value, signature = token) => onRequest({ env, request: new Request('https://example.org/?token=' + signature,
    { method: 'POST', body: new URLSearchParams({ 'List-Unsubscribe': value }) }) });
  assert.equal((await post('non')).status, 400);
  assert.equal((await post('One-Click', 'invalid')).status, 400);
  assert.equal(calls.mock.callCount(), 0);
  assert.equal((await post('One-Click')).status, 200);
  assert.equal(calls.mock.callCount(), 1);
});

test('Mailjet : déclare la propriété de retrait manquante et réessaie la mise à jour', async (t) => {
  const paths = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    paths.push(new URL(url).pathname);
    if (paths.length === 1) return Response.json({ Data: [{ ID: 345 }] });
    if (paths.length === 2) return Response.json({ ErrorMessage: 'Invalid key name: "statut_consentement"' }, { status: 400 });
    if (paths.length === 3) assert.equal(JSON.parse(options.body).Name, 'statut_consentement');
    return Response.json({});
  });
  await updateContactData(env, 'a@example.org', { statut_consentement: 'retire' });
  assert.deepEqual(paths.slice(1), ['/v3/REST/contactdata/345', '/v3/REST/contactmetadata', '/v3/REST/contactdata/345']);
});

test('Mailjet : abandonne si la propriété reste indisponible', async (t) => {
  const calls = t.mock.method(globalThis, 'fetch', async (url, options) => options.method === 'PUT' ?
    Response.json({ ErrorMessage: 'Invalid key name: statut_consentement' }, { status: 400 }) :
    Response.json({ Data: [{ ID: 345 }] }));
  await assert.rejects(updateContactData(env, 'a@example.org', { statut_consentement: 'retire' }), /RETRIES_EXHAUSTED/);
  assert.equal(calls.mock.callCount(), 5);
});
