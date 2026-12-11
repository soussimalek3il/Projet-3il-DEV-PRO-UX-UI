/**
 * Point d'entrée du backend TMP : npm start
 *
 * Séance 9  : le programme affichait "TMP Backend démarré".
 * Séance 10 : il démarre maintenant un serveur Express qui écoute un port.
 */
import { createApp } from "./createApp.js";
import { config } from "./config.js";
import { displayBanner } from "./modules/banner.js";
import { logger } from "./utils/Logger.js";

displayBanner();
logger.info("TMP Backend démarré");

const app = createApp();

// Express 5 : en cas d'échec (port déjà utilisé…), l'erreur arrive dans le callback.
app.listen(config.port, (error) => {

    if (error) {

        if (error.code === "EADDRINUSE") {
            logger.error(
                `Le port ${config.port} est déjà utilisé : arrêtez l'autre serveur ou changez PORT dans le fichier .env`
            );
        } else {
            logger.error(error);
        }

        process.exit(1);
    }

    logger.info(`Serveur démarré sur le port ${config.port}`);
    logger.info(`Ouvrir http://localhost:${config.port} (liste des routes : http://localhost:${config.port}/api)`);
});
