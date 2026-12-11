/**
 * Tests des services (sans serveur). Lancement : npm test
 *
 * Utilise le module de test intégré à Node.js (node:test) : aucune
 * dépendance à installer.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TeacherService } from "../src/services/TeacherService.js";
import { SubjectService } from "../src/services/SubjectService.js";
import { MessageService } from "../src/services/MessageService.js";
import { ConflictError, ValidationError } from "../src/utils/errors.js";

describe("TeacherService (séance 9)", () => {

    it("findAll() renvoie les 4 enseignants du fichier de données", async () => {
        const service = new TeacherService();
        const teachers = await service.findAll();
        assert.equal(teachers.length, 4);
        assert.equal(teachers[0].nom, "RUCHAUD");
    });

    it("findAll() filtre par nom, par bureau et pagine", async () => {
        const service = new TeacherService();
        assert.deepEqual((await service.findAll({ nom: "dur" })).map(t => t.nom), ["Durand"]);
        assert.deepEqual((await service.findAll({ bureau: "b105" })).map(t => t.id), [1, 3]);
        assert.deepEqual((await service.findAll({ page: "2", size: "3" })).map(t => t.id), [4]);
        await assert.rejects(service.findAll({ page: "0" }), ValidationError);
    });

    it("findById() renvoie l'enseignant, ou null s'il n'existe pas", async () => {
        const service = new TeacherService();
        assert.equal((await service.findById(2)).nom, "CHABAL");
        assert.equal(await service.findById(99), null);
    });

    it("count() et getStatistics()", async () => {
        const service = new TeacherService();
        assert.equal(await service.count(), 4);
        const stats = await service.getStatistics();
        assert.equal(stats.total, 4);
        assert.deepEqual(stats.byOffice, { B105: 2, A203: 1, C404: 1 });
        assert.equal(stats.withoutPhone, 1);
        assert.equal(stats.names.length, 4);
    });

    it("create() attribue un nouvel id et applique les règles de validation", async () => {
        const service = new TeacherService();
        const created = await service.create({ nom: "  Martin ", prenom: "Paul", id: 42 });
        assert.equal(created.id, 5);          // l'id envoyé est ignoré
        assert.equal(created.nom, "Martin");  // espaces supprimés
        assert.equal(await service.count(), 5);
        await assert.rejects(service.create({ nom: "Sans prénom" }), ValidationError);
        await assert.rejects(service.create({ nom: "A", prenom: "B", email: "pas-un-email" }), ValidationError);
        await assert.rejects(service.create({ nom: "A", prenom: "B", email: "marie@tmp.fr" }), ConflictError);
    });

    it("update() modifie seulement les champs envoyés", async () => {
        const service = new TeacherService();
        const updated = await service.update(3, { bureau: "A001" });
        assert.equal(updated.bureau, "A001");
        assert.equal(updated.nom, "Durand");
        assert.equal(await service.update(99, { bureau: "A001" }), null);
        await assert.rejects(service.update(3, {}), ValidationError);
    });

    it("delete() supprime et renvoie l'enseignant", async () => {
        const service = new TeacherService();
        assert.equal((await service.delete(4)).nom, "HILAIRE");
        assert.equal(await service.delete(4), null);
        assert.equal(await service.count(), 3);
    });

    it("les données ne sont pas partagées entre deux instances", async () => {
        const first = new TeacherService();
        const second = new TeacherService();
        await first.delete(1);
        assert.equal(await second.count(), 4);
    });

    it("les objets renvoyés sont des copies", async () => {
        const service = new TeacherService();
        const teacher = await service.findById(1);
        teacher.nom = "MODIFIÉ";
        assert.equal((await service.findById(1)).nom, "RUCHAUD");
    });
});

describe("SubjectService et MessageService", () => {

    it("SubjectService vérifie la clé étrangère teacherId et l'unicité du code", async () => {
        const service = new SubjectService(new TeacherService());
        assert.equal((await service.findAll({ teacherId: "1" })).length, 2);
        await assert.rejects(service.create({ code: "X1", title: "X", hours: 2, teacherId: 99 }), ValidationError);
        await assert.rejects(service.create({ code: "js101", title: "Doublon", hours: 2 }), ConflictError);
        await assert.rejects(service.create({ code: "X1", title: "X", hours: "2" }), ValidationError);
        const created = await service.create({ code: "X1", title: "X", hours: 2, teacherId: 4 });
        assert.equal(created.teacherId, 4);
    });

    it("SubjectService.getStatistics()", async () => {
        const stats = await new SubjectService().getStatistics();
        assert.deepEqual(stats, { total: 4, totalHours: 92, unassigned: 1 });
    });

    it("MessageService crée un message avec une date de création", async () => {
        const service = new MessageService();
        const created = await service.create({ title: "Info", content: "Cours annulé" });
        assert.equal(created.id, 4);
        assert.ok(!Number.isNaN(Date.parse(created.createdAt)));
        await assert.rejects(service.create({ title: "Sans contenu" }), ValidationError);
    });
});
