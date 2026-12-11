/**
 * Pagination simple d'une liste (séance 10 : paramètres ?page=1&size=10).
 *
 * - Sans page ni size : la liste complète est renvoyée.
 * - Avec l'un des deux : page vaut 1 par défaut, size vaut 10 (maximum 100).
 */
import { firstValue, parsePositiveInt } from "./validation.js";

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;

export function paginate(items, { page, size } = {}) {

    page = firstValue(page);
    size = firstValue(size);

    if (page === undefined && size === undefined) {
        return items;
    }

    const pageNumber =
        page === undefined ? 1 : parsePositiveInt(page, "page");

    const pageSize =
        size === undefined ? DEFAULT_PAGE_SIZE : parsePositiveInt(size, "size", MAX_PAGE_SIZE);

    const start = (pageNumber - 1) * pageSize;

    return items.slice(start, start + pageSize);
}
