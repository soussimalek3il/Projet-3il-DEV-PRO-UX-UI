/**
 * Modèle métier : une matière.
 * teacherId référence l'enseignant responsable (null si non attribuée).
 */
export class Subject {
    constructor(
        id,
        code,
        title,
        hours,
        teacherId = null
    ) {
        this.id = id;
        this.code = code;
        this.title = title;
        this.hours = hours;
        this.teacherId = teacherId;
    }

    getLabel() {
        return `${this.code} - ${this.title} (${this.hours} h)`;
    }
}
