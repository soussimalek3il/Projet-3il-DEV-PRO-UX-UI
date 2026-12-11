/**
 * Données temporaires des matières.
 *
 * Reprises de AsyncTeacherManager.loadSubjects() (code fourni), avec en plus
 * teacherId : la « clé étrangère » qui relie une matière à son enseignant (séance 12).
 * Un enseignant peut avoir plusieurs matières ; une matière peut ne pas en avoir (null).
 */
export const subjects = [
    { id: 1, code: "JS101", title: "JavaScript Moderne", hours: 24, teacherId: 1 },
    { id: 2, code: "REACT201", title: "React", hours: 30, teacherId: 2 },
    { id: 3, code: "NODE301", title: "Node.js", hours: 20, teacherId: 1 },
    { id: 4, code: "BDD201", title: "Bases de données & Prisma", hours: 18, teacherId: null }
];
