import { toRaw } from "vue"

export function immutableSet(map, key, value) {
    const newMap = new Map(map)
    const rawValue = toRaw(value)
    if (value) {
        try {
            newMap.set(key, structuredClone(rawValue))
            return newMap
        } catch {
            // fall through to non-cloneable fallback
        }
    }
    newMap.set(key, rawValue)
    return newMap
}
