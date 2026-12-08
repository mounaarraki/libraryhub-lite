const { DomainError } = require('../domain/errors');

// Correspondance entre le TYPE d'erreur métier et le code HTTP.
const STATUS = { INVALID: 400, UNAUTHORIZED: 401, FORBIDDEN: 403, NOT_FOUND: 404, CONFLICT: 409 };

// Les 4 paramètres indiquent à Express que cette fonction traite les erreurs.
//   err = l'erreur, req/res = requête et réponse, next = (inutilisé ici)
function errorHandler(err, req, res, next) {
  // Cas 1 : un refus métier (créé avec invalid(), conflict()...)
  // "instanceof" : est-ce bien une DomainError ?
  if (err instanceof DomainError) {
    return res.status(STATUS[err.code]).json({ error: err.message });
  }
  // Cas 2 : le client a envoyé un JSON mal écrit (détecté par express.json())
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON invalide' });
  }
  // Cas 3 : bug imprévu. On écrit les détails dans les journaux du serveur,
  // mais on ne les montre PAS au client (ils pourraient révéler des secrets).
  console.error(err);
  res.status(500).json({ error: 'Erreur serveur' });
}
module.exports = { errorHandler };