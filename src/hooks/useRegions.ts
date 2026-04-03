import { useQuery } from "@tanstack/react-query"
import { sdk } from "@/lib/medusa"
import type { HttpTypes } from "@medusajs/types"

export type MedusaRegion = HttpTypes.StoreRegion

export function useRegions() {
  return useQuery({
    queryKey: ["regions"],
    queryFn: async () => {
      const { regions } = await sdk.store.region.list()
      return regions
    },
    staleTime: 10 * 60 * 1000,
  })
}

export function useRegion() {
  const { data: regions } = useRegions()
  // Prendre la région EUR/France en priorité
  return regions?.find((r) => r.currency_code === "eur") ?? regions?.[0]
}
