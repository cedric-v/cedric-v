// Date du prochain RDV Clarté, calculée automatiquement :
// le premier jeudi de chaque mois à 14h (heure de Suisse / Europe/Zurich).
//
// - Si le premier jeudi du mois courant est déjà passé, on prend celui du mois suivant.
// - Le changement d'heure (CET/CEST) est géré automatiquement.
// - Dates exceptionnelles : lister dans EXTRA_DATES des RDV supplémentaires (ISO 8601 avec
//   décalage horaire). Le prochain RDV est le plus proche entre ces dates (encore futures)
//   et la règle ci-dessus. Laisser vide pour ne rien ajouter.
//
// Le site est reconstruit chaque vendredi (voir .github/workflows/deploy.yml) : la date
// affichée et le schema Event passent donc au RDV suivant le lendemain du RDV.
const EXTRA_DATES = [
  "2026-12-17T14:00:00+01:00", // RDV exceptionnel de décembre 2026
  "2027-01-21T14:00:00+01:00", // RDV supplémentaire de janvier 2027 (offre site web)
];
const TIMEZONE = "Europe/Zurich";
const START_HOUR = 14;

// Décalage (ms) de Europe/Zurich par rapport à UTC à l'instant donné.
function zoneOffsetMs(utcMs) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: TIMEZONE, hourCycle: "h23",
      year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric",
    }).formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]),
  );
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(utcMs / 1000) * 1000;
}

// Instant UTC correspondant à y-m-d hh:00 heure de Zurich.
function zurichToDate(y, m, d, h) {
  const guess = Date.UTC(y, m, d, h);
  let ms = guess - zoneOffsetMs(guess);
  ms = guess - zoneOffsetMs(ms);
  return new Date(ms);
}

function firstThursday(y, m) {
  const dow = new Date(Date.UTC(y, m, 1)).getUTCDay(); // 0 = dimanche … 4 = jeudi
  return 1 + ((4 - dow + 7) % 7);
}

function nextDate(now) {
  const candidates = EXTRA_DATES.map((d) => new Date(d)).filter((d) => d.getTime() > now.getTime());
  let y = now.getUTCFullYear();
  let m = now.getUTCMonth();
  for (let i = 0; i < 3; i++) {
    const d = zurichToDate(y, m, firstThursday(y, m), START_HOUR);
    if (d.getTime() > now.getTime()) { candidates.push(d); break; }
    m += 1;
    if (m > 11) { m = 0; y += 1; }
  }
  return candidates.sort((a, b) => a - b)[0];
}

function fmt(start, locale, opts) {
  return new Intl.DateTimeFormat(locale, { timeZone: TIMEZONE, ...opts }).format(start);
}

module.exports = function () {
  const start = nextDate(new Date());
  return {
    iso: start.toISOString(),
    upcoming: true,
    fr: {
      date: fmt(start, "fr-CH", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", ""),
      time: fmt(start, "fr-CH", { hour: "numeric", minute: "2-digit" }).replace(":", "h").replace(/h00$/, "h"),
    },
    en: {
      date: fmt(start, "en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      time: fmt(start, "en-US", { hour: "numeric", minute: "2-digit" }),
    },
  };
};
module.exports.nextDate = nextDate;
