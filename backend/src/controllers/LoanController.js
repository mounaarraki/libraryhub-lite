class LoanController {
  constructor(loanService) {
    this.service = loanService;
  }

  // GET /api/loans : les emprunts de la personne connectée
  list = async (req, res) => res.json(await this.service.listFor(req.user));

  // POST /api/loans avec { "bookId": 3 }. "?." évite un plantage si le corps est absent.
  create = async (req, res) =>
    res.status(201).json(await this.service.borrow(req.user, req.body?.bookId));

  // POST /api/loans/:id/return : rend l'emprunt numéro :id
  giveBack = async (req, res) =>
    res.json(await this.service.giveBack(req.user, Number(req.params.id)));
}
module.exports = { LoanController };