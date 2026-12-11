/**
 * Données temporaires des messages.
 *
 * Reprises de AsyncTeacherManager.loadMessages() (code fourni), avec en plus
 * la date de création createdAt (champ prévu dans le modèle Prisma, séance 12).
 */
export const messages = [
    { id: 1, title: "Bienvenue", content: "Bienvenue sur TMP", createdAt: "2026-11-30T08:00:00.000Z" },
    { id: 2, title: "Examen", content: "Examen intermédiaire prévu", createdAt: "2026-12-03T09:30:00.000Z" },
    { id: 3, title: "Projet", content: "Livraison prévue vendredi", createdAt: "2026-12-07T16:00:00.000Z" }
];
