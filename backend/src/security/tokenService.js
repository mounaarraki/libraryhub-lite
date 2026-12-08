const jwt = require('jsonwebtoken');

// "secret" = la clé secrète qui signe les jetons. Qui la connaît peut les falsifier.
function createTokenService(secret) {
  return {
    // Crée un jeton valable 1 heure.
    // sub (subject) = l'identifiant de l'utilisateur (en texte, comme le veut la norme JWT)
    sign: (user) => jwt.sign({ sub: String(user.id), role: user.role }, secret, { expiresIn: '1h' }),
    // Vérifie la signature et la date d'expiration ; lance une erreur si le jeton est faux.
    // algorithms: ['HS256'] : on n'accepte que l'algorithme attendu.
    verify: (token) => {
      const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
      // On rend { id, role } : Number() remet l'id en nombre.
      return { id: Number(payload.sub), role: payload.role };
    },
  };
}
module.exports = { createTokenService };