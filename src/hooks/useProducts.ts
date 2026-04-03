import { useQuery } from "@tanstack/react-query"
import { sdk } from "@/lib/medusa"
import type { HttpTypes } from "@medusajs/types"

export type MedusaProduct = HttpTypes.StoreProduct

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { products } = await sdk.store.product.list({
        limit: 20,
        fields: "id,title,handle,description,thumbnail,images,variants,variants.calculated_price,metadata",
      })
      return products
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function formatPrice(amount: number | null | undefined): string {
  if (!amount && amount !== 0) return "–"
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(amount / 100)
}

export function getProductPrice(product: MedusaProduct): number {
  const variant = product.variants?.[0]
  return variant?.calculated_price?.calculated_amount ?? 0
}
