import Medusa from "@medusajs/js-sdk"

const baseUrl = import.meta.env.VITE_MEDUSA_BACKEND_URL?.trim()
const publishableKey = import.meta.env.VITE_MEDUSA_PUBLISHABLE_KEY?.trim()

const sdk = baseUrl && publishableKey
  ? new Medusa({ baseUrl, publishableKey, debug: import.meta.env.DEV })
  : null

export const medusaEnabled = sdk !== null
export const medusaMisconfigured = !medusaEnabled && Boolean(baseUrl || publishableKey)

export function getMedusa() {
  if (!sdk) throw new Error("Medusa n’est pas configuré.")
  return sdk
}
