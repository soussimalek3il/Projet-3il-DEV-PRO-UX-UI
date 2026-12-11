/**
 * Catalogue des routes, renvoyé par GET /api (séance 10, fonctionnalité 5).
 *
 * À compléter quand on ajoute une route : un test automatisé vérifie
 * que chaque route listée ici existe vraiment.
 * Dans "body", un astérisque (*) signale un champ obligatoire.
 */
import { TEACHER_RULES } from "../services/TeacherService.js";
import { SUBJECT_RULES } from "../services/SubjectService.js";
import { MESSAGE_RULES } from "../services/MessageService.js";
import { describeFields } from "../utils/validation.js";

const PAGINATION = ["page", "size"];

function crudRoutes(resource, label, rules, query = []) {
    return [
        {
            method: "GET",
            path: `/${resource}`,
            description: `Liste des ${label}`,
            query: [...query, ...PAGINATION]
        },
        {
            method: "GET",
            path: `/${resource}/:id`,
            description: `Détail (404 si introuvable)`
        },
        {
            method: "POST",
            path: `/${resource}`,
            description: "Création (201)",
            body: describeFields(rules)
        },
        {
            method: "PUT",
            path: `/${resource}/:id`,
            description: "Modification des champs envoyés (200)",
            body: describeFields(rules, { partial: true })
        },
        {
            method: "DELETE",
            path: `/${resource}/:id`,
            description: "Suppression (204, sans corps)"
        }
    ];
}

export const ROUTES = [
    { method: "GET", path: "/", description: "Message de bienvenue" },
    { method: "GET", path: "/status", description: "État du serveur" },
    { method: "GET", path: "/about", description: "Informations sur l'API" },
    { method: "GET", path: "/api", description: "Liste de toutes les routes disponibles" },
    { method: "GET", path: "/stats", description: "Statistiques : enseignants, matières, messages" },
    ...crudRoutes("teachers", "enseignants", TEACHER_RULES, ["nom", "bureau"]),
    ...crudRoutes("subjects", "matières", SUBJECT_RULES, ["teacherId"]),
    ...crudRoutes("messages", "messages", MESSAGE_RULES)
];
