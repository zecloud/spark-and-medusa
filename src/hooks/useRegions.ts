import { useQuery } from "@tanstack/react-query"
import { getMedusa, medusaEnabled } from "@/lib/medusa"

export function useRegion() {
  return useQuery({
    queryKey: ["regions"],
    queryFn: async () => {
      const { regions } = await getMedusa().store.region.list()
      if (!regions.length) throw new Error("Aucune région Medusa configurée.")
      return regions
    },
    select: (regions) => regions.find((region) => region.currency_code === "eur") ?? regions[0],
    enabled: medusaEnabled,
    staleTime: 10 * 60 * 1000,
  })
}
