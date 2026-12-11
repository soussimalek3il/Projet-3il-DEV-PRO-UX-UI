export class Teacher {
    constructor(
        id,
        nom,
        prenom,
        email,
        bureau,
        telephone = null
    ) {
        this.id = id;
        this.nom = nom;
        this.prenom = prenom;
        this.email = email;
        this.bureau = bureau;
        this.telephone = telephone;
    }

    getFullName() {
        return `${this.nom} ${this.prenom}`;
    }
}