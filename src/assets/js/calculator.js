import { fields, normalize, readParams, calculate } from './potential.mjs';

const root = document.querySelector('#simulation');
const find = selector => root.querySelector(selector);
const status = find('[role=status]');
const fallback = find('textarea');
const number = new Intl.NumberFormat('fr-CH', { maximumFractionDigits: 2 });
const money = value => number.format(value) + ' CHF';
const params = readParams(location.hash.slice(1));
const controls = [];

function duration(months) {
  if (months === null) return 'Non calculable (net nul ou négatif)';
  if (months > 0 && months < 0.1) return 'Moins de 0,1 mois';
  return number.format(Math.round(months * 10) / 10) + ' mois';
}

function render() {
  const result = calculate(params);
  const values = { ...result, 50: calculate(params, .5).net, 75: calculate(params, .75).net, 100: result.net };
  for (const element of root.querySelectorAll('[data-result]')) {
    const key = element.dataset.result;
    const value = values[key];
    element.textContent = key === 'months' ? duration(value)
      : key === 'hours' ? number.format(value) + ' h' : money(value);
  }
  const scale = Math.max(result.time, result.savings, result.costs, 1);
  for (const key of ['time', 'savings', 'costs']) {
    find('#bar-' + key).style.width = result[key] / scale * 100 + '%';
  }
  fallback.hidden = true;
  status.textContent = '';
}

for (const group of root.querySelectorAll('[data-key]')) {
  const key = group.dataset.key;
  const [min, max, , step] = fields[key];
  const [input, slider] = group.querySelectorAll('input');
  for (const control of [input, slider]) Object.assign(control, { min, max, step });
  function sync(editing = false) {
    slider.value = params[key];
    if (!editing) input.value = params[key];
    group.querySelector('.print-value').textContent = number.format(params[key]);
  }
  sync();
  controls.push(sync);
  slider.oninput = () => {
    params[key] = normalize(key, slider.value);
    sync();
    render();
  };
  input.oninput = () => {
    if (!input.value) return;
    params[key] = normalize(key, input.value);
    sync(true);
    render();
  };
  input.onblur = () => sync();
  input.onkeydown = event => {
    if (event.key === 'Enter') sync();
  };
}
function loadParams(fragment) {
  Object.assign(params, readParams(fragment));
  for (const sync of controls) sync();
  render();
}
window.addEventListener('hashchange', () => {
  if (location.hash.includes('=')) loadParams(location.hash.slice(1));
});
find('#reset').onclick = () => {
  loadParams('');
  history.replaceState(null, '', location.pathname + location.search);
  status.textContent = 'Hypothèses réinitialisées.';
};
async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = message;
  } catch {
    fallback.hidden = false;
    fallback.value = text;
    fallback.select();
    status.textContent = 'Copiez le texte sélectionné.';
  }
}
find('#share').onclick = () => copy(location.origin + location.pathname + '#' + new URLSearchParams(params), 'Lien copié.');
find('#copy').onclick = () => {
  const assumptions = Array.from(root.querySelectorAll('[data-key]'), group =>
    group.querySelector('label').textContent + ' — ' + number.format(params[group.dataset.key]));
  copy([...assumptions, find('#report').innerText, document.querySelector('#notice').textContent].join('\n'), 'Résumé copié.');
};
find('#print').onclick = () => window.print();
let wasOpen;
window.addEventListener('beforeprint', () => {
  wasOpen = find('details').open;
  find('details').open = true;
});
window.addEventListener('afterprint', () => { find('details').open = wasOpen; });
render();
root.hidden = false;
