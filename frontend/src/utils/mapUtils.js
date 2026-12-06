/**
 * @module utils/mapUtils
 * Immutable Map helpers.
 */
import { toRaw } from "vue"

/**
 * Return a new Map with `key` set to a structured clone of `value` (raw, un-proxied).
 * @param {Map} map - Source map (not mutated).
 * @param {*} key
 * @param {*} value
 * @returns {Map}
 */
export function immutableSet(map, key, value) {
    // New Map instance so Vue's shallow ref detects the change; Maps mutated in place are not reactive.
    const newMap = new Map(map)
    const rawValue = toRaw(value)
    if (value) {
        try {
            newMap.set(key, structuredClone(rawValue))
            return newMap
        } catch {
            // structuredClone throws on functions/DOM nodes; fall through and store the raw value instead.
        }
    }
    newMap.set(key, rawValue)
    return newMap
}
