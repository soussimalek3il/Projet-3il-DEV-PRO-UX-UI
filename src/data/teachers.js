/**
 * Données temporaires des enseignants (séance 9).
 *
 * Elles sont lues dans teachers.json (l'ancien test.json fourni) avec le module fs :
 * contrairement au navigateur, Node.js a accès au système de fichiers.
 *
 * Attention : c'est un stockage en mémoire. Toute modification faite via l'API
 * est perdue au redémarrage du serveur. C'est cette limite que Prisma + MySQL
 * corrigent à partir de la séance 12.
 */
import { readFileSync } from "node:fs";

const fileUrl = new URL("./teachers.json", import.meta.url);

export const teachers = JSON.parse(
    readFileSync(fileUrl, "utf8")
);
