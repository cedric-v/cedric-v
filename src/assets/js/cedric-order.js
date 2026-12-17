// Only called on professional service pages. No billing data stored in the browser.
window.openCedricOrder = function(product, locale, initial = 'unique') {
  const en = locale === 'en';
  const t = (fr, english) => en ? english : fr;
  const diagnostic = product === 'diagnostic-digital';
  const [name, single, monthly] = {
    'diagnostic-digital': ['Diagnostic Clarté', 750],
    'focus-sos': ['Focus SOS', 300, 100],
    croissance: [t('Croissance', 'Growth'), 875, 299],
    immersion: ['Immersion', 2500, 850]
  }[product];
  const amounts = n => (n / 100).toFixed(2) + ' CHF';
  const taxLabel = t('HT', 'excl. VAT');
  const attemptId = crypto.randomUUID();
  const dialog = document.createElement('dialog');
  dialog.id = 'cv-order';
  dialog.setAttribute('aria-labelledby', 'cv-title');
  function field(key, label, autocomplete, max = 120, optional = false) {
    return `<label>${label}<input name="${key}" type="${key === 'email' ? 'email' : 'text'}"
      autocomplete="${autocomplete}" maxlength="${max}" ${optional ? '' : 'required'}></label>`;
  }
  dialog.innerHTML = `
    <header><h2 id="cv-title">${name}</h2><button type="button" aria-label="${t('Fermer','Close')}">×</button></header>
    <form>
      ${monthly ? `<fieldset><legend>${t('Rythme de paiement','Payment schedule')}</legend>
        <label><input name="variant" type="radio" value="unique" checked> ${t('En une fois','Pay in full')} · ${single} CHF ${taxLabel}</label>
        <label><input name="variant" type="radio" value="3x"> 3 × ${monthly} CHF ${taxLabel} · ${t('par mois, par carte','monthly, by card')}</label>
      </fieldset>` : '<input name="variant" type="hidden" value="unique">'}
      <fieldset><legend>${t('Facturation','Billing details')}</legend>
        <div class="cv-grid">
          <label>${t('Profil','Customer type')}<select name="kind">
            <option value="business">${t('Entreprise ou indépendant','Business or freelancer')}</option>
            <option value="private">${t('Particulier','Individual')}</option>
          </select></label>
          <label>${t('Pays de facturation','Billing country')}<select name="country" autocomplete="country"></select></label>
        </div>
        <fieldset id="cv-business" class="cv-grid">
          ${field('company', t('Raison sociale ou nom de l’indépendant','Company or freelancer name'), 'organization')}
          ${field('vat', t('N° TVA (facultatif)','VAT ID (optional)'), 'off', 40, true)}
        </fieldset>
        <small id="cv-tax-note" hidden></small>
        <div class="cv-grid">
          ${field('firstName', t('Prénom','First name'), 'given-name')}
          ${field('lastName', t('Nom','Last name'), 'family-name')}
        </div>
        ${field('email', t('Adresse e-mail','Email address'), 'email', 254)}
        <input name="website" hidden tabindex="-1" autocomplete="off">
      </fieldset>
      <fieldset><legend>${t('Mode de règlement','Payment method')}</legend>
        <label><input type="radio" name="method" value="card" checked> ${t('Carte en ligne','Online card payment')} · Stripe</label>
        <div id="cv-bank">
          <label><input type="radio" name="method" value="CHF"> ${t('Virement sur facture','Bank transfer on invoice')} · CHF</label>
          <label><input type="radio" name="method" value="EUR"> ${t('Virement sur facture','Bank transfer on invoice')} · EUR</label>
        </div>
        <small id="cv-hint"></small>
      </fieldset>
      <fieldset id="cv-address" hidden><legend>${t('Adresse de facturation','Billing address')}</legend>
        ${field('street', t('Rue et numéro','Street address'), 'street-address')}
        <div class="cv-grid">
          ${field('postal', t('Code postal','Postal code'), 'postal-code', 20)}
          ${field('city', t('Localité','City'), 'address-level2')}
        </div>
      </fieldset>
      <div id="cv-summary" aria-live="polite"></div>
      <p role="alert"></p>
      <button type="submit" class="btn-primary"></button>
    </form>`;
  document.body.append(dialog);
  const $ = selector => dialog.querySelector(selector);
  const form = $('form');
  const f = form.elements;
  const submit = $('[type=submit]');
  const countries = new Intl.DisplayNames([locale], {type: 'region'});
  const codes = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
  codes.sort((a,b) => countries.of(a).localeCompare(countries.of(b), locale));
  for (const code of codes) f.country.add(new Option(countries.of(code), code));
  f.country.value = 'CH';
  f.variant.value = initial;
  function render() {
    const split = f.variant.value === '3x';
    if (split) f.method.value = 'card';
    $('#cv-bank').querySelectorAll('input').forEach(el => el.disabled = split);
    $('#cv-bank').hidden = split;
    const card = f.method.value === 'card';
    const swiss = ['CH','LI'].includes(f.country.value);
    const address = $('#cv-address');
    address.hidden = address.disabled = card;
    const business = $('#cv-business');
    business.hidden = business.disabled = f.kind.value !== 'business';
    f.postal.required = swiss;
    f.vat.placeholder = f.country.value === 'CH' ? 'CHE-123.456.789 TVA' : t('Avec préfixe si applicable', 'Include prefix if applicable');
    const note = $('#cv-tax-note');
    note.hidden = business.hidden || !card;
    note.textContent = t(
      'La raison sociale et le numéro de TVA, si disponible, sont transmis à Stripe. Certains formats locaux peuvent nécessiter une confirmation.',
      'Your business name and any VAT ID are sent to Stripe. Some local formats may need confirmation.'
    );
    $('#cv-hint').textContent = card ?
      t('Paiement sécurisé par Stripe. ' + (diagnostic ? 'Vérifiez votre adresse et le total avant de payer.' :
        'Vérifie ton adresse et le total avant de payer.'), 'Secure payment via Stripe. Check your address and total before paying.') :
      t('Facture sous un jour ouvré. Réservation confirmée après paiement.',
        'Invoice within one business day. Booking confirmed after payment.');
    const net = (split ? monthly : single) * 100;
    const tax = Math.round(net * 81 / 1000);
    const count = split ? 3 : 1;
    const row = (label, value) => `<div><span>${label}</span><b>${value}</b></div>`;
    $('#cv-summary').innerHTML =
      row(name + ' · ' + taxLabel, (split ? '3 × ' : '') + amounts(net)) +
      (swiss ? row(t('TVA estimée · 8,1 %','Estimated VAT · 8.1%'), amounts(tax * count)) +
        row(t('Total TTC estimé','Estimated total incl. VAT'), amounts((net + tax) * count)) +
        (split ? `<small>3 × ${amounts(net + tax)} ${t('TTC','incl. VAT')}</small>` : '') :
        row('Total ' + taxLabel, amounts(net * count)) +
        `<small>${t('TVA à déterminer selon le pays et le statut du client.', 'Tax depends on billing country and customer status.')}</small>`) +
      (f.method.value === 'EUR' ? `<small>${t('Conversion en EUR au taux applicable à l’émission de la facture.', 'Converted to EUR at the applicable rate when invoiced.')}</small>` : '');
    submit.textContent = card ? t('Continuer vers Stripe →','Continue to Stripe →') :
      t(diagnostic ? 'Demander ma facture →' : 'Recevoir ma facture →','Request invoice →');
  }
  form.onchange = render;
  f.vat.setAttribute('aria-describedby', 'cv-tax-note cv-error');
  $('[role=alert]').id = 'cv-error';
  form.oninput = () => {
    f.vat.removeAttribute('aria-invalid');
    $('#cv-error').textContent = '';
  };
  const close = $('header button');
  close.onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  dialog.oncancel = event => { if (submit.disabled) event.preventDefault(); };
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const data = {product, locale, attemptId, ...Object.fromEntries(new FormData(form))};
    data.billingVersion = 2;
    const card = data.method === 'card';
    const error = $('[role=alert]');
    error.textContent = '';
    const controls = [...form.elements].filter(el => !el.disabled);
    controls.forEach(el => el.disabled = true);
    close.disabled = true;
    submit.textContent = t('Un instant…','Please wait…');
    try {
      await loadFirebase();
      const call = firebase.app().functions('europe-west1').httpsCallable(card ? 'createStripeCheckoutSession' : 'requestCedricInvoice');
      const result = (await call(data)).data;
      if (card && result.url) {
        window.location.assign(result.url);
        return;
      }
      if (card || !result.reference) throw new Error('Missing response');
      dialog.oncancel = null;
      form.replaceChildren();
      const message = document.createElement('p');
      message.tabIndex = -1;
      message.textContent = t('Demande reçue · ', 'Request received · ') + result.reference +
        t('. La facture sera envoyée sous un jour ouvré. La réservation sera confirmée après règlement.',
          '. Your invoice will arrive within one business day. Booking is confirmed after payment.');
      form.append(message);
      message.focus();
      close.disabled = false;
    } catch (e) {
      controls.forEach(el => el.disabled = false);
      close.disabled = false;
      render();
      if (e.details?.field === 'vat') {
        error.textContent = t('Vérifiez le pays et le format du numéro de TVA (préfixe obligatoire dans l’UE).',
          'Check the country and VAT ID format. EU VAT IDs require a country prefix.');
        f.vat.setAttribute('aria-invalid', 'true');
        f.vat.focus();
        return;
      }
      error.textContent = e.code === 'functions/already-exists' ?
        t('Une demande existe déjà pour cette offre. Merci de nous contacter pour la modifier.', 'An invoice was already requested. Contact us to change it.') :
        e.code === 'functions/resource-exhausted' ? t('Merci de réessayer dans dix minutes.', 'Please try again in ten minutes.') :
        t('Envoi impossible. Merci de vérifier les coordonnées ou de nous contacter.', 'Unable to submit. Check your details or contact us.');
    }
  };
  render();
  dialog.showModal();
};
