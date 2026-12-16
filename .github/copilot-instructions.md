# Instructions du projet TMP Backend

## Stack technique

- Node.js 22
- Express 5
- JavaScript avec ES Modules
- Prisma 6
- MySQL

## Architecture

Respecter l'architecture existante du projet.
Routes -> Services -> Repositories -> Prisma -> MySQL.

## Règles importantes

- Analyser les fichiers existants avant toute modification.
- Ne jamais recréer le projet.
- Ne pas supprimer les fonctionnalités existantes.
- Réutiliser le client Prisma existant dans src/lib/prisma.js.
- Ne jamais créer une nouvelle instance PrismaClient.
- Utiliser ES Modules (import/export), jamais require.
- Les repositories gèrent les accès à Prisma.
- Les services contiennent la logique métier.
- Les routes ne doivent pas appeler Prisma directement.
- Gérer les erreurs Prisma P2002 et P2025.
- Retourner une erreur 404 lorsqu'une ressource n'existe pas.
- Conserver les conventions de nommage existantes.
- Ne jamais exécuter une migration destructive sans validation.

## Vérification

- Vérifier les imports après modification.
- Exécuter les tests existants.
- Signaler les fichiers modifiés.
- Expliquer les changements simplement.
