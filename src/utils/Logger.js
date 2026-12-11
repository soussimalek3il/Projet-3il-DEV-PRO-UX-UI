/**
 * Logger : système de journalisation simple (bonus séances 9 et 10).
 *
 * Niveaux, du plus bavard au plus discret :
 *     debug < info < warn < error < silent
 * Seuls les messages d'un niveau >= LOG_LEVEL (fichier .env) sont affichés.
 */
import { config } from "../config.js";

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, silent: 100 };

// Couleurs ANSI, utilisées seulement si la sortie est un vrai terminal.
const COLORS = {
    debug: "\x1b[90m", // gris
    info: "\x1b[36m",  // cyan
    warn: "\x1b[33m",  // jaune
    error: "\x1b[31m"  // rouge
};
const RESET = "\x1b[0m";

export class Logger {

    constructor(context = "TMP", level = config.logLevel) {
        this.context = context;
        this.level = Object.hasOwn(LEVELS, level) ? level : "info";
    }

    debug(...messages) {
        this.#write("debug", messages);
    }

    info(...messages) {
        this.#write("info", messages);
    }

    warn(...messages) {
        this.#write("warn", messages);
    }

    error(...messages) {
        this.#write("error", messages);
    }

    /**
     * Crée un logger avec un autre contexte (ex. : "HTTP"), même niveau.
     */
    child(context) {
        return new Logger(context, this.level);
    }

    // Méthode privée (#) : utilisable uniquement à l'intérieur de la classe.
    #write(level, messages) {

        if (LEVELS[level] < LEVELS[this.level]) {
            return;
        }

        const time = new Date().toLocaleTimeString("fr-FR");
        let label = level.toUpperCase().padEnd(5);

        if (process.stdout.isTTY) {
            label = `${COLORS[level]}${label}${RESET}`;
        }

        const print =
            level === "error" ? console.error
                : level === "warn" ? console.warn
                    : console.log;

        print(`[${time}] ${label} [${this.context}]`, ...messages);
    }
}

/**
 * Logger partagé par toute l'application.
 */
export const logger = new Logger();
