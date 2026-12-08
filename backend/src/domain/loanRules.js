// ─────────────────────────────────────────────────────────────
// BUT : les règles métier sur les emprunts (R1, R2, R3, R6).
// Aucune base de données ici : on reçoit des données, on juge.
// ─────────────────────────────────────────────────────────────

// On importe seulement trois des cinq fabriques de refus.
const { forbidden, notFound, conflict } = require('./errors');

// Vérifie qu'on a le droit d'EMPRUNTER.
// Reçoit un objet avec deux informations (déstructuration) :
//   book            : le livre trouvé (ou undefined s'il n'existe pas)
//   alreadyBorrowed : true si l'adhérent a déjà ce livre en cours
function assertCanBorrow({ book, alreadyBorrowed }) {
  // "!book" est vrai quand book est absent : le livre n'existe pas.
  if (!book) throw notFound('Livre introuvable');
  // R2 est testée AVANT R1 : si Sara tient déjà le dernier exemplaire,
  // le message "vous l'avez déjà" est plus utile que "plus de stock".
  if (alreadyBorrowed) throw conflict('Vous avez déjà emprunté ce livre'); // R2
  // R1 : il faut au moins 1 exemplaire disponible.
  if (book.availableCopies < 1) throw conflict('Aucun exemplaire disponible'); // R1
}

// Vérifie qu'on a le droit de RENDRE.
//   loan : l'emprunt trouvé (ou undefined)
//   user : la personne connectée { id, role }
function assertCanReturn({ loan, user }) {
  if (!loan) throw notFound('Emprunt introuvable');
  // R6 : refus si ce n'est PAS son emprunt ET qu'il n'est PAS bibliothécaire.
  // "&&" = "et" ; "!==" = "est différent de".
  if (loan.userId !== user.id && user.role !== 'librarian') {
    throw forbidden("Cet emprunt n'est pas le vôtre"); // R6
  }
  // R3 : un emprunt déjà rendu ne se rend pas deux fois.
  if (loan.status === 'rendu') throw conflict('Ce livre a déjà été rendu'); // R3
}

module.exports = { assertCanBorrow, assertCanReturn };