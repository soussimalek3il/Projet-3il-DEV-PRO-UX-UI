/**
 * Routes générales de l'API (séance 10) : /, /status, /about, /api, /stats.
 */
import express from "express";
import { config } from "../config.js";
import { ROUTES } from "./catalog.js";

export function createGeneralRouter({ teacherService, subjectService, messageService }) {

    const router = express.Router();

    // Route racine
    router.get("/", (req, res) => {
        res.json({
            message: "Bienvenue sur TMP API",
            version: config.version,
            documentation: "/api"
        });
    });

    // État du serveur (séance 11 : "UP" ; la séance 10 proposait "OK")
    router.get("/status", (req, res) => {
        res.json({
            status: "UP",
            uptime: Math.round(process.uptime()),
            timestamp: new Date().toISOString()
        });
    });

    // Informations sur l'API
    router.get("/about", (req, res) => {
        res.json({
            name: config.appName,
            version: config.version,
            description: config.description,
            project: "Projet fil rouge TMP - Développement Web Professionnel Full-Stack JavaScript",
            technologies: ["Node.js", "npm", "Express", "Prisma", "MySQL"],
            node: process.version,
            environment: config.env
        });
    });

    // Liste de toutes les routes disponibles
    router.get("/api", (req, res) => {
        res.json({
            name: config.appName,
            version: config.version,
            total: ROUTES.length,
            routes: ROUTES
        });
    });

    // Statistiques globales (reprend les statistiques de la séance 9)
    router.get("/stats", async (req, res) => {

        // Promise.all : les trois calculs sont lancés en parallèle (séance 7).
        const [teachers, subjects, totalMessages] = await Promise.all([
            teacherService.getStatistics(),
            subjectService.getStatistics(),
            messageService.count()
        ]);

        res.json({
            teachers,
            subjects,
            messages: { total: totalMessages }
        });
    });

    return router;
}
