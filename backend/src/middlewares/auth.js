const { unauthorized, forbidden } = require('../domain/errors');

// Un middleware est une fonction qui s'exécute AVANT le contrôleur.
// Elle appelle next() pour laisser passer, ou lance une erreur pour bloquer.
const authenticate = (tokenService) => (req, res, next) => {
  // L'en-tête ressemble à : "Bearer eyJhbGci..." -> on le coupe en deux au niveau de l'espace.
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized('Connexion requise');
  try {
    // Jeton valide : on retient l'utilisateur dans req.user pour la suite.
    req.user = tokenService.verify(token);
  } catch {
    // Jeton falsifié ou expiré
    throw unauthorized('Jeton invalide ou expiré');
  }
  next(); // tout va bien : on passe à l'étape suivante
};

// Autorise seulement un rôle précis (ex. 'librarian').
// S'utilise APRÈS authenticate, qui a rempli req.user.
const requireRole = (role) => (req, res, next) => {
  if (req.user.role !== role) throw forbidden('Droits insuffisants');
  next();
};
module.exports = { authenticate, requireRole };