/**
 * Erreurs « métier » qui portent un code HTTP (séance 11).
 *
 * Les services lèvent ces erreurs avec throw ; le middleware errorHandler
 * les transforme en réponse JSON avec le bon code de statut.
 */
export class HttpError extends Error {

    constructor(status, message, details = undefined) {
        super(message);
        this.name = this.constructor.name;
        this.status = status;
        this.details = details;
    }
}

/**
 * 400 Bad Request : les données envoyées par le client sont invalides.
 */
export class ValidationError extends HttpError {

    constructor(message, details) {
        super(400, message, details);
    }
}

/**
 * 404 Not Found : la ressource demandée n'existe pas.
 */
export class NotFoundError extends HttpError {

    constructor(message) {
        super(404, message);
    }
}

/**
 * 409 Conflict : une valeur qui doit être unique existe déjà (email, code…).
 */
export class ConflictError extends HttpError {

    constructor(message) {
        super(409, message);
    }
}
