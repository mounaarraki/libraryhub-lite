const toUser = (row) => row && ({
  id: row.id,
  email: row.email,
  passwordHash: row.password_hash,
  role: row.role,
});
// Version à montrer au client : on ne garde que id, email et role.
// Le passwordHash n'est jamais renvoyé.
const toPublicUser = ({ id, email, role }) => ({ id, email, role });
module.exports = { toUser, toPublicUser };