const { requireId } = require('../domain/bookRules');
const { assertCanBorrow, assertCanReturn } = require('../domain/loanRules');

class LoanService {
  // On reçoit : un repository (lecture simple) et l'unité de travail (transactions).
  constructor(loanRepository, unitOfWork) {
    this.loans = loanRepository;
    this.unitOfWork = unitOfWork;
  }

  // Les emprunts de l'utilisateur connecté.
  listFor(user) {
    return this.loans.findByUser(user.id);
  }

  async borrow(user, bookId) {
    const id = requireId(bookId); // vérifier que l'identifiant est correct
    // Tout ce qui suit est UNE transaction : tout réussit ou tout est annulé.
    // run() nous donne des repositories { books, loans } branchés sur la transaction.
    return this.unitOfWork.run(async ({ books, loans }) => {
      // 1. LIRE (le livre est verrouillé : personne d'autre ne le modifie en même temps)
      const book = await books.findByIdForUpdate(id);
      const alreadyBorrowed = await loans.hasActive(user.id, id);
      // 2. VÉRIFIER les règles R1 et R2 (lance une erreur si refus)
      assertCanBorrow({ book, alreadyBorrowed });
      // 3. ÉCRIRE : créer l'emprunt puis baisser le stock
      const loan = await loans.create({ userId: user.id, book });
      await books.changeStock(id, -1); // R4
      return loan;
    });
  }

  async giveBack(user, loanId) {
    const id = requireId(loanId);
    return this.unitOfWork.run(async ({ books, loans }) => {
      // 1. LIRE l'emprunt (verrouillé)
      const loan = await loans.findByIdForUpdate(id);
      // 2. VÉRIFIER R6 (droits) et R3 (pas déjà rendu)
      assertCanReturn({ loan, user });
      // 3. ÉCRIRE : marquer rendu puis remonter le stock
      const returned = await loans.markReturned(loan);
      await books.changeStock(loan.bookId, 1); // R4
      return returned;
    });
  }
}
module.exports = { LoanService };