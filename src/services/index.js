/**
 * Création des services de l'application.
 *
 * Une fonction (plutôt que des variables globales) permet de repartir
 * de données « neuves » : utile pour les tests automatisés.
 */
import { TeacherService } from "./TeacherService.js";
import { SubjectService } from "./SubjectService.js";
import { MessageService } from "./MessageService.js";

export function createServices() {

    const teacherService = new TeacherService();
    const subjectService = new SubjectService(teacherService);
    const messageService = new MessageService();

    return {
        teacherService,
        subjectService,
        messageService
    };
}
