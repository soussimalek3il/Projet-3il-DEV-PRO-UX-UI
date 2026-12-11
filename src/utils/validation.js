/**
 * Outils de validation des données reçues par l'API (bonus séance 11).
 */
import { ValidationError } from "./errors.js";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_PATTERN = /^\+?[0-9 .-]{6,20}$/;

/**
 * Si un paramètre de requête est répété (?nom=a&nom=b), on garde la première valeur.
 */
export function firstValue(value) {
    return Array.isArray(value) ? value[0] : value;
}

/**
 * Lit un paramètre de requête texte (?nom=dur) : chaîne nettoyée, ou undefined si absent/vide.
 */
export function queryText(value) {

    const first = firstValue(value);

    return typeof first === "string" && first.trim() !== ""
        ? first.trim()
        : undefined;
}

/**
 * Convertit un texte en entier strictement positif ("12" -> 12).
 * Lève une ValidationError (400) si ce n'est pas possible.
 */
export function parsePositiveInt(value, name, max = Number.MAX_SAFE_INTEGER) {

    const text = String(value).trim();
    const number = Number(text);

    if (!/^\d+$/.test(text) || !Number.isSafeInteger(number) || number < 1 || number > max) {

        const range =
            max === Number.MAX_SAFE_INTEGER
                ? "un entier positif"
                : `un entier entre 1 et ${max}`;

        throw new ValidationError(
            `Le paramètre "${name}" doit être ${range} (reçu : "${value}")`
        );
    }

    return number;
}

/**
 * Vérifie l'identifiant d'une URL (/teachers/:id).
 * "/teachers/abc" -> 400 au lieu d'une recherche inutile.
 */
export function parseId(value) {
    return parsePositiveInt(value, "id");
}

/**
 * Valide un objet (le corps d'une requête POST/PUT) à partir de règles.
 *
 * Exemple de règles :
 *     {
 *         nom:   { type: "string", required: true, maxLength: 100 },
 *         hours: { type: "integer", required: true, min: 1 },
 *         email: { type: "string", nullable: true, pattern: EMAIL_PATTERN }
 *     }
 *
 * - partial = false (POST) : les champs "required" sont obligatoires.
 * - partial = true  (PUT)  : chaque champ est facultatif, mais il en faut au moins un.
 *
 * Retourne un objet « propre » ne contenant que les champs connus
 * (chaînes nettoyées avec trim). Les champs inconnus (ex. : id) sont ignorés.
 * En cas d'erreur, lève une ValidationError (400) avec la liste des problèmes.
 */
export function validate(data, rules, { partial = false } = {}) {

    if (data === null || typeof data !== "object" || Array.isArray(data)) {
        throw new ValidationError(
            "Le corps de la requête doit être un objet JSON (en-tête Content-Type: application/json)"
        );
    }

    const errors = [];
    const value = {};

    for (const [field, rule] of Object.entries(rules)) {

        let input = data[field];

        if (input === undefined) {
            if (rule.required && !partial) {
                errors.push(`Le champ "${field}" est obligatoire`);
            }
            continue;
        }

        if (input === null) {
            if (rule.nullable) {
                value[field] = null;
            } else {
                errors.push(`Le champ "${field}" ne peut pas être null`);
            }
            continue;
        }

        if (rule.type === "string") {

            if (typeof input !== "string") {
                errors.push(`Le champ "${field}" doit être une chaîne de caractères`);
                continue;
            }

            input = input.trim();

            if (input === "") {
                errors.push(`Le champ "${field}" ne peut pas être vide`);
                continue;
            }

            if (rule.maxLength && input.length > rule.maxLength) {
                errors.push(`Le champ "${field}" ne doit pas dépasser ${rule.maxLength} caractères`);
                continue;
            }

            if (rule.pattern && !rule.pattern.test(input)) {
                errors.push(rule.patternMessage ?? `Le champ "${field}" a un format invalide`);
                continue;
            }
        }

        if (rule.type === "integer") {

            if (!Number.isInteger(input)) {
                errors.push(`Le champ "${field}" doit être un nombre entier`);
                continue;
            }

            if (rule.min !== undefined && input < rule.min) {
                errors.push(`Le champ "${field}" doit être supérieur ou égal à ${rule.min}`);
                continue;
            }

            if (rule.max !== undefined && input > rule.max) {
                errors.push(`Le champ "${field}" doit être inférieur ou égal à ${rule.max}`);
                continue;
            }
        }

        value[field] = input;
    }

    if (errors.length > 0) {
        throw new ValidationError("Données invalides", errors);
    }

    if (partial && Object.keys(value).length === 0) {
        throw new ValidationError(
            `Aucun champ à modifier. Champs acceptés : ${Object.keys(rules).join(", ")}`
        );
    }

    return value;
}

/**
 * Liste des champs d'un jeu de règles, pour la documentation (/api).
 * Les champs obligatoires sont suivis d'un astérisque : ["nom*", "email"].
 * En mode partial (PUT), aucun champ n'est obligatoire.
 */
export function describeFields(rules, { partial = false } = {}) {
    return Object.entries(rules).map(
        ([field, rule]) => (rule.required && !partial ? `${field}*` : field)
    );
}
