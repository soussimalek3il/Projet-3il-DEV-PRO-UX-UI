/**
 * MessageService : logique métier des messages (séance 11, travail autonome).
 *
 * Stockage en mémoire ; méthodes async pour préparer le passage à Prisma.
 */
import { Message } from "../models/Message.js";
import { messages as initialMessages } from "../data/messages.js";
import { paginate } from "../utils/pagination.js";
import { validate } from "../utils/validation.js";

/**
 * Règles de validation d'un message (POST et PUT).
 * createdAt n'est pas modifiable : il est fixé par le serveur.
 */
export const MESSAGE_RULES = {
    title: { type: "string", required: true, maxLength: 150 },
    content: { type: "string", required: true, maxLength: 5000 }
};

export class MessageService {

    #messages = [];
    #nextId = 1;

    constructor(initialData = initialMessages) {

        this.#messages = initialData.map(
            message => new Message(
                message.id,
                message.title,
                message.content,
                message.createdAt
            )
        );

        this.#nextId =
            Math.max(0, ...initialData.map(message => message.id)) + 1;
    }

    /**
     * Liste des messages (pagination optionnelle ?page&size).
     */
    async findAll(filters = {}) {
        return paginate(this.#messages, filters).map(copy);
    }

    async findById(id) {

        const message = this.#find(id);

        return message ? copy(message) : null;
    }

    async count() {
        return this.#messages.length;
    }

    async create(data) {

        const value = validate(data, MESSAGE_RULES);

        const message = new Message(
            this.#nextId++,
            value.title,
            value.content
        );

        this.#messages.push(message);

        return copy(message);
    }

    /**
     * Modification partielle. Retourne null si le message n'existe pas.
     */
    async update(id, data) {

        const message = this.#find(id);

        if (!message) {
            return null;
        }

        const value = validate(data, MESSAGE_RULES, { partial: true });

        Object.assign(message, value);

        return copy(message);
    }

    /**
     * Suppression. Retourne le message supprimé, ou null s'il n'existait pas.
     */
    async delete(id) {

        const index = this.#messages.findIndex(message => message.id === Number(id));

        if (index === -1) {
            return null;
        }

        const [deleted] = this.#messages.splice(index, 1);

        return copy(deleted);
    }

    #find(id) {
        return this.#messages.find(message => message.id === Number(id));
    }
}

function copy(message) {
    return { ...message };
}
