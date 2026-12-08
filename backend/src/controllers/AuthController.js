const { toPublicUser } = require('../models/User');

class AuthController {
  constructor(authService) {
    this.service = authService;
  }

  // POST /api/auth/register
  // "register = async (req, res) => ..." : fonction fléchée dans la classe,
  // pour que "this" reste valable quand Express l'appellera.
  register = async (req, res) => {
    // req.body = le JSON envoyé. "?? {}" : s'il est absent, on prend un objet vide.
    // Notez qu'on NE transmet PAS de rôle : toujours 'member'.
    const user = await this.service.register(req.body ?? {});
    // 201 = "créé". toPublicUser cache l'empreinte du mot de passe.
    res.status(201).json(toPublicUser(user));
  };

  // POST /api/auth/login
  login = async (req, res) => {
    const { token, user } = await this.service.login(req.body ?? {});
    res.json({ token, user: toPublicUser(user) }); // code 200 par défaut
  };
}
module.exports = { AuthController };