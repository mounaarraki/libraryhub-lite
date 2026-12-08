const { loadConfig } = require('./config');
const { createPool } = require('./db/pool');
const { createApp } = require('./app');

// async : on utilise "await" à l'intérieur.
async function start() {
  const config = loadConfig(); // lit et vérifie les réglages (échoue si l'un manque)
  const pool = createPool(config.databaseUrl); // connexion à PostgreSQL
  // { ...config, pool } : tous les réglages, plus le pool
  const { app, authService } = createApp({ ...config, pool });
  // Crée le bibliothécaire s'il n'existe pas encore.
  await authService.ensureLibrarian(config.admin);
  const server = app.listen(config.port, () => console.log(`API sur le port ${config.port}`));
  // Arrêt propre demandé par Docker : on ferme le serveur, puis la base.
  process.on('SIGTERM', () => server.close(() => pool.end()));
}

// Si le démarrage échoue (variable manquante, base injoignable...),
// on affiche la raison et on quitte avec un code d'erreur.
start().catch((err) => {
  console.error('Démarrage impossible :', err.message);
  process.exit(1);
});