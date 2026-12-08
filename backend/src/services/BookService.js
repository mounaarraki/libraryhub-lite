const { requireId, validateNewBook } = require('../domain/bookRules');
const { notFound } = require('../domain/errors');

class BookService {
  // Le service reçoit son repository : il ne le crée pas lui-même
  // (c'est app.js qui décidera quel repository lui donner, étape 11).
  constructor(bookRepository) {
    this.books = bookRepository;
  }

  // Liste de tous les livres : rien à vérifier, on transmet.
  list() {
    return this.books.findAll();
  }

  // Un livre : on valide l'id, on lit, on refuse s'il n'existe pas.
  async get(id) {
    const book = await this.books.findById(requireId(id)); // 1. valider + lire
    if (!book) throw notFound('Livre introuvable'); // 2. règle : il doit exister
    return book;
  }

  // Ajout : on valide d'abord (titre, auteur, exemplaires), puis on écrit.
  // (La règle R5, "seul un bibliothécaire", est vérifiée par la route, étape 11.)
  async add(data) {
    return this.books.create(validateNewBook(data));
  }
}
module.exports = { BookService };