/**
 * Client Prisma unique pour tout le projet (séance 12).
 *
 * Utilisé pour l'instant par prisma/seed.js et scripts/db-check.js.
 * L'API Express travaille encore en mémoire : elle passera sur Prisma
 * lors des séances suivantes, en modifiant uniquement les services.
 *
 * Prérequis : npx prisma generate (lancé aussi par prisma migrate dev).
 */
import "../config.js"; // charge le fichier .env (DATABASE_URL)
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
