/**
 * TeacherService : logique métier des enseignants (séances 9 à 11).
 *
 * - Stockage en mémoire : on réutilise le TeacherManager fourni (séances 6 à 8).
 * - Toutes les méthodes sont async (elles renvoient une Promise), comme le seront
 *   les appels Prisma : await prisma.teacher.findMany(). Le jour où ce service
 *   utilisera la base de données, les routes n'auront pas à changer.
 */
import { Teacher } from "../models/Teacher.js";
import { TeacherManager } from "./TeacherManager.js";
import { teachers as initialTeachers } from "../data/teachers.js";
import { ConflictError } from "../utils/errors.js";
import { paginate } from "../utils/pagination.js";
import {
    EMAIL_PATTERN,
    PHONE_PATTERN,
    queryText,
    validate
} from "../utils/validation.js";

/**
 * Règles de validation d'un enseignant (POST et PUT).
 * nom et prenom sont obligatoires, comme dans l'exemple Postman du cours.
 */
export const TEACHER_RULES = {
    nom: { type: "string", required: true, maxLength: 100 },
    prenom: { type: "string", required: true, maxLength: 100 },
    email: {
        type: "string",
        nullable: true,
        maxLength: 150,
        pattern: EMAIL_PATTERN,
        patternMessage: 'Le champ "email" doit être une adresse e-mail valide'
    },
    bureau: { type: "string", nullable: true, maxLength: 20 },
    telephone: {
        type: "string",
        nullable: true,
        pattern: PHONE_PATTERN,
        patternMessage: 'Le champ "telephone" doit contenir 6 à 20 chiffres'
    }
};

export class TeacherService {

    // Champs privés (#) : invisibles depuis l'extérieur de la classe.
    #manager = new TeacherManager();
    #nextId = 1;

    constructor(initialData = initialTeachers) {

        for (const data of initialData) {
            this.#manager.create(
                new Teacher(
                    data.id,
                    data.nom,
                    data.prenom,
                    data.email ?? null,
                    data.bureau ?? null,
                    data.telephone ?? null
                )
            );
        }

        // Prochain identifiant libre (comme un AUTO_INCREMENT en base).
        this.#nextId =
            Math.max(0, ...initialData.map(teacher => teacher.id)) + 1;
    }

    /**
     * findAll() : liste des enseignants.
     * Filtres optionnels (paramètres de requête) :
     *     ?nom=dur          -> nom contenant "dur" (majuscules ignorées)
     *     ?bureau=B105      -> bureau exact
     *     ?page=1&size=10   -> pagination
     */
    async findAll(filters = {}) {

        const nom = queryText(filters.nom);
        const bureau = queryText(filters.bureau);

        let result = nom
            ? this.#manager.findByName(nom)
            : this.#manager.findAll();

        if (bureau) {
            result = result.filter(
                teacher => teacher.bureau?.toUpperCase() === bureau.toUpperCase()
            );
        }

        return paginate(result, filters).map(copy);
    }

    /**
     * findById() : un enseignant, ou null s'il n'existe pas.
     */
    async findById(id) {

        const teacher = this.#manager.findById(Number(id));

        return teacher ? copy(teacher) : null;
    }

    /**
     * count() : nombre total d'enseignants.
     */
    async count() {
        return this.#manager.count();
    }

    /**
     * Statistiques (séance 9, fonctionnalité 5).
     */
    async getStatistics() {

        const teachers = this.#manager.findAll();
        const byOffice = {};

        for (const { bureau } of teachers) {
            const office = bureau ?? "Sans bureau";
            byOffice[office] = (byOffice[office] ?? 0) + 1;
        }

        return {
            total: this.#manager.count(),
            offices: Object.keys(byOffice),
            byOffice,
            withoutPhone: teachers.filter(teacher => !teacher.telephone).length,
            names: this.#manager.getTeacherNames()
        };
    }

    /**
     * Création (POST /teachers). nom et prenom sont obligatoires.
     */
    async create(data) {

        const value = validate(data, TEACHER_RULES);
        this.#ensureEmailIsFree(value.email);

        const teacher = new Teacher(
            this.#nextId++,
            value.nom,
            value.prenom,
            value.email ?? null,
            value.bureau ?? null,
            value.telephone ?? null
        );

        this.#manager.create(teacher);

        return this.findById(teacher.id);
    }

    /**
     * Modification (PUT /teachers/:id) : seuls les champs envoyés sont modifiés.
     * Retourne null si l'enseignant n'existe pas.
     */
    async update(id, data) {

        id = Number(id);

        if (!this.#manager.findById(id)) {
            return null;
        }

        const value = validate(data, TEACHER_RULES, { partial: true });
        this.#ensureEmailIsFree(value.email, id);

        this.#manager.update(id, value);

        return this.findById(id);
    }

    /**
     * Suppression (DELETE /teachers/:id).
     * Retourne l'enseignant supprimé, ou null s'il n'existait pas.
     */
    async delete(id) {

        const teacher = await this.findById(id);

        if (!teacher) {
            return null;
        }

        this.#manager.delete(teacher.id);

        return teacher;
    }

    // Contrainte d'unicité de l'email (équivalent de @unique dans schema.prisma).
    #ensureEmailIsFree(email, exceptId = null) {

        if (!email) {
            return;
        }

        const taken = this.#manager.findAll().some(
            teacher =>
                teacher.id !== exceptId &&
                teacher.email?.toLowerCase() === email.toLowerCase()
        );

        if (taken) {
            throw new ConflictError(`L'adresse e-mail ${email} est déjà utilisée`);
        }
    }
}

// Renvoie une copie : l'appelant ne peut pas modifier les données internes par erreur.
function copy(teacher) {
    return { ...teacher };
}
