/**
 * Routes des messages : CRUD complet (séance 11, travail autonome + bonus).
 *
 *     GET    /messages        -> 200 (pagination ?page&size)
 *     GET    /messages/:id    -> 200 | 400 | 404
 *     POST   /messages        -> 201 | 400
 *     PUT    /messages/:id    -> 200 | 400 | 404
 *     DELETE /messages/:id    -> 204 | 400 | 404
 */
import express from "express";
import { NotFoundError } from "../utils/errors.js";
import { parseId } from "../utils/validation.js";

export function createMessageRouter(messageService) {

    const router = express.Router();

    router.get("/", async (req, res) => {

        const messages = await messageService.findAll(req.query);

        res.json(messages);
    });

    router.get("/:id", async (req, res) => {

        const id = parseId(req.params.id);
        const message = await messageService.findById(id);

        if (!message) {
            throw new NotFoundError(`Message ${id} introuvable`);
        }

        res.json(message);
    });

    router.post("/", async (req, res) => {

        const message = await messageService.create(req.body);

        res
            .status(201)
            .location(`/messages/${message.id}`)
            .json({
                message: "Message created",
                data: message
            });
    });

    router.put("/:id", async (req, res) => {

        const id = parseId(req.params.id);
        const message = await messageService.update(id, req.body);

        if (!message) {
            throw new NotFoundError(`Message ${id} introuvable`);
        }

        res.json({
            message: "Message updated",
            data: message
        });
    });

    router.delete("/:id", async (req, res) => {

        const id = parseId(req.params.id);
        const message = await messageService.delete(id);

        if (!message) {
            throw new NotFoundError(`Message ${id} introuvable`);
        }

        res.status(204).end();
    });

    return router;
}
