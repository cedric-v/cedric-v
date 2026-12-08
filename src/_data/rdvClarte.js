// Source unique de la date du prochain RDV Clarté.
// Pour publier une nouvelle date : modifier NEXT_DATE (ISO 8601, avec le bon décalage
// horaire : +01:00 en hiver / CET, +02:00 en été / CEST), puis redéployer.
// Une fois la date passée, la page affiche automatiquement un message de repli
// (« prochaine date sur demande ») et le schema Event est retiré au build suivant.
// Côté navigateur, un petit script masque aussi la date dès qu'elle est passée,
// sans attendre un nouveau déploiement.
const NEXT_DATE = "2026-12-17T14:00:00+01:00";

const start = new Date(NEXT_DATE);

function fmt(locale, opts) {
  return new Intl.DateTimeFormat(locale, { timeZone: "Europe/Zurich", ...opts }).format(start);
}

module.exports = function () {
  const upcoming = start.getTime() > Date.now();
  return {
    iso: NEXT_DATE,
    upcoming,
    fr: {
      date: fmt("fr-CH", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", ""),
      time: fmt("fr-CH", { hour: "numeric", minute: "2-digit" }).replace(":", "h").replace(/h00$/, "h"),
    },
    en: {
      date: fmt("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      time: fmt("en-US", { hour: "numeric", minute: "2-digit" }),
    },
  };
};
