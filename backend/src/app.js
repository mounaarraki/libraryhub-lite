const express = require('express');
const cors = require('cors');
const { createUnitOfWork } = require('./db/unitOfWork');
const { BookRepository } = require('./repositories/BookRepository');
const { LoanRepository } = require('./repositories/LoanRepository');
const { UserRepository } = require('./repositories/UserRepository');
const { BookService } = require('./services/BookService');
const { LoanService } = require('./services/LoanService');
const { AuthService } = require('./services/AuthService');
const { AuthController } = require('./controllers/AuthController');
const { BookController } = require('./controllers/BookController');
const { LoanController } = require('./controllers/LoanController');
const { passwordHasher } = require('./security/passwordHasher');
const { createTokenService } = require('./security/tokenService');
const { createRouter } = require('./routes');
const { errorHandler } = require('./middlewares/errorHandler');

// Le seul endroit qui choisit et relie les composants.
// Reçoit : le pool de connexions, le secret JWT, l'adresse du frontend autorisée.
function createApp({ pool, jwtSecret, corsOrigin }) {
  // Pour les transactions : à chaque connexion de transaction, on fabrique
  // des repositories branchés dessus.
  const unitOfWork = createUnitOfWork(pool, (db) => ({
    books: new BookRepository(db),
    loans: new LoanRepository(db),
  }));
  const tokenService = createTokenService(jwtSecret);
  // On construit de l'intérieur vers l'extérieur : repository -> service -> contrôleur.
  const authService = new AuthService(new UserRepository(pool), passwordHasher, tokenService);
  const bookService = new BookService(new BookRepository(pool));
  const loanService = new LoanService(new LoanRepository(pool), unitOfWork);

  const app = express();
  // CORS : autorise le navigateur à appeler l'API depuis l'adresse du frontend.
  app.use(cors({ origin: corsOrigin }));
  // Lit le JSON des requêtes et le met dans req.body.
  app.use(express.json());
  // Route de santé, utilisée par Docker (étape 14).
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  // Toutes nos routes commencent par /api.
  app.use('/api', createRouter({
    authController: new AuthController(authService),
    bookController: new BookController(bookService),
    loanController: new LoanController(loanService),
    tokenService,
  }));
  // Aucune route n'a correspondu : 404 en JSON.
  app.use((req, res) => res.status(404).json({ error: 'Route introuvable' }));
  // TOUJOURS en dernier : attrape les erreurs de tout ce qui précède.
  app.use(errorHandler);

  // On renvoie aussi authService : server.js en a besoin pour créer le bibliothécaire.
  return { app, authService };
}
module.exports = { createApp };