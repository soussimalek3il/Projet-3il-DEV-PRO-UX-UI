/**
 * Configuration centralisée de l'application (bonus séances 9 et 10).
 *
 * Toutes les valeurs « réglables » sont ici, et peuvent être surchargées
 * par des variables d'environnement définies dans un fichier .env
 * (voir le modèle .env.example à la racine du projet).
 */
import { readFileSync } from "node:fs";

// Charge le fichier .env s'il existe (fonction native de Node.js >= 20.12).
// Sans fichier .env, on garde simplement les valeurs par défaut ci-dessous.
try {
    process.loadEnvFile();
} catch {
    // Pas de fichier .env : ce n'est pas une erreur.
}

// La version est lue dans package.json : une seule source de vérité.
const pkg = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url), "utf8")
);

export const config = Object.freeze({
    appName: "TMP API",
    version: pkg.version,
    description: "API du projet fil rouge TMP : enseignants, matières et messages",
    env: process.env.NODE_ENV ?? "development",
    port: Number.parseInt(process.env.PORT ?? "", 10) || 3000,
    logLevel: process.env.LOG_LEVEL ?? "info"
});
