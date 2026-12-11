/**
 * Routes des enseignants : CRUD complet (séances 10 et 11).
 *
 *     GET    /teachers        -> 200 (filtres ?nom, ?bureau, ?page, ?size)
 *     GET    /teachers/:id    -> 200 | 400 id invalide | 404
 *     POST   /teachers        -> 201 | 400 données invalides | 409 email déjà utilisé
 *     PUT    /teachers/:id    -> 200 | 400 | 404 | 409
 *     DELETE /teachers/:id    -> 204 | 400 | 404
 *
 * Les routes restent courtes : la logique métier est dans TeacherService.
 * Une erreur levée avec throw est envoyée au middleware errorHandler,
 * qui choisit le code HTTP et renvoie du JSON.
 */
import express from "express";
import { NotFoundError } from "../utils/errors.js";
import { parseId } from "../utils/validation.js";

export function createTeacherRouter(teacherService) {

    const router = express.Router();

    // Liste
    router.get("/", async (req, res) => {

        const teachers = await teacherService.findAll(req.query);

        res.json(teachers);
    });

    // Détail
    router.get("/:id", async (req, res) => {

        const id = parseId(req.params.id);
        const teacher = await teacherService.findById(id);

        if (!teacher) {
            throw new NotFoundError(`Enseignant ${id} introuvable`);
        }

        res.json(teacher);
    });

    // Création
    router.post("/", async (req, res) => {

        const teacher = await teacherService.create(req.body);

        res
            .status(201)
            .location(`/teachers/${teacher.id}`)
            .json({
                message: "Teacher created",
                data: teacher
            });
    });

    // Modification
    router.put("/:id", async (req, res) => {

        const id = parseId(req.params.id);
        const teacher = await teacherService.update(id, req.body);

        if (!teacher) {
            throw new NotFoundError(`Enseignant ${id} introuvable`);
        }

        res.json({
            message: "Teacher updated",
            data: teacher
        });
    });

    // Suppression
    router.delete("/:id", async (req, res) => {

        const id = parseId(req.params.id);
        const teacher = await teacherService.delete(id);

        if (!teacher) {
            throw new NotFoundError(`Enseignant ${id} introuvable`);
        }

        // 204 No Content : suppression réussie, la réponse n'a pas de corps.
        res.status(204).end();
    });

    return router;
}
