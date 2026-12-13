/**
 * Tries to duplicte the given object, with JSON stringify then parse.
 * If the object is JSON parseable, return a clone of the object (and not the same reference).
 * Otherwise, return undefined.
 * @param obj The object to clone.
 * @returns The cloned object, of undefined.
 */
export function cloneJSON<T>(obj: T): T | undefined {
    try {
        return JSON.parse(JSON.stringify(obj));
    } catch (_) {
        return undefined;
    }
}
