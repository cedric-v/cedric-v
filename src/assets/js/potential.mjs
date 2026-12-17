export const fields = {
  equipe: [1, 100, 5, 1],
  heures: [0, 10, 2, 0.5],
  taux: [30, 150, 70, 5],
  charges: [0, 5000, 300, 50],
  investissement: [0, 50000, 5000, 500],
  frais: [0, 2000, 0, 50],
  semaines: [1, 52, 46, 1],
};

export function normalize(key, value) {
  const [min, max, initial, step] = fields[key];
  if (!/^-?\d+([.,]\d+)?$/.test(String(value))) return initial;
  const n = Number(String(value).replace(',', '.'));
  if (!Number.isFinite(n)) return initial;
  return Math.max(min, Math.min(max, min + Math.round((n - min) / step) * step));
}

export function readParams(fragment) {
  const params = new URLSearchParams(fragment);
  return Object.fromEntries(Object.keys(fields).map(key => [key, normalize(key, params.get(key))]));
}

export function calculate({ equipe, heures, taux, charges, investissement, frais, semaines }, share = 1) {
  const hours = equipe * heures * semaines * share;
  const time = hours * taux;
  const savings = charges * 12 * share;
  const costs = frais * 12;
  const gross = time + savings;
  const net = gross - costs;
  return { hours, time, savings, costs, gross, net, first: net - investissement,
    months: net > 0 ? investissement / net * 12 : null, three: net * 3 - investissement };
}
