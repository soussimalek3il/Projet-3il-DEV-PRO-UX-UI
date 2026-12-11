/**
 * Routes des matières : CRUD complet (séance 11, travail autonome + bonus).
 *
 *     GET    /subjects        -> 200 (filtre ?teacherId, pagination ?page&size)
 *     GET    /subjects/:id    -> 200 | 400 | 404
 *     POST   /subjects        -> 201 | 400 | 409 code déjà utilisé
 *     PUT    /subjects/:id    -> 200 | 400 | 404 | 409
 *     DELETE /subjects/:id    -> 204 | 400 | 404
 */
import express from "express";
import { NotFoundError } from "../utils/errors.js";
import { parseId } from "../utils/validation.js";

export function createSubjectRouter(subjectService) {

    const router = express.Router();

    router.get("/", async (req, res) => {

        const subjects = await subjectService.findAll(req.query);

        res.json(subjects);
    });

    router.get("/:id", async (req, res) => {

        const id = parseId(req.params.id);
        const subject = await subjectService.findById(id);

        if (!subject) {
            throw new NotFoundError(`Matière ${id} introuvable`);
        }

        res.json(subject);
    });

    router.post("/", async (req, res) => {

        const subject = await subjectService.create(req.body);

        res
            .status(201)
            .location(`/subjects/${subject.id}`)
            .json({
                message: "Subject created",
                data: subject
            });
    });

    router.put("/:id", async (req, res) => {

        const id = parseId(req.params.id);
        const subject = await subjectService.update(id, req.body);

        if (!subject) {
            throw new NotFoundError(`Matière ${id} introuvable`);
        }

        res.json({
            message: "Subject updated",
            data: subject
        });
    });

    router.delete("/:id", async (req, res) => {

        const id = parseId(req.params.id);
        const subject = await subjectService.delete(id);

        if (!subject) {
            throw new NotFoundError(`Matière ${id} introuvable`);
        }

        res.status(204).end();
    });

    return router;
}
