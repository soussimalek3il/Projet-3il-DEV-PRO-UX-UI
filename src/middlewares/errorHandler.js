/**
 * Middleware de gestion des erreurs (séance 11).
 *
 * Express le reconnaît à ses 4 paramètres (error, req, res, next).
 * Toutes les erreurs y arrivent : celles levées avec throw dans les routes
 * (Express 5 transmet automatiquement les erreurs des fonctions async)
 * et celles passées à next(error).
 *
 * Format de réponse unique :
 *     { "status": 404, "error": "Enseignant 99 introuvable" }
 *     { "status": 400, "error": "Données invalides", "details": ["..."] }
 */
import { HttpError } from "../utils/errors.js";
import { logger } from "../utils/Logger.js";

export function errorHandler(error, req, res, next) {

    // Si une réponse a déjà commencé à partir, on laisse Express gérer.
    if (res.headersSent) {
        return next(error);
    }

    // Erreurs métier prévues : 400, 404, 409…
    if (error instanceof HttpError) {

        const body = {
            status: error.status,
            error: error.message
        };

        if (error.details) {
            body.details = error.details;
        }

        return res.status(error.status).json(body);
    }

    // JSON mal formé dans le corps de la requête (détecté par express.json()).
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            status: 400,
            error: "Le corps de la requête n'est pas un JSON valide"
        });
    }

    // Autres erreurs « client » signalées par Express (corps trop volumineux…).
    if (error.expose && error.status >= 400 && error.status < 500) {
        return res.status(error.status).json({
            status: error.status,
            error: error.message
        });
    }

    // Erreur imprévue : c'est un bug côté serveur -> 500.
    logger.error(error);

    res.status(500).json({
        status: 500,
        error: "Erreur interne du serveur"
    });
}
