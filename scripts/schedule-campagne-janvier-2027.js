#!/usr/bin/env node
// Crée et programme dans Mailjet les 3 envois de la campagne janvier 2027
// (texte source : docs/campagne-janvier-2027.md).
//
//   node --env-file=.env scripts/schedule-campagne-janvier-2027.js                    # simulation
//   node --env-file=.env scripts/schedule-campagne-janvier-2027.js --apply            # programme les mails 1 et 2
//   MAILJET_SEGMENT_ID_RELANCE=<id> node --env-file=.env scripts/schedule-campagne-janvier-2027.js --relance
//                                                                                     # programme le mail 3 (après création du segment)
//
// Variables d'environnement : MAILJET_API_KEY, MAILJET_API_SECRET, MAILJET_LIST_ID,
// MAILJET_SENDER_EMAIL, MAILJET_SENDER_NAME. Pour --relance : MAILJET_SEGMENT_ID_RELANCE
// (segment « a ouvert/cliqué le mail 2 » créé à la main dans Mailjet, voir docs/campagne-janvier-2027.md).
// Le script ne crée jamais un brouillon dont le titre existe déjà (pas de doublon).

const API = 'https://api.mailjet.com/v3/REST';
const URL_OFFRE = 'https://cedricv.com/fr/site-web-rapide/?utm_source=mailjet&utm_campaign=janvier-2027#offre-janvier';
const RELANCE = process.argv.includes('--relance');
const APPLY = process.argv.includes('--apply') || RELANCE;

const p = (t) => `<p style="margin:0 0 16px">${t}</p>`;
const li = (t) => `<li style="margin:0 0 8px">${t}</li>`;
const btn = (label) =>
  `<p style="margin:24px 0"><a href="${URL_OFFRE}" style="background:#0A6BCE;color:#fff;padding:14px 22px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block">${label}</a></p>`;
const wrap = (body) =>
  `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#0f172a;max-width:600px;margin:0 auto;padding:24px">${body}` +
  `<p style="margin:32px 0 0;font-size:12px;color:#64748b">Tu reçois cet e-mail car tu es inscrit·e à ma newsletter. <a href="[[UNSUB_LINK_FR]]" style="color:#64748b">Me désinscrire</a></p></div>`;
const hello = p('Bonjour [[data:firstname:""]],');

const ALL_MAILS = [
  {
    title: 'Janvier 2027 · 1 Teasing',
    subject: 'Une idée pour ton site en 2027',
    preheader: '3 places en janvier, livraison en 1 semaine',
    send: '2026-12-15T09:00:00+01:00',
    html: wrap(
      hello +
        p('Une courte note avant la pause de fin d’année.') +
        p('En janvier, j’ouvre <strong>3 places</strong> pour créer ou refaire un site web, livré en <strong>1 semaine</strong> : simple, rapide, sans abonnement imposé ni plugins à surveiller.') +
        p('Les 3 personnes retenues recevront aussi <strong>un RDV Clarté offert</strong> pour poser leurs priorités 2027.') +
        p('Si l’idée t’intéresse, réponds simplement « oui » à ce mail : je te préviens en premier le 12 janvier.') +
        p('Belle fin d’année,<br>Cédric'),
    ),
    text:
      'Bonjour [[data:firstname:""]],\n\nUne courte note avant la pause de fin d’année.\n\nEn janvier, j’ouvre 3 places pour créer ou refaire un site web, livré en 1 semaine : simple, rapide, sans abonnement imposé ni plugins à surveiller.\n\nLes 3 personnes retenues recevront aussi un RDV Clarté offert pour poser leurs priorités 2027.\n\nSi l’idée t’intéresse, réponds simplement « oui » à ce mail : je te préviens en premier le 12 janvier.\n\nBelle fin d’année,\nCédric\n\nMe désinscrire : [[UNSUB_LINK_FR]]\n',
  },
  {
    title: 'Janvier 2027 · 2 Offre',
    subject: '3 sites livrés en 1 semaine, ouverture aujourd’hui',
    preheader: '+ un RDV Clarté offert',
    send: '2027-01-12T09:00:00+01:00',
    html: wrap(
      hello +
        p('Comme annoncé, les 3 places de janvier sont ouvertes.') +
        p('<strong>Ce que tu obtiens</strong>') +
        `<ul style="margin:0 0 16px;padding-left:20px">` +
        li('Un site professionnel, propre et rapide, <strong>livré en 1 semaine</strong> (dès 1 000 CHF HT)') +
        li('Un site que tu modifies toi-même, même depuis ton téléphone') +
        li('Un référencement pensé pour Google <strong>et</strong> pour les IA comme ChatGPT') +
        li('<strong>Un RDV Clarté offert</strong> (1 h en ligne, en petit groupe) pour clarifier tes priorités 2027, au choix le jeudi 21 janvier ou le jeudi 4 février, à 14 h') +
        `</ul>` +
        p('<strong>Ce qu’en disent ceux qui l’ont vécu</strong>') +
        p('« Je peux enfin faire évoluer mon site au rythme de mes idées et de mes projets ! » <em>(Nathalie, kinésithérapeute)</em><br>« Un site super propre et efficace, réalisé en très peu de temps. » <em>(Fábio)</em>') +
        btn('Voir l’offre et réserver un échange gratuit de 25 min') +
        p('Les places sont attribuées dans l’ordre des demandes.') +
        p('Cédric'),
    ),
    text:
      `Bonjour [[data:firstname:""]],\n\nComme annoncé, les 3 places de janvier sont ouvertes.\n\nCe que tu obtiens :\n- Un site professionnel, propre et rapide, livré en 1 semaine (dès 1 000 CHF HT)\n- Un site que tu modifies toi-même, même depuis ton téléphone\n- Un référencement pensé pour Google et pour les IA comme ChatGPT\n- Un RDV Clarté offert (1 h en ligne, en petit groupe), au choix le jeudi 21 janvier ou le jeudi 4 février, à 14 h\n\n« Je peux enfin faire évoluer mon site au rythme de mes idées et de mes projets ! » (Nathalie, kinésithérapeute)\n« Un site super propre et efficace, réalisé en très peu de temps. » (Fábio)\n\nVoir l’offre : ${URL_OFFRE}\n\nLes places sont attribuées dans l’ordre des demandes.\n\nCédric\n\nMe désinscrire : [[UNSUB_LINK_FR]]\n`,
  },
  {
    title: 'Janvier 2027 · 3 Relance',
    subject: 'Les places de janvier partent vite',
    preheader: 'Dernier rappel avant clôture',
    send: '2027-01-18T09:00:00+01:00',
    segment: process.env.MAILJET_SEGMENT_ID_RELANCE,
    html: wrap(
      hello +
        p('Petit rappel : mon offre de janvier (<strong>3 places</strong>, un site livré en 1 semaine, avec le RDV Clarté offert) se termine le 31 janvier.') +
        p('Si ton site actuel te freine (trop lent, impossible à modifier, absent des recherches IA), c’est le bon moment pour le faire avant que l’année ne s’emballe.') +
        btn('Réserver un échange gratuit de 25 min') +
        p('Une question avant de te décider ? Réponds directement à ce mail.') +
        p('Cédric'),
    ),
    text:
      `Bonjour [[data:firstname:""]],\n\nPetit rappel : mon offre de janvier (3 places, un site livré en 1 semaine, avec le RDV Clarté offert) se termine le 31 janvier.\n\nSi ton site actuel te freine (trop lent, impossible à modifier, absent des recherches IA), c’est le bon moment pour le faire avant que l’année ne s’emballe.\n\nRéserver un échange gratuit de 25 min : ${URL_OFFRE}\n\nUne question avant de te décider ? Réponds directement à ce mail.\n\nCédric\n\nMe désinscrire : [[UNSUB_LINK_FR]]\n`,
  },
];

