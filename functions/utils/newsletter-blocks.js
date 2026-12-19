const prefix = 'cedricv:newsletter:blocked:';

export async function blockKey(email) {
  const bytes = new TextEncoder().encode(email.trim().toLowerCase());
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return prefix + Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

// Une lecture paginée par campagne, sans requête KV par destinataire.
export async function blockedKeys(kv) {
  const keys = new Set();
  let cursor;
  do {
    const page = await kv.list({ prefix, cursor });
    for (const key of page.keys) keys.add(key.name);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return keys;
}
