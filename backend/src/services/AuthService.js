const { readCredentials, validateNewUser } = require('../domain/userRules');
const { unauthorized, conflict } = require('../domain/errors');

class AuthService {
  // Trois outils reçus : accès aux utilisateurs, hachage, jetons.
  constructor(userRepository, passwordHasher, tokenService) {
    this.users = userRepository;
    this.hasher = passwordHasher;
    this.tokens = tokenService;
  }

  // role ne vient jamais de la requête : personne ne se déclare bibliothécaire.
  // Par défaut 'member'. Seul ensureLibrarian() passe 'librarian'.
  async register(data, role = 'member') {
    const { email, password } = validateNewUser(data); // 1. valider
    const passwordHash = await this.hasher.hash(password); // 2. hacher
    // 3. créer, sauf si l'email existe déjà (alors user vaut undefined)
    const user = await this.users.createIfEmailFree({ email, passwordHash, role });
    if (!user) throw conflict('Cet email est déjà utilisé');
    return user;
  }

  async login(data) {
    const { email, password } = readCredentials(data);
    const user = await this.users.findByEmail(email);
    // Valide seulement si l'utilisateur existe ET que le mot de passe correspond.
    const valid = user && (await this.hasher.compare(password, user.passwordHash));
    // Même message dans les deux cas : on ne révèle pas si c'est l'email ou le mot de passe.
    if (!valid) throw unauthorized('Email ou mot de passe incorrect');
    return { token: this.tokens.sign(user), user };
  }

  // Crée le compte bibliothécaire au premier démarrage seulement.
  async ensureLibrarian(data) {
    const { email } = readCredentials(data);
    // S'il n'existe pas encore, on le crée avec le rôle 'librarian'.
    if (!(await this.users.findByEmail(email))) await this.register(data, 'librarian');
  }
}
module.exports = { AuthService };