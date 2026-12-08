const toLoan = (row) => row && ({
  id: row.id,
  bookId: row.book_id,
  bookTitle: row.book_title, // titre du livre, ajouté par la jointure
  userId: row.user_id,
  status: row.status,
  loanedAt: row.loaned_at,
  returnedAt: row.returned_at,
});
module.exports = { toLoan };