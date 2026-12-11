/**
 * Tests de l'API REST : chaque groupe démarre un serveur neuf sur un port libre
 * et lui envoie de vraies requêtes HTTP avec fetch. Lancement : npm test
 */
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";

// Pas de logs pendant les tests (à définir AVANT de charger l'application).
process.env.LOG_LEVEL = "silent";

const { createApp } = await import("../src/createApp.js");
const { ROUTES } = await import("../src/routes/catalog.js");

/**
 * Démarre une instance neuve de l'API et renvoie une fonction d'appel.
 */
function useServer() {

    const ctx = {};

    before(async () => {
        ctx.server = createApp().listen(0);
        await once(ctx.server, "listening");
        ctx.baseUrl = `http://127.0.0.1:${ctx.server.address().port}`;
    });

    after(() => {
        ctx.server.closeAllConnections?.();
        ctx.server.close();
    });

    return async function call(method, path, body, { rawBody } = {}) {

        const options = { method, headers: {} };

        if (body !== undefined || rawBody !== undefined) {
            options.headers["Content-Type"] = "application/json";
            options.body = rawBody ?? JSON.stringify(body);
        }

        const response = await fetch(ctx.baseUrl + path, options);
        const text = await response.text();

        return {
            status: response.status,
            headers: response.headers,
            body: text ? JSON.parse(text) : null
        };
    };
}

describe("Routes générales (séance 10)", () => {

    const call = useServer();

    it("GET / -> message de bienvenue", async () => {
        const { status, body } = await call("GET", "/");
        assert.equal(status, 200);
        assert.equal(body.message, "Bienvenue sur TMP API");
    });

    it("GET /status -> UP", async () => {
        const { status, body } = await call("GET", "/status");
        assert.equal(status, 200);
        assert.equal(body.status, "UP");
    });

    it("GET /about et GET /stats", async () => {
        assert.equal((await call("GET", "/about")).body.name, "TMP API");
        const stats = (await call("GET", "/stats")).body;
        assert.equal(stats.teachers.total, 4);
        assert.equal(stats.subjects.total, 4);
        assert.equal(stats.messages.total, 3);
    });

    it("GET /api liste les routes, et chacune existe vraiment", async () => {

        const { status, body } = await call("GET", "/api");
        assert.equal(status, 200);
        assert.equal(body.total, ROUTES.length);

        for (const route of body.routes) {
            const path = route.path.replace(":id", "1");
            // Un corps vide suffit : on attend 200/201/204/400, mais jamais "route introuvable".
            const payload = ["POST", "PUT"].includes(route.method) ? {} : undefined;
            const response = await call(route.method, path, payload);
            assert.notEqual(response.status, 404, `${route.method} ${route.path} devrait exister`);
        }
    });

    it("route inconnue -> 404 en JSON", async () => {
        const { status, body } = await call("GET", "/inconnue");
        assert.equal(status, 404);
        assert.match(body.error, /Route introuvable/);
    });
});

