/**
 * Modèle métier : un message (annonce affichée aux étudiants).
 * createdAt est renseigné automatiquement à la création.
 */
export class Message {
    constructor(
        id,
        title,
        content,
        createdAt = new Date().toISOString()
    ) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.createdAt = createdAt;
    }
}
