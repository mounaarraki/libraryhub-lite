-- TABLE DES UTILISATEURS
CREATE TABLE users (
  -- SERIAL : numéro automatique (1, 2, 3...) ; PRIMARY KEY : identifiant unique
  id            SERIAL PRIMARY KEY,
  -- NOT NULL : obligatoire ; UNIQUE : deux comptes ne partagent pas le même email
  email         VARCHAR(254) NOT NULL UNIQUE,
  -- On ne stocke JAMAIS le mot de passe, seulement son empreinte (étape 10)
  password_hash VARCHAR(100) NOT NULL,
  -- DEFAULT : valeur si on n'en donne pas ; CHECK : seules ces deux valeurs sont permises
  role          VARCHAR(20)  NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'librarian'))
);

-- TABLE DES LIVRES
CREATE TABLE books (
  id               SERIAL PRIMARY KEY,
  title            VARCHAR(200) NOT NULL,
  author           VARCHAR(200) NOT NULL,
  -- Exemplaires possédés : au moins 1
  total_copies     INTEGER NOT NULL CHECK (total_copies > 0),
  -- Exemplaires disponibles : jamais négatif, jamais plus que le total
  available_copies INTEGER NOT NULL CHECK (available_copies BETWEEN 0 AND total_copies)
);

-- TABLE DES EMPRUNTS
CREATE TABLE loans (
  id          SERIAL PRIMARY KEY,
  -- REFERENCES : clé étrangère, le livre / l'utilisateur doit exister
  book_id     INTEGER NOT NULL REFERENCES books(id),
  user_id     INTEGER NOT NULL REFERENCES users(id),
  status      VARCHAR(20) NOT NULL DEFAULT 'en_cours' CHECK (status IN ('en_cours', 'rendu')),
  -- NOW() : date et heure actuelles, remplies automatiquement
  loaned_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Pas de NOT NULL : vide tant que le livre n'est pas rendu
  returned_at TIMESTAMPTZ
);

-- La base protège aussi R2 : un seul emprunt en cours par adhérent et par livre.
-- Index UNIQUE partiel : il ne s'applique qu'aux lignes dont status = 'en_cours'.
-- C'est une ceinture de sécurité si deux demandes arrivent en même temps.
CREATE UNIQUE INDEX one_active_loan ON loans (user_id, book_id) WHERE status = 'en_cours';