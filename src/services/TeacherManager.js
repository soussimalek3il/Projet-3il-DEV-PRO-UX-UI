import fs from "fs";

export class TeacherManager {
    constructor() {
        this.teachers = [];
    }

    // ====================
    // CREATE
    // ====================

    create(teacher) {

        if (!teacher) {
            return false;
        }

        const exists = this.findById(teacher.id);

        if (exists) {
            console.log(
                `L'identifiant ${teacher.id} existe déjà.`
            );
            return false;
        }

        this.teachers.push({
            ...teacher
        });

        return true;
    }

    // ====================
    // READ
    // ====================

    findAll() {
        return [...this.teachers];
    }

    findById(id) {
        return this.teachers.find(
            teacher => teacher.id === id
        );
    }

    findByName(name) {

        if (!name) {
            return [];
        }

        return this.teachers.filter(
            ({ nom }) =>
                nom
                    .toLowerCase()
                    .includes(name.toLowerCase())
        );
    }

    findByOffice(office) {

        return this.teachers.filter(
            teacher => teacher.bureau === office
        );
    }

    // ====================
    // UPDATE
    // ====================

    update(id, newValues) {

        const teacher = this.findById(id);

        if (!teacher) {
            return false;
        }

        Object.assign(
            teacher,
            newValues
        );

        return true;
    }

    // ====================
    // DELETE
    // ====================

    delete(id) {

        const initialLength =
            this.teachers.length;

        this.teachers =
            this.teachers.filter(
                teacher => teacher.id !== id
            );

        return (
            initialLength !==
            this.teachers.length
        );
    }

    // ====================
    // STATISTIQUES
    // ====================

    count() {
        return this.teachers.length;
    }

    getTeacherNames() {

        return this.teachers.map(
            teacher =>
                teacher.getFullName
                    ? teacher.getFullName()
                    : `${teacher.nom} ${teacher.prenom}`
        );
    }

    displayStatistics() {

        const offices =
            [...new Set(
                this.teachers.map(
                    teacher => teacher.bureau
                )
            )];

        console.log("\n===== STATISTIQUES =====");

        console.log(
            "Nombre total :",
            this.count()
        );

        console.log(
            "Bureaux :",
            offices
        );

        console.log(
            "Enseignants :",
            this.getTeacherNames()
        );
    }

    // ====================
    // IMPORT / EXPORT
    // ====================

    exportData() {

        return JSON.stringify(
            this.teachers,
            null,
            2
        );
    }

    importData(jsonData) {

        try {

            this.teachers =
                JSON.parse(jsonData);

            return true;

        } catch (error) {

            console.error(
                "Erreur d'import :",
                error.message
            );

            return false;
        }
    }

    importDataFromFile(filePath) {

        try {

            const jsonData =
                fs.readFileSync(
                    filePath,
                    "utf8"
                );

            return this.importData(
                jsonData
            );

        } catch (error) {

            console.error(
                "Erreur lecture fichier :",
                error.message
            );

            return false;
        }
    }

    // ====================
    // RESET
    // ====================

    reset() {
        this.teachers = [];
    }

}