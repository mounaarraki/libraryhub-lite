// ─────────────────────────────────────────────────────────────
// BUT : valider les données d'un livre et les identifiants.
// ─────────────────────────────────────────────────────────────
const { invalid } = require('./errors');

// Fonction utilitaire (non exportée : privée à ce fichier).
// Vrai si v est un texte non vide, de 200 caractères maximum.
//   typeof v === 'string' : v est bien du texte
//   v.trim()              : enlève les espaces au début et à la fin
const isText = (v) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= 200;

// Vérifie qu'un identifiant est un entier valide.
// 2147483647 = le plus grand entier accepté par PostgreSQL (type INTEGER).
function requireId(value) {
  if (!Number.isInteger(value) || value < 1 || value > 2147483647) {
    throw invalid('Identifiant invalide');
  }
  return value; // on le renvoie pour pouvoir l'utiliser directement
}

// Vérifie les informations d'un NOUVEAU livre et renvoie une version nettoyée.
function validateNewBook({ title, author, totalCopies }) {
  if (!isText(title) || !isText(author)) {
    throw invalid("Le titre et l'auteur sont obligatoires (200 caractères maximum)");
  }
  if (!Number.isInteger(totalCopies) || totalCopies < 1 || totalCopies > 1000) {
    throw invalid('totalCopies doit être un entier entre 1 et 1000');
  }
  // On renvoie des données NETTOYÉES (espaces retirés) et seulement
  // les trois champs attendus : tout champ en trop est ignoré.
  return { title: title.trim(), author: author.trim(), totalCopies };
}

module.exports = { requireId, validateNewBook };