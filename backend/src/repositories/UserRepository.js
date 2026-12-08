const { toUser } = require('../models/User');

class UserRepository {
  constructor(db) {
    this.db = db;
  }

  // Cherche un utilisateur par email (pour la connexion).
  async findByEmail(email) {
    const { rows } = await this.db.query('SELECT * FROM users WHERE email = $1', [email]);
    return toUser(rows[0]);
  }

  // Renvoie undefined si l'email est déjà pris.
  // ON CONFLICT (email) DO NOTHING : si l'email existe déjà, la base n'insère rien.
  // On évite ainsi de tester "existe ?" puis "crée", qui laisserait un trou
  // si deux inscriptions arrivaient en même temps.
  async createIfEmailFree({ email, passwordHash, role }) {
    const { rows } = await this.db.query(
      'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING *',
      [email, passwordHash, role]
    );
    return toUser(rows[0]);
  }
}
module.exports = { UserRepository };