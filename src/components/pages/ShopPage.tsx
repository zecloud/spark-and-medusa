import { Plus, Minus, ShoppingCart as CartIcon, Spinner } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { useProducts, formatPrice, getProductPrice } from '@/hooks/useProducts'
import { useCart } from '@/hooks/useCart'

interface ShopPageProps {
  onNavigate: (page: string) => void
}

export function ShopPage({ onNavigate }: ShopPageProps) {
  const { data: products, isLoading: productsLoading, isError: productsError } = useProducts()
  const { cart, isLoading: cartLoading, itemCount, addItem, updateItem, getItemQuantity, getLineItem } = useCart()

  const handleAdd = async (variantId: string) => {
    try {
      await addItem(variantId, 1)
      toast.success('Produit ajouté au panier 🛒')
    } catch {
      toast.error('Erreur lors de l\'ajout au panier')
    }
  }

  const handleUpdate = async (variantId: string, change: number) => {
    const lineItem = getLineItem(variantId)
    if (!lineItem) return

    const newQty = lineItem.quantity + change
    try {
      await updateItem(lineItem.id, newQty)
      if (newQty <= 0) toast.success('Produit retiré du panier')
    } catch {
      toast.error('Erreur lors de la mise à jour du panier')
    }
  }

  return (
    <div className="min-h-screen py-16 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-12 text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            Nos Kits Pique-Nique
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Des combinaisons parfaites de bières artisanales et tartinables pour vos moments conviviaux
          </p>
        </div>

        {productsError ? (
          <p role="alert" className="text-center py-24 text-muted-foreground">
            Le catalogue est temporairement indisponible. Réessayez dans un instant.
          </p>
        ) : productsLoading ? (
          <div className="flex justify-center items-center py-24">
            <Spinner size={48} className="animate-spin text-primary" />
          </div>
        ) : !products?.length ? (
          <div className="text-center py-24 text-muted-foreground">
            <CartIcon size={64} weight="duotone" className="mx-auto mb-4 opacity-40" />
            <p className="text-lg">Les kits seront disponibles très bientôt !</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {products.map((product) => {
              const variant = product.variants?.[0]
              if (!variant) return null
              const quantity = getItemQuantity(variant.id)
              const price = getProductPrice(product)
              const items: string[] = (product.metadata?.items as string[]) ?? []

              return (
                <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                  <div className="h-48 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                    {product.thumbnail ? (
                      <img src={product.thumbnail} alt={product.title} className="h-full w-full object-cover" />
                    ) : (
                      <CartIcon size={64} weight="duotone" className="text-primary" />
                    )}
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-2xl">{product.title}</CardTitle>
                      {!variant.manage_inventory || (variant.inventory_quantity ?? 0) > 0
                        ? null
                        : <Badge variant="secondary">Épuisé</Badge>
                      }
                    </div>
                    <CardDescription>{product.description}</CardDescription>
                  </CardHeader>
                  {items.length > 0 && (
                    <CardContent>
                      <div className="space-y-2">
                        <p className="font-semibold text-sm text-muted-foreground">Contenu :</p>
                        <ul className="text-sm space-y-1">
                          {items.map((item, idx) => (
                            <li key={idx} className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  )}
                  <CardFooter className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-primary">{formatPrice(price)}</span>
                    <div className="flex items-center gap-2">
                      {quantity > 0 && (
                        <>
                          <Button
                            size="icon"
                            variant="outline"
                            disabled={cartLoading}
                            onClick={() => handleUpdate(variant.id, -1)}
                          >
                            <Minus size={16} />
                          </Button>
                          <span className="font-semibold w-8 text-center">{quantity}</span>
                        </>
                      )}
                      <Button
                        size="icon"
                        disabled={cartLoading || (variant.manage_inventory === true && (variant.inventory_quantity ?? 0) <= 0)}
                        onClick={() => handleAdd(variant.id)}
                      >
                        <Plus size={16} />
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        )}

        {itemCount > 0 && (
          <div className="fixed bottom-8 right-8 z-40">
            <Button
              size="lg"
              className="shadow-lg"
              onClick={() => onNavigate('checkout')}
            >
              <CartIcon size={24} weight="duotone" className="mr-2" />
              Commander ({itemCount}) — {formatPrice(cart?.total ?? 0)}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
