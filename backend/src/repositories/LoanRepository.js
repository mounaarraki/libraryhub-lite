const { toLoan } = require('../models/Loan');

// Requête de base réutilisée : on joint "books" pour récupérer le titre.
// "l" et "b" sont des alias (noms courts) pour loans et books.
const SELECT = 'SELECT l.*, b.title AS book_title FROM loans l JOIN books b ON b.id = l.book_id';

class LoanRepository {
  constructor(db) {
    this.db = db;
  }

  // Les emprunts d'un utilisateur, du plus récent au plus ancien.
  async findByUser(userId) {
    const { rows } = await this.db.query(`${SELECT} WHERE l.user_id = $1 ORDER BY l.id DESC`, [userId]);
    return rows.map(toLoan);
  }

  // Un emprunt, verrouillé pendant la transaction (comme pour les livres).
  // "OF l" : on ne verrouille que la table loans, pas books.
  async findByIdForUpdate(id) {
    const { rows } = await this.db.query(`${SELECT} WHERE l.id = $1 FOR UPDATE OF l`, [id]);
    return toLoan(rows[0]);
  }

  // Cet utilisateur a-t-il déjà ce livre en cours ? (pour R2)
  async hasActive(userId, bookId) {
    const { rows } = await this.db.query(
      "SELECT 1 FROM loans WHERE user_id = $1 AND book_id = $2 AND status = 'en_cours'",
      [userId, bookId]
    );
    return rows.length > 0; // au moins une ligne = oui
  }

  // Crée un emprunt. Le titre n'est pas dans la ligne insérée,
  // alors on l'ajoute à la main avec { ...rows[0], book_title }.
  async create({ userId, book }) {
    const { rows } = await this.db.query(
      'INSERT INTO loans (user_id, book_id) VALUES ($1, $2) RETURNING *',
      [userId, book.id]
    );
    return toLoan({ ...rows[0], book_title: book.title });
  }

  // Marque un emprunt comme rendu, avec la date de retour.
  async markReturned(loan) {
    const { rows } = await this.db.query(
      "UPDATE loans SET status = 'rendu', returned_at = NOW() WHERE id = $1 RETURNING *",
      [loan.id]
    );
    return toLoan({ ...rows[0], book_title: loan.bookTitle });
  }
}
module.exports = { LoanRepository };