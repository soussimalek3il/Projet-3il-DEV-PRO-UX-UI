/**
 * SubjectService : logique métier des matières (séance 11, travail autonome).
 *
 * Stockage en mémoire ; méthodes async pour préparer le passage à Prisma.
 */
import { Subject } from "../models/Subject.js";
import { subjects as initialSubjects } from "../data/subjects.js";
import { ConflictError, ValidationError } from "../utils/errors.js";
import { paginate } from "../utils/pagination.js";
import { parsePositiveInt, queryText, validate } from "../utils/validation.js";

/**
 * Règles de validation d'une matière (POST et PUT).
 */
export const SUBJECT_RULES = {
    code: { type: "string", required: true, maxLength: 20 },
    title: { type: "string", required: true, maxLength: 150 },
    hours: { type: "integer", required: true, min: 1, max: 500 },
    teacherId: { type: "integer", nullable: true, min: 1 }
};

export class SubjectService {

    #subjects = [];
    #nextId = 1;
    #teacherService;

    /**
     * @param teacherService sert à vérifier que teacherId désigne un enseignant existant
     */
    constructor(teacherService = null, initialData = initialSubjects) {

        this.#teacherService = teacherService;

        this.#subjects = initialData.map(
            subject => new Subject(
                subject.id,
                subject.code,
                subject.title,
                subject.hours,
                subject.teacherId ?? null
            )
        );

        this.#nextId =
            Math.max(0, ...initialData.map(subject => subject.id)) + 1;
    }

    /**
     * Liste des matières. Filtre optionnel : ?teacherId=1 (+ pagination ?page&size).
     */
    async findAll(filters = {}) {

        let result = this.#subjects;
        const teacherId = queryText(filters.teacherId);

        if (teacherId !== undefined) {
            const id = parsePositiveInt(teacherId, "teacherId");
            result = result.filter(subject => subject.teacherId === id);
        }

        return paginate(result, filters).map(copy);
    }

    async findById(id) {

        const subject = this.#find(id);

        return subject ? copy(subject) : null;
    }

    async count() {
        return this.#subjects.length;
    }

    async getStatistics() {
        return {
            total: this.#subjects.length,
            totalHours: this.#subjects.reduce((sum, subject) => sum + subject.hours, 0),
            unassigned: this.#subjects.filter(subject => subject.teacherId === null).length
        };
    }

    async create(data) {

        const value = validate(data, SUBJECT_RULES);
        this.#ensureCodeIsFree(value.code);
        await this.#ensureTeacherExists(value.teacherId);

        const subject = new Subject(
            this.#nextId++,
            value.code,
            value.title,
            value.hours,
            value.teacherId ?? null
        );

        this.#subjects.push(subject);

        return copy(subject);
    }

    /**
     * Modification partielle. Retourne null si la matière n'existe pas.
     */
    async update(id, data) {

        const subject = this.#find(id);

        if (!subject) {
            return null;
        }

        const value = validate(data, SUBJECT_RULES, { partial: true });

        if (value.code !== undefined) {
            this.#ensureCodeIsFree(value.code, subject.id);
        }

        await this.#ensureTeacherExists(value.teacherId);

        Object.assign(subject, value);

        return copy(subject);
    }

    /**
     * Suppression. Retourne la matière supprimée, ou null si elle n'existait pas.
     */
    async delete(id) {

        const index = this.#subjects.findIndex(subject => subject.id === Number(id));

        if (index === -1) {
            return null;
        }

        const [deleted] = this.#subjects.splice(index, 1);

        return copy(deleted);
    }

    #find(id) {
        return this.#subjects.find(subject => subject.id === Number(id));
    }

    // Contrainte d'unicité du code (équivalent de @unique dans schema.prisma).
    #ensureCodeIsFree(code, exceptId = null) {

        const taken = this.#subjects.some(
            subject =>
                subject.id !== exceptId &&
                subject.code.toLowerCase() === code.toLowerCase()
        );

        if (taken) {
            throw new ConflictError(`Le code matière "${code}" existe déjà`);
        }
    }

    // « Clé étrangère » : teacherId doit désigner un enseignant existant.
    async #ensureTeacherExists(teacherId) {

        if (teacherId === undefined || teacherId === null || !this.#teacherService) {
            return;
        }

        const teacher = await this.#teacherService.findById(teacherId);

        if (!teacher) {
            throw new ValidationError(
                `Données invalides`,
                [`L'enseignant ${teacherId} n'existe pas (teacherId invalide)`]
            );
        }
    }
}

function copy(subject) {
    return { ...subject };
}
