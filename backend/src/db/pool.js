// "Pool" vient de la bibliothèque pg.
const { Pool } = require('pg');
// Un pool = un groupe de connexions déjà ouvertes, réutilisées.
// C'est plus rapide que d'ouvrir une nouvelle connexion à chaque requête.
const createPool = (databaseUrl) => new Pool({ connectionString: databaseUrl });
module.exports = { createPool };