class BookController {
  constructor(bookService) {
    this.service = bookService;
  }

  // GET /api/books : renvoie la liste en JSON
  list = async (req, res) => res.json(await this.service.list());

  // GET /api/books/:id : ":id" de l'adresse est lu dans req.params.id (du texte).
  // Number() le transforme en nombre ; le service le validera.
  get = async (req, res) => res.json(await this.service.get(Number(req.params.id)));

  // POST /api/books : crée un livre, répond 201
  create = async (req, res) => res.status(201).json(await this.service.add(req.body ?? {}));
}
module.exports = { BookController };