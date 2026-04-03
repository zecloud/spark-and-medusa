import { useState, useEffect, useCallback } from "react"
import { sdk } from "@/lib/medusa"
import { useRegion } from "@/hooks/useRegions"
import type { HttpTypes } from "@medusajs/types"

export type MedusaCart = HttpTypes.StoreCart
export type MedusaLineItem = HttpTypes.StoreLineItem

const CART_ID_KEY = "medusa_cart_id"

export function useCart() {
  const [cart, setCart] = useState<MedusaCart | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const region = useRegion()

  const getOrCreateCart = useCallback(async (): Promise<MedusaCart | null> => {
    if (!region) return null

    const storedCartId = localStorage.getItem(CART_ID_KEY)

    if (storedCartId) {
      try {
        const { cart: existingCart } = await sdk.store.cart.retrieve(storedCartId)
        setCart(existingCart)
        return existingCart
      } catch {
        localStorage.removeItem(CART_ID_KEY)
      }
    }

    const { cart: newCart } = await sdk.store.cart.create({ region_id: region.id })
    localStorage.setItem(CART_ID_KEY, newCart.id)
    setCart(newCart)
    return newCart
  }, [region])

  useEffect(() => {
    if (region) {
      getOrCreateCart()
    }
  }, [region, getOrCreateCart])

  const addItem = useCallback(
    async (variantId: string, quantity: number = 1) => {
      setIsLoading(true)
      try {
        const currentCart = cart ?? (await getOrCreateCart())
        if (!currentCart) throw new Error("Impossible de créer le panier")

        const { cart: updatedCart } = await sdk.store.cart.lineItems.create(currentCart.id, {
          variant_id: variantId,
          quantity,
        })
        setCart(updatedCart)
        return updatedCart
      } finally {
        setIsLoading(false)
      }
    },
    [cart, getOrCreateCart]
  )

  const updateItem = useCallback(
    async (lineItemId: string, quantity: number) => {
      if (!cart) return
      setIsLoading(true)
      try {
        if (quantity <= 0) {
          const { cart: updatedCart } = await sdk.store.cart.lineItems.delete(cart.id, lineItemId)
          setCart(updatedCart)
        } else {
          const { cart: updatedCart } = await sdk.store.cart.lineItems.update(cart.id, lineItemId, { quantity })
          setCart(updatedCart)
        }
      } finally {
        setIsLoading(false)
      }
    },
    [cart]
  )

  const removeItem = useCallback(
    async (lineItemId: string) => {
      if (!cart) return
      setIsLoading(true)
      try {
        const { cart: updatedCart } = await sdk.store.cart.lineItems.delete(cart.id, lineItemId)
        setCart(updatedCart)
      } finally {
        setIsLoading(false)
      }
    },
    [cart]
  )

  const clearCart = useCallback(() => {
    localStorage.removeItem(CART_ID_KEY)
    setCart(null)
  }, [])

  const itemCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0
  const total = cart?.total ?? 0

  const getItemQuantity = useCallback(
    (variantId: string): number => {
      return cart?.items?.find((i) => i.variant_id === variantId)?.quantity ?? 0
    },
    [cart]
  )

  const getLineItem = useCallback(
    (variantId: string): MedusaLineItem | undefined => {
      return cart?.items?.find((i) => i.variant_id === variantId)
    },
    [cart]
  )

  return {
    cart,
    isLoading,
    itemCount,
    total,
    addItem,
    updateItem,
    removeItem,
    clearCart,
    getItemQuantity,
    getLineItem,
  }
}
