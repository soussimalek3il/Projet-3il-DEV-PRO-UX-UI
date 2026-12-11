/**
 * Remplit la base MySQL avec les données de démonstration (bonus séance 12).
 *
 * Lancement : npm run db:seed   (après  npx prisma migrate dev --name init)
 *
 * Le script peut être relancé sans créer de doublons :
 * upsert = "met à jour si la ligne existe déjà, sinon la crée".
 */
import { teachers } from "../src/data/teachers.js";
import { subjects } from "../src/data/subjects.js";
import { messages } from "../src/data/messages.js";
import { explainPrismaError } from "../src/lib/prismaErrors.js";

let prisma;

try {

    ({ prisma } = await import("../src/lib/prisma.js"));

    // 1. Enseignants (l'email est unique : il sert de clé pour upsert)
    const idMap = new Map(); // id en mémoire -> id réel en base

    for (const { id, ...teacher } of teachers) {

        const saved = await prisma.teacher.upsert({
            where: { email: teacher.email },
            update: teacher,
            create: teacher
        });

        idMap.set(id, saved.id);
    }

    console.log(`✔ ${idMap.size} enseignant(s)`);

    // 2. Matières (le code est unique), reliées à leur enseignant par teacherId
    for (const { id, teacherId, ...subject } of subjects) {

        const data = {
            ...subject,
            teacherId: teacherId === null ? null : idMap.get(teacherId) ?? null
        };

        await prisma.subject.upsert({
            where: { code: subject.code },
            update: data,
            create: data
        });
    }

    console.log(`✔ ${subjects.length} matière(s)`);

    // 3. Messages (pas de champ unique : on ne les insère que si la table est vide)
    if (await prisma.message.count() === 0) {

        await prisma.message.createMany({
            data: messages.map(({ id, createdAt, ...message }) => ({
                ...message,
                createdAt: new Date(createdAt)
            }))
        });

        console.log(`✔ ${messages.length} message(s)`);

    } else {
        console.log("• Messages déjà présents : aucun ajout");
    }

    console.log("Base TMP remplie. Vérification : npm run db:check");

} catch (error) {

    console.error("✖ Échec du remplissage :", error.message);
    console.error("→", explainPrismaError(error));
    process.exitCode = 1;

} finally {
    await prisma?.$disconnect();
}
