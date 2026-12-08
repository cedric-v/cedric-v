// Offre de janvier 2027 (encart sur site-web-rapide). Elle s'arrête d'elle-même :
// - à la construction du site, `active` vaut false après la date de fin, donc l'encart n'est plus généré ;
// - dans le navigateur, un petit script le retire aussi dès que la date est passée (HTML en cache, entre deux builds).
// Une fois la campagne terminée, on peut supprimer ce fichier et les deux blocs `offre-janvier`.
const END = "2027-02-01T00:00:00+01:00"; // clôture : 31 janvier 2027 inclus

module.exports = function () {
  return { end: END, active: Date.now() < Date.parse(END) };
};
