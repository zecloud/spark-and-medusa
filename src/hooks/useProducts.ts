import { useQuery } from "@tanstack/react-query"
import { getMedusa, medusaMisconfigured } from "@/lib/medusa"
import { useRegion } from "@/hooks/useRegions"
import type { HttpTypes } from "@medusajs/types"

export type MedusaProduct = HttpTypes.StoreProduct

export function useProducts() {
  const regionQuery = useRegion()
  const regionId = regionQuery.data?.id

  const productsQuery = useQuery({
    queryKey: ["products", regionId],
    queryFn: async () => {
      const { products } = await getMedusa().store.product.list({
        limit: 20,
        fields: "id,title,handle,description,thumbnail,images,variants,variants.calculated_price,metadata",
        region_id: regionId,
      })
      return products
    },
    enabled: !!regionId,
    staleTime: 5 * 60 * 1000,
  })

  return {
    data: productsQuery.data,
    isLoading: regionQuery.isLoading || productsQuery.isLoading,
    isError: medusaMisconfigured || regionQuery.isLoadingError || productsQuery.isLoadingError,
  }
}

export function formatPrice(amount: number | null | undefined): string {
  if (!amount && amount !== 0) return "–"
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(amount)
}

export function getProductPrice(product: MedusaProduct): number {
  const variant = product.variants?.[0]
  return variant?.calculated_price?.calculated_amount ?? 0
}
