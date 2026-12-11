/**
 * Middleware 404 : placé après toutes les routes, il intercepte les URL inconnues.
 */
import { NotFoundError } from "../utils/errors.js";

export function notFound(req, res, next) {
    next(
        new NotFoundError(
            `Route introuvable : ${req.method} ${req.originalUrl}. La liste des routes est disponible sur GET /api`
        )
    );
}
