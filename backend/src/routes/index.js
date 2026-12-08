const { Router } = require('express');
const { authenticate, requireRole } = require('../middlewares/auth');

// Reçoit tout ce dont il a besoin (déstructuration) et renvoie un "router" Express.
function createRouter({ authController, bookController, loanController, tokenService }) {
  const router = Router();
  // "auth" = le portier "avez-vous un badge valide ?"
  const auth = authenticate(tokenService);

  // Routes publiques : aucun portier
  router.post('/auth/register', authController.register);
  router.post('/auth/login', authController.login);

  router.get('/books', bookController.list);
  router.get('/books/:id', bookController.get);
  // Les portiers s'exécutent de gauche à droite : badge, puis rôle, puis contrôleur.
  router.post('/books', auth, requireRole('librarian'), bookController.create); // R5

  // Routes réservées aux personnes connectées
  router.get('/loans', auth, loanController.list);
  router.post('/loans', auth, loanController.create);
  router.post('/loans/:id/return', auth, loanController.giveBack);

  return router;
}
module.exports = { createRouter };