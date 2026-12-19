import test from 'node:test';
import assert from 'node:assert/strict';
import { welcomeEmail, reminderEmail } from '../functions/utils/newsletter-emails.js';
import { sendEmail } from '../functions/utils/mailjet.js';

for (const locale of ['fr', 'en']) {
  test('bienvenue et expiration initiale de la confirmation ' + locale, () => {
    const segmentUrls = { independant: 'https://example.org/a', tpePme: 'https://example.org/b' };
    const opts = { firstname: 'Anne', locale, segmentUrls, unsubUrl: 'https://example.org/u' };
    const welcome = welcomeEmail(opts);
    const reminder = reminderEmail({ ...opts, expiresAt: Date.parse('2027-01-01T23:30Z'), confirmUrl: 'https://example.org/c' });
    for (const part of ['text', 'html']) {
      assert.match(reminder[part], /2 (janvier|January) 2027/);
      assert.match(reminder[part], /00:30/);
      for (const url of [...Object.values(segmentUrls), opts.unsubUrl]) assert.ok(welcome[part].includes(url));
      assert.doesNotMatch(welcome[part], /accompagnement\/individuel/);
    }
  });
}

test('les en-têtes de désinscription et de réponse coexistent', async (t) => {
  const env = { MAILJET_SENDER_EMAIL: 'from@example.org', MAILJET_SENDER_NAME: 'C', MAILJET_API_KEY: 'k', MAILJET_API_SECRET: 's' };
  const headers = { 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' };
  const replyTo = 'reply@example.org';
  const calls = t.mock.method(globalThis, 'fetch', async () => Response.json({}));
  await sendEmail(env, { to: 'to@example.org', headers, replyTo });
  assert.deepEqual(JSON.parse(calls.mock.calls[0].arguments[1].body).Messages[0].Headers, { ...headers, 'Reply-To': replyTo });
  globalThis.fetch = async () => Response.json({ ErrorMessage: 'invalid' }, { status: 400 });
  await assert.rejects(sendEmail(env, { headers }), /invalid/);
  await assert.rejects(sendEmail({}, {}), /CONFIGURATION/);
});
