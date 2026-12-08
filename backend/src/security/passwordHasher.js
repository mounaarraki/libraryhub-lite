// bcryptjs : bibliothèque de hachage de mots de passe.
const bcrypt = require('bcryptjs');
const passwordHasher = {
  // hash : "sara123" -> "$2a$10$..." (illisible, impossible à inverser)
  // Le 10 est le coût : plus il est grand, plus c'est lent et sûr.
  hash: (password) => bcrypt.hash(password, 10),
  // compare : le mot de passe tapé correspond-il à l'empreinte ? (true / false)
  compare: (password, hash) => bcrypt.compare(password, hash),
};
module.exports = { passwordHasher };