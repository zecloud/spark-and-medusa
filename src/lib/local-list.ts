export function readLocalList<T>(key: string): T[] {
  try {
    const stored = localStorage.getItem(key)
    if (!stored) return []

    const value: unknown = JSON.parse(stored)
    if (!Array.isArray(value)) throw new Error("Liste invalide")
    return value
  } catch (error) {
    console.error(`Impossible de lire la liste ${key} :`, error)
    return []
  }
}
