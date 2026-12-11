/**
 * Middleware de journalisation des requêtes HTTP (bonus 4, séance 10).
 *
 * Exemple de ligne affichée :
 *     [10:42:07] INFO  [HTTP] GET /teachers/1 -> 200 (1.3 ms)
 */
import { logger } from "../utils/Logger.js";

const httpLogger = logger.child("HTTP");

export function requestLogger(req, res, next) {

    const start = process.hrtime.bigint();

    // "finish" : la réponse vient d'être envoyée au client.
    res.on("finish", () => {

        const duration = Number(process.hrtime.bigint() - start) / 1e6;
        const line = `${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration.toFixed(1)} ms)`;

        if (res.statusCode >= 500) {
            httpLogger.error(line);
        } else if (res.statusCode >= 400) {
            httpLogger.warn(line);
        } else {
            httpLogger.info(line);
        }
    });

    next();
}
