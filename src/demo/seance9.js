/**
 * Démonstration console de la séance 9 (Node.js + modules ES, sans serveur).
 *
 * Lancement : npm run demo:seance9
 *
 * Couvre le travail autonome :
 *     1. ajouter plusieurs enseignants
 *     2. findAll()
 *     3. findById()
 *     4. count()
 *     5. afficher des statistiques
 * et le bonus : Logger, displayBanner(), config.js.
 */
import { TeacherService } from "../services/TeacherService.js";
import { displayBanner } from "../modules/banner.js";
import { Logger } from "../utils/Logger.js";

displayBanner("Séance 9 : démonstration console");

const logger = new Logger("Seance9");
logger.info("TMP Backend démarré");

const teacherService = new TeacherService();

// 1. Ajouter plusieurs enseignants
logger.info("Fonctionnalité 1 : ajout de deux enseignants");

await teacherService.create({
    nom: "Martin",
    prenom: "Paul",
    email: "paul.martin@3il.fr",
    bureau: "A110"
});

await teacherService.create({
    nom: "Bernard",
    prenom: "Julie",
    email: "julie.bernard@3il.fr",
    bureau: "B105",
    telephone: "0655443322"
});

// 2. findAll()
console.log("\n===== findAll() =====");
console.table(await teacherService.findAll());

// 3. findById()
console.log("\n===== findById(2) =====");
console.log(await teacherService.findById(2));

console.log("\n===== findById(99) =====");
console.log(await teacherService.findById(99) ?? "Aucun enseignant avec l'id 99");

// 4. count()
console.log("\n===== count() =====");
console.log(`Nombre d'enseignants : ${await teacherService.count()}`);

// 5. Statistiques
const stats = await teacherService.getStatistics();

console.log("\n===== STATISTIQUES =====");
console.log(`Total                : ${stats.total}`);
console.log(`Bureaux              : ${stats.offices.join(", ")}`);
console.log(`Sans téléphone       : ${stats.withoutPhone}`);
console.log("Enseignants par bureau :");
console.table(stats.byOffice);
console.log("Noms :", stats.names);

logger.info("Fin de la démonstration");
