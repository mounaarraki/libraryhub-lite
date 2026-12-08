// Une transaction : tout réussit, ou tout est annulé.
// pool              : le pool de connexions
// buildRepositories : une fonction qui fabrique les repositories à partir d'une connexion
function createUnitOfWork(pool, buildRepositories) {
  return {
    // "work" = le travail à faire, fourni par l'appelant (voir LoanService)
    async run(work) {
      // On emprunte UNE connexion du pool pour toute la transaction.
      const client = await pool.connect();
      try {
        await client.query('BEGIN'); // début de la transaction
        // On exécute le travail avec des repositories branchés sur CETTE connexion.
        const result = await work(buildRepositories(client));
        await client.query('COMMIT'); // tout s'est bien passé : on valide
        return result;
      } catch (err) {
        await client.query('ROLLBACK'); // un problème : on annule TOUT
        throw err; // on relance l'erreur pour que l'appelant la voie
      } finally {
        client.release(); // dans tous les cas, on rend la connexion au pool
      }
    },
  };
}
module.exports = { createUnitOfWork };