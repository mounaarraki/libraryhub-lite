// ─────────────────────────────────────────────────────────────
// BUT : définir comment l'application signale un refus.
// Ici, ni Express, ni HTTP, ni base de données : on décrit
// seulement QU'IL Y A UN PROBLÈME et DE QUEL TYPE.
// (L'étape 7 traduira ces types en codes HTTP : 400, 404...)
// ─────────────────────────────────────────────────────────────

// "class" = un moule pour fabriquer des objets.
// "extends Error" = notre erreur est une erreur JavaScript normale,
// à laquelle on ajoute ce dont on a besoin : un "code".
class DomainError extends Error {
  // Le constructeur s'exécute à chaque création d'une erreur.
  //   code    : le TYPE du refus ('NOT_FOUND', 'CONFLICT'...)
  //   message : la phrase lisible ('Livre introuvable')
  constructor(code, message) {
    super(message); // confie le message à la classe Error de JavaScript
    this.code = code; // garde le type dans l'objet pour le retrouver plus tard
  }
}

// "make" est une FABRIQUE : on lui donne un code, elle rend une
// fonction spécialisée pour ce code.
//   make('CONFLICT') rend (message) => new DomainError('CONFLICT', message)
// Sans elle, on réécrirait cinq fois presque le même code.
const make = (code) => (message) => new DomainError(code, message);

// "module.exports" = ce que ce fichier met à disposition des autres.
// Un autre fichier écrira : const { conflict } = require('./errors');
module.exports = {
  DomainError, // le moule : sert à reconnaître une erreur métier (étape 7)
  invalid: make('INVALID'), // demande incorrecte
  unauthorized: make('UNAUTHORIZED'), // identité inconnue
  forbidden: make('FORBIDDEN'), // identité connue, action interdite
  notFound: make('NOT_FOUND'), // élément inexistant
  conflict: make('CONFLICT'), // contradiction avec une règle
};