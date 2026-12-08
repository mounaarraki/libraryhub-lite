// ─────────────────────────────────────────────────────────────
// BUT : valider les informations d'un utilisateur.
// ─────────────────────────────────────────────────────────────
const { invalid } = require('./errors');

// Lit l'email et le mot de passe d'une demande (connexion ou inscription).
function readCredentials({ email, password }) {
  // Les deux doivent être du texte (pas un nombre, pas absent).
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw invalid('Email et mot de passe obligatoires');
  }
  // On normalise l'email : sans espaces, en minuscules.
  // Ainsi "Sara@Test.fr " et "sara@test.fr" sont le même compte.
  return { email: email.trim().toLowerCase(), password };
}

// Contrôles supplémentaires pour une INSCRIPTION.
function validateNewUser(data) {
  const { email, password } = readCredentials(data);
  // Contrôle minimal : un email contient "@" et reste raisonnable.
  if (!email.includes('@') || email.length > 254) throw invalid('Email invalide');
  // 72 = limite de bcrypt (étape 10) : au-delà, le reste serait ignoré.
  if (password.length < 8 || password.length > 72) {
    throw invalid('Mot de passe : entre 8 et 72 caractères');
  }
  return { email, password };
}

module.exports = { readCredentials, validateNewUser };