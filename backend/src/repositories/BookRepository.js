const { toBook } = require('../models/Book');

class BookRepository {
  // "db" = ce qui sait exécuter du SQL : le pool, ou une connexion de transaction.
  // On le reçoit de l'extérieur (on ne le crée pas ici).
  constructor(db) {
    this.db = db;
  }

  // Tous les livres, triés par identifiant.
  async findAll() {
    // query() renvoie un objet dont "rows" est le tableau des lignes.
    const { rows } = await this.db.query('SELECT * FROM books ORDER BY id');
    return rows.map(toBook); // chaque ligne devient un objet livre
  }

  // Un livre par son identifiant.
  // $1 est remplacé par id : jamais de texte collé dans la requête (anti-injection SQL).
  async findById(id) {
    const { rows } = await this.db.query('SELECT * FROM books WHERE id = $1', [id]);
    return toBook(rows[0]); // rows[0] = première ligne, ou undefined s'il n'y en a pas
  }

  // FOR UPDATE : les autres transactions attendent leur tour sur ce livre.
  // Évite que deux personnes empruntent en même temps le dernier exemplaire.
  async findByIdForUpdate(id) {
    const { rows } = await this.db.query('SELECT * FROM books WHERE id = $1 FOR UPDATE', [id]);
    return toBook(rows[0]);
  }

  // Ajoute un livre. À sa création, tous les exemplaires sont disponibles :
  // $3 est utilisé deux fois (total_copies ET available_copies).
  // RETURNING * : la base nous renvoie la ligne créée.
  async create({ title, author, totalCopies }) {
    const { rows } = await this.db.query(
      'INSERT INTO books (title, author, total_copies, available_copies) VALUES ($1, $2, $3, $3) RETURNING *',
      [title, author, totalCopies]
    );
    return toBook(rows[0]);
  }

  // Change le stock de "delta" (-1 pour un emprunt, +1 pour un retour) : R4.
  async changeStock(id, delta) {
    await this.db.query('UPDATE books SET available_copies = available_copies + $2 WHERE id = $1', [id, delta]);
  }
}
module.exports = { BookRepository };