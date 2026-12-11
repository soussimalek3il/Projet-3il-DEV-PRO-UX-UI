/**
 * Vérifie que Prisma fonctionne (séance 12, étape 9 : « Vérifier que tout fonctionne »).
 *
 * Lancement : npm run db:check
 *
 * Se connecte à MySQL, compte les lignes de chaque table et affiche les
 * enseignants avec leurs matières : c'est le premier « vrai » appel
 * await prisma.teacher.findMany() du projet.
 */
import { explainPrismaError } from "../src/lib/prismaErrors.js";

let prisma;

try {

    ({ prisma } = await import("../src/lib/prisma.js"));

    console.log("Connexion à la base MySQL…");
    await prisma.$connect();

    const [teacherCount, subjectCount, messageCount] = await Promise.all([
        prisma.teacher.count(),
        prisma.subject.count(),
        prisma.message.count()
    ]);

    console.log(
        `✔ Connexion OK : ${teacherCount} enseignant(s), ${subjectCount} matière(s), ${messageCount} message(s)`
    );

    const teachers = await prisma.teacher.findMany({
        include: { subjects: true }, // jointure avec la table Subject
        orderBy: { id: "asc" }
    });

    if (teachers.length === 0) {
        console.log("La table Teacher est vide : lancez  npm run db:seed  pour importer les données de démonstration.");
    } else {
        console.table(
            teachers.map(teacher => ({
                id: teacher.id,
                nom: teacher.nom,
                prenom: teacher.prenom,
                bureau: teacher.bureau,
                matieres: teacher.subjects.map(subject => subject.code).join(", ") || "-"
            }))
        );
    }

} catch (error) {

    console.error("✖ Prisma ne fonctionne pas encore :", error.message);
    console.error("→", explainPrismaError(error));
    process.exitCode = 1;

} finally {
    await prisma?.$disconnect();
}
