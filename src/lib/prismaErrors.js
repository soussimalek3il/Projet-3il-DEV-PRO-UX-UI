/**
 * Traduit les erreurs Prisma les plus fréquentes en conseils compréhensibles.
 * Utilisé par prisma/seed.js et scripts/db-check.js.
 */
const HINTS = {
    P1000: "Identifiants MySQL refusés : vérifiez l'utilisateur et le mot de passe dans DATABASE_URL (.env).",
    P1001: "Serveur MySQL injoignable : vérifiez qu'il est démarré (XAMPP/WAMP/Docker) et l'hôte/port de DATABASE_URL.",
    P1003: "La base n'existe pas encore : lancez  npx prisma migrate dev --name init",
    P2021: "Les tables n'existent pas encore : lancez  npx prisma migrate dev --name init",
    P2002: "Une valeur unique existe déjà (email ou code en double)."
};

export function explainPrismaError(error) {

    // Les erreurs de connexion utilisent errorCode, les erreurs de requête code.
    const code = error?.code ?? error?.errorCode;
    const message = String(error?.message ?? error);

    if (HINTS[code]) {
        return HINTS[code];
    }

    if (message.includes("DATABASE_URL")) {
        return "DATABASE_URL est absente ou invalide : copiez .env.example en .env puis adaptez l'utilisateur et le mot de passe MySQL.";
    }

    if (message.includes("did not initialize yet")) {
        return "Le client Prisma n'est pas généré : lancez  npx prisma generate";
    }

    return "Vérifiez le fichier .env et que MySQL est démarré, puis relancez  npx prisma migrate dev";
}
