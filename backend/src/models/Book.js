// Reçoit une ligne de la base (row) et renvoie un objet "livre".
// "row && (...)" : si row n'existe pas (livre introuvable), on renvoie
// tel quel undefined au lieu de planter.
const toBook = (row) => row && ({
  id: row.id,
  title: row.title,
  author: row.author,
  totalCopies: row.total_copies, // snake_case (SQL) -> camelCase (JavaScript)
  availableCopies: row.available_copies,
});
module.exports = { toBook };