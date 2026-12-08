# Point de départ : une petite image Linux (alpine) qui contient déjà Node 22
FROM node:22-alpine
# Dossier de travail dans l'image : toutes les commandes suivantes s'y exécutent
WORKDIR /app
# Indique le mode "production" (certaines bibliothèques s'optimisent)
ENV NODE_ENV=production
# On copie D'ABORD seulement la liste des dépendances...
COPY package.json package-lock.json ./
# ...et on les installe. "npm ci" suit exactement package-lock.json ;
# --omit=dev ignore les outils de développement.
# Docker garde cette étape en cache : tant que les dépendances ne changent pas, c'est instantané.
RUN npm ci --omit=dev
# ENSUITE on copie notre code (qui change souvent)
COPY src ./src
# Le programme tourne avec un utilisateur normal, pas en administrateur
USER node
# Documente le port utilisé par l'application
EXPOSE 3000
# Commande lancée au démarrage du conteneur
CMD ["node", "src/server.js"]