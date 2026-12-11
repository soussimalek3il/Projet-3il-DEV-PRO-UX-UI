/**
 * Construction de l'application Express (séances 10 et 11).
 *
 * Ce fichier assemble les pièces, dans cet ordre :
 *     1. middlewares globaux (logs, lecture du JSON)
 *     2. routes (une par ressource)
 *     3. 404 pour les routes inconnues
 *     4. gestion centralisée des erreurs
 *
 * Il ne démarre pas le serveur : c'est le rôle de app.js.
 * Séparer les deux permet aux tests de créer une application neuve à volonté.
 */
import express from "express";
import { createServices } from "./services/index.js";
import { requestLogger } from "./middlewares/requestLogger.js";
import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { createGeneralRouter } from "./routes/generalRoutes.js";
import { createTeacherRouter } from "./routes/teacherRoutes.js";
import { createSubjectRouter } from "./routes/subjectRoutes.js";
import { createMessageRouter } from "./routes/messageRoutes.js";

export function createApp(services = createServices()) {

    const app = express();

    // Ne pas annoncer "X-Powered-By: Express" dans les réponses.
    app.disable("x-powered-by");

    // 1. Middlewares globaux
    app.use(requestLogger);
    app.use(express.json()); // remplit req.body à partir du JSON envoyé (POST / PUT)

    // 2. Routes
    app.use("/", createGeneralRouter(services));
    app.use("/teachers", createTeacherRouter(services.teacherService));
    app.use("/subjects", createSubjectRouter(services.subjectService));
    app.use("/messages", createMessageRouter(services.messageService));

    // 3. Route inconnue -> 404
    app.use(notFound);

    // 4. Gestion des erreurs (toujours en dernier)
    app.use(errorHandler);

    return app;
}
