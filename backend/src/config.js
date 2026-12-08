// "env" = les variables d'environnement (venues de .env via Docker).
// Par défaut on lit process.env, mais on peut passer un autre objet pour tester.
function loadConfig(env = process.env) {
  // Pour chacun de ces noms, on vérifie que la variable existe.
  for (const name of ['DATABASE_URL', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD']) {
    // "!env[name]" : variable absente ou vide -> on arrête avec un message clair
    if (!env[name]) throw new Error(`Variable manquante : ${name}`);
  }
  // Un secret trop court se devine facilement : 32 caractères minimum.
  if (env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET : 32 caractères minimum');
  // On renvoie un objet bien rangé, avec des valeurs par défaut pour certains réglages.
  return {
    port: env.PORT || 3000, // "||" : sinon 3000
    databaseUrl: env.DATABASE_URL,
    jwtSecret: env.JWT_SECRET,
    corsOrigin: env.CORS_ORIGIN || 'http://localhost:5173', // adresse du frontend autorisée
    admin: { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD }, // compte bibliothécaire
  };
}
module.exports = { loadConfig };