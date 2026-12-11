import { TeacherManager } from "./TeacherManager.js";

export class AsyncTeacherManager extends TeacherManager {

    constructor() {
        super();
    }

    /**
     * Charge tous les enseignants
     */
    loadTeachers() {

        return new Promise((resolve, reject) => {

            console.log(
                "Chargement des enseignants..."
            );

            setTimeout(() => {

                if (this.teachers.length > 0) {

                    resolve(
                        this.findAll()
                    );

                } else {

                    reject(
                        "Aucun enseignant disponible."
                    );

                }

            }, 2000);
        });
    }

    /**
     * Recherche un enseignant par id
     */
    loadTeacherById(id) {

        return new Promise((resolve, reject) => {

            console.log(
                `Recherche de l'enseignant ${id}...`
            );

            setTimeout(() => {

                const teacher =
                    this.findById(id);

                if (teacher) {

                    resolve(
                        teacher
                    );

                } else {

                    reject(
                        `Enseignant ${id} introuvable.`
                    );

                }

            }, 2000);
        });
    }

    /**
     * Sauvegarde asynchrone
     */
    saveTeacher(teacher) {

        return new Promise((resolve, reject) => {

            console.log(
                "Sauvegarde en cours..."
            );

            setTimeout(() => {

                const result =
                    this.create(teacher);

                if (result !== false) {

                    resolve(
                        "Enseignant sauvegardé."
                    );

                } else {

                    reject(
                        "Erreur de sauvegarde."
                    );

                }

            }, 2000);
        });
    }

    /**
     * Modification asynchrone
     */
    updateTeacher(id, data) {

        return new Promise((resolve, reject) => {

            console.log(
                "Modification en cours..."
            );

            setTimeout(() => {

                const updated =
                    this.update(
                        id,
                        data
                    );

                if (updated) {

                    resolve(
                        "Enseignant modifié."
                    );

                } else {

                    reject(
                        "Modification impossible."
                    );

                }

            }, 2000);

        });
    }

    /**
     * Suppression asynchrone
     */
    deleteTeacher(id) {

        return new Promise((resolve, reject) => {

            console.log(
                "Suppression en cours..."
            );

            setTimeout(() => {

                const deleted =
                    this.delete(id);

                if (deleted) {

                    resolve(
                        "Enseignant supprimé."
                    );

                } else {

                    reject(
                        "Suppression impossible."
                    );

                }

            }, 2000);

        });
    }

    /**
     * Statistiques asynchrones
     */
    loadStatistics() {

        return new Promise((resolve) => {

            console.log(
                "Chargement des statistiques..."
            );

            setTimeout(() => {

                resolve({
                    totalTeachers:
                        this.count(),

                    teacherNames:
                        this.getTeacherNames()
                });

            }, 3000);

        });
    }

    /**
     * Simulation chargement matières
     */
    loadSubjects() {

        return new Promise((resolve) => {

            console.log(
                "Chargement des matières..."
            );

            setTimeout(() => {

                resolve([
                    {
                        id: 1,
                        code: "JS101",
                        title: "JavaScript Moderne",
                        hours: 24
                    },
                    {
                        id: 2,
                        code: "REACT201",
                        title: "React",
                        hours: 30
                    },
                    {
                        id: 3,
                        code: "NODE301",
                        title: "Node.js",
                        hours: 20
                    }
                ]);

            }, 1500);

        });
    }

    /**
     * Simulation chargement messages
     */
    loadMessages() {

        return new Promise((resolve) => {

            console.log(
                "Chargement des messages..."
            );

            setTimeout(() => {

                resolve([
                    {
                        id: 1,
                        title: "Bienvenue",
                        content:
                            "Bienvenue sur TMP"
                    },
                    {
                        id: 2,
                        title: "Examen",
                        content:
                            "Examen intermédiaire prévu"
                    },
                    {
                        id: 3,
                        title: "Projet",
                        content:
                            "Livraison prévue vendredi"
                    }
                ]);

            }, 2500);

        });
    }

    /**
     * Simule un échec
     */
    loadTeacherOrFail(id) {

        return new Promise((resolve, reject) => {

            console.log(
                `Recherche critique ${id}`
            );

            setTimeout(() => {

                const teacher =
                    this.findById(id);

                if (teacher) {

                    resolve(
                        teacher
                    );

                } else {

                    reject(
                        new Error(
                            "Teacher introuvable"
                        )
                    );

                }

            }, 2000);

        });
    }

    /**
     * Statistiques complètes
     */
    loadGlobalStatistics() {

        return new Promise((resolve) => {

            console.log(
                "Calcul statistiques globales..."
            );

            setTimeout(() => {

                const offices =
                    [
                        ...new Set(
                            this.findAll()
                                .map(
                                    teacher =>
                                        teacher.bureau
                                )
                        )
                    ];

                resolve({

                    totalTeachers:
                        this.count(),

                    offices,

                    teacherNames:
                        this.getTeacherNames()

                });

            }, 3000);

        });
    }

    /**
     * Démonstration Promise générique
     */
    simulateServerCall(
        message,
        delay
    ) {

        return new Promise(
            (resolve) => {

                console.log(
                    `Début : ${message}`
                );

                setTimeout(() => {

                    resolve(
                        `Terminé : ${message}`
                    );

                }, delay);

            }
        );
    }
}