const MAILS = ALL_MAILS.filter((m) => (RELANCE ? m.segment !== undefined || m.title.endsWith('3 Relance') : !m.title.endsWith('3 Relance')));

// Mailjet attend la date de programmation en UTC, sans décalage.
const utc = (iso) => new Date(iso).toISOString().replace(/\.\d+Z$/, '');

async function mj(method, path, body) {
  const auth = Buffer.from(`${process.env.MAILJET_API_KEY}:${process.env.MAILJET_API_SECRET}`).toString('base64');
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${JSON.stringify(json)}`);
  return json.Data || [];
}

(async () => {
  console.log(APPLY ? 'MODE APPLY : création et programmation chez Mailjet\n' : 'SIMULATION (ajouter --apply pour programmer vraiment)\n');
  for (const m of MAILS) {
    console.log(`• ${m.title} | ${m.send} (Zurich) → UTC ${utc(m.send)} | « ${m.subject} »${m.segment ? ` | segment ${m.segment}` : ' | toute la liste'}`);
  }
  if (RELANCE && !process.env.MAILJET_SEGMENT_ID_RELANCE) throw new Error('--relance exige MAILJET_SEGMENT_ID_RELANCE (segment créé dans Mailjet).');
  if (!APPLY) return;

  for (const k of ['MAILJET_API_KEY', 'MAILJET_API_SECRET', 'MAILJET_LIST_ID', 'MAILJET_SENDER_EMAIL', 'MAILJET_SENDER_NAME']) {
    if (!process.env[k]) throw new Error(`Variable manquante : ${k}`);
  }
  const existing = await mj('GET', '/campaigndraft?Limit=200');
  for (const m of MAILS) {
    if (existing.some((d) => d.Title === m.title)) {
      console.log(`↷ « ${m.title} » existe déjà, ignoré.`);
      continue;
    }
    const [draft] = await mj('POST', '/campaigndraft', {
      Locale: 'fr_FR',
      Sender: process.env.MAILJET_SENDER_NAME,
      SenderEmail: process.env.MAILJET_SENDER_EMAIL,
      Subject: m.subject,
      Title: m.title,
      ContactsListID: Number(process.env.MAILJET_LIST_ID),
      ...(m.segment ? { SegmentationID: Number(m.segment) } : {}),
    });
    await mj('POST', `/campaigndraft/${draft.ID}/detailcontent`, { 'Html-part': m.html, 'Text-part': m.text });
    await mj('POST', `/campaigndraft/${draft.ID}/schedule`, { Date: utc(m.send) });
    const [back] = await mj('GET', `/campaigndraft/${draft.ID}/schedule`).catch(() => [{}]);
    console.log(`✓ « ${m.title} » programmé (brouillon ${draft.ID}). Attendu : ${utc(m.send)} UTC (${m.send}). Mailjet indique : ${back.Date || 'à vérifier dans l’interface'}`);
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