describe("CRUD /teachers (séance 11)", () => {

    const call = useServer();

    it("GET /teachers -> 200 et la liste complète", async () => {
        const { status, body } = await call("GET", "/teachers");
        assert.equal(status, 200);
        assert.equal(body.length, 4);
    });

    it("GET /teachers avec filtres ?bureau, ?nom, ?page&size", async () => {
        assert.deepEqual((await call("GET", "/teachers?bureau=B105")).body.map(t => t.id), [1, 3]);
        assert.deepEqual((await call("GET", "/teachers?nom=dur")).body.map(t => t.nom), ["Durand"]);
        assert.equal((await call("GET", "/teachers?page=1&size=2")).body.length, 2);
        assert.equal((await call("GET", "/teachers?page=abc")).status, 400);
    });

    it("GET /teachers/:id -> 200, 404 ou 400", async () => {
        const found = await call("GET", "/teachers/1");
        assert.equal(found.status, 200);
        assert.equal(found.body.nom, "RUCHAUD");
        assert.equal((await call("GET", "/teachers/99")).status, 404);
        assert.equal((await call("GET", "/teachers/abc")).status, 400);
    });

    it("POST /teachers -> 201 avec l'exemple du cours", async () => {
        const { status, headers, body } = await call("POST", "/teachers", { nom: "Martin", prenom: "Paul" });
        assert.equal(status, 201);
        assert.equal(body.message, "Teacher created");
        assert.equal(body.data.id, 5);
        assert.equal(headers.get("location"), "/teachers/5");
        assert.equal((await call("GET", "/teachers/5")).body.prenom, "Paul");
    });

    it("POST /teachers -> 400 si données invalides ou JSON mal formé", async () => {
        const missing = await call("POST", "/teachers", { nom: "Martin" });
        assert.equal(missing.status, 400);
        assert.deepEqual(missing.body.details, ['Le champ "prenom" est obligatoire']);
        assert.equal((await call("POST", "/teachers", undefined, { rawBody: "{ mauvais json" })).status, 400);
        assert.equal((await call("POST", "/teachers", [1, 2])).status, 400);
    });

    it("POST /teachers -> 409 si l'email existe déjà", async () => {
        const { status } = await call("POST", "/teachers", { nom: "X", prenom: "Y", email: "marie@tmp.fr" });
        assert.equal(status, 409);
    });

    it("PUT /teachers/:id -> 200, 400 ou 404", async () => {
        const updated = await call("PUT", "/teachers/3", { bureau: "A001" });
        assert.equal(updated.status, 200);
        assert.equal(updated.body.data.bureau, "A001");
        assert.equal(updated.body.data.nom, "Durand");
        assert.equal((await call("PUT", "/teachers/3", {})).status, 400);
        assert.equal((await call("PUT", "/teachers/3", { nom: "" })).status, 400);
        assert.equal((await call("PUT", "/teachers/99", { bureau: "A001" })).status, 404);
    });

    it("DELETE /teachers/:id -> 204, puis 404", async () => {
        const deleted = await call("DELETE", "/teachers/2");
        assert.equal(deleted.status, 204);
        assert.equal(deleted.body, null);
        assert.equal((await call("GET", "/teachers/2")).status, 404);
        assert.equal((await call("DELETE", "/teachers/2")).status, 404);
    });
});

describe("CRUD /subjects et /messages (travail autonome)", () => {

    const call = useServer();

    it("GET /subjects?teacherId=1 -> matières de l'enseignant 1", async () => {
        const { status, body } = await call("GET", "/subjects?teacherId=1");
        assert.equal(status, 200);
        assert.deepEqual(body.map(s => s.code), ["JS101", "NODE301"]);
    });

    it("cycle complet sur /subjects", async () => {
        const created = await call("POST", "/subjects", { code: "API101", title: "Postman", hours: 6, teacherId: 3 });
        assert.equal(created.status, 201);
        const id = created.body.data.id;
        assert.equal((await call("POST", "/subjects", { code: "API101", title: "Doublon", hours: 1 })).status, 409);
        assert.equal((await call("POST", "/subjects", { code: "Z9", title: "Z", hours: 1, teacherId: 99 })).status, 400);
        assert.equal((await call("PUT", `/subjects/${id}`, { hours: 8 })).body.data.hours, 8);
        assert.equal((await call("DELETE", `/subjects/${id}`)).status, 204);
        assert.equal((await call("GET", `/subjects/${id}`)).status, 404);
    });

    it("cycle complet sur /messages", async () => {
        const created = await call("POST", "/messages", { title: "Info", content: "Salle B105" });
        assert.equal(created.status, 201);
        assert.equal(created.body.message, "Message created");
        const id = created.body.data.id;
        assert.equal((await call("GET", `/messages/${id}`)).body.content, "Salle B105");
        assert.equal((await call("PUT", `/messages/${id}`, { content: "Salle A203" })).body.data.content, "Salle A203");
        assert.equal((await call("POST", "/messages", { title: "Sans contenu" })).status, 400);
        assert.equal((await call("DELETE", `/messages/${id}`)).status, 204);
        assert.equal((await call("GET", `/messages/${id}`)).status, 404);
    });
});
