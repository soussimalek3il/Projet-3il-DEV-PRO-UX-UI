/**
 * Démonstration asynchrone des séances 6 à 8 : c'est l'ancien app.js fourni,
 * conservé tel quel (Promise, then, catch, finally).
 *
 * Lancement : npm run demo:async
 */
import { AsyncTeacherManager }
from "../services/AsyncTeacherManager.js";

const manager =
    new AsyncTeacherManager();

// Le fichier fourni test.json s'appelle désormais src/data/teachers.json.
// new URL(..., import.meta.url) : chemin relatif à CE fichier, quel que soit
// le dossier depuis lequel on lance la commande.
manager.importDataFromFile(
    new URL("../data/teachers.json", import.meta.url)
);

console.log(
    "===== LOAD TEACHERS ====="
);

manager
    .loadTeachers()
    .then(teachers => {

        console.table(
            teachers
        );

    })
    .catch(error => {

        console.error(
            error
        );

    })
    .finally(() => {

        console.log(
            "Fin loadTeachers"
        );

    });
