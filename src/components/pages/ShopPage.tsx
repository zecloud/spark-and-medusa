import { Plus, Minus, ShoppingCart as CartIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useState } from 'react'
import { toast } from 'sonner'
import type { PicnicKit, CartItem } from '@/lib/types'

interface ShopPageProps {
  kits: PicnicKit[]
  cart: CartItem[]
  onUpdateCart: (cart: CartItem[]) => void
}

export function ShopPage({ kits, cart, onUpdateCart }: ShopPageProps) {
  const [showCart, setShowCart] = useState(false)

  const getCartItemQuantity = (kitId: string) => {
    return cart.find(item => item.kitId === kitId)?.quantity || 0
  }

  const updateQuantity = (kitId: string, change: number) => {
    const currentQuantity = getCartItemQuantity(kitId)
    const newQuantity = currentQuantity + change

    if (newQuantity <= 0) {
      onUpdateCart(cart.filter(item => item.kitId !== kitId))
      toast.success('Produit retiré du panier')
    } else {
      const existingItem = cart.find(item => item.kitId === kitId)
      if (existingItem) {
        onUpdateCart(cart.map(item =>
          item.kitId === kitId ? { ...item, quantity: newQuantity } : item
        ))
      } else {
        onUpdateCart([...cart, { kitId, quantity: newQuantity }])
        toast.success('Produit ajouté au panier')
      }
    }
  }

  const getTotal = () => {
    return cart.reduce((total, item) => {
      const kit = kits.find(k => k.id === item.kitId)
      return total + (kit?.price || 0) * item.quantity
    }, 0)
  }

  const handleCheckout = () => {
    toast.success('Commande validée! Sylvain vous contactera bientôt.')
    onUpdateCart([])
    setShowCart(false)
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

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {kits.map((kit) => {
            const quantity = getCartItemQuantity(kit.id)
            return (
              <Card key={kit.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
                <div className="h-48 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  <CartIcon size={64} weight="duotone" className="text-primary" />
                </div>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-2xl">{kit.name}</CardTitle>
                    {!kit.inStock && <Badge variant="secondary">Épuisé</Badge>}
                  </div>
                  <CardDescription>{kit.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="font-semibold text-sm text-muted-foreground">Contenu :</p>
                    <ul className="text-sm space-y-1">
                      {kit.items.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                  <span className="text-2xl font-bold text-primary">{kit.price}€</span>
                  {kit.inStock && (
                    <div className="flex items-center gap-2">
                      {quantity > 0 && (
                        <>
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => updateQuantity(kit.id, -1)}
                          >
                            <Minus size={16} />
                          </Button>
                          <span className="font-semibold w-8 text-center">{quantity}</span>
                        </>
                      )}
                      <Button
                        size="icon"
                        onClick={() => updateQuantity(kit.id, 1)}
                      >
                        <Plus size={16} />
                      </Button>
                    </div>
                  )}
                </CardFooter>
              </Card>
            )
          })}
        </div>

        {cart.length > 0 && (
          <div className="fixed bottom-8 right-8 z-40">
            <Button
              size="lg"
              className="shadow-lg"
              onClick={() => setShowCart(true)}
            >
              <CartIcon size={24} weight="duotone" className="mr-2" />
              Voir le panier ({cart.reduce((sum, item) => sum + item.quantity, 0)})
            </Button>
          </div>
        )}

        <Dialog open={showCart} onOpenChange={setShowCart}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl">Votre panier</DialogTitle>
              <DialogDescription>
                Vérifiez votre commande avant de valider
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {cart.map((item) => {
                const kit = kits.find(k => k.id === item.kitId)
                if (!kit) return null
                return (
                  <div key={item.kitId} className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold">{kit.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {kit.price}€ × {item.quantity}
                      </p>
                    </div>
                    <p className="font-bold">{kit.price * item.quantity}€</p>
                  </div>
                )
              })}
              <Separator />
              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">{getTotal()}€</span>
              </div>
            </div>
            <DialogFooter className="flex-col gap-2 sm:flex-row">
              <Button variant="outline" onClick={() => setShowCart(false)} className="w-full sm:w-auto">
                Continuer mes achats
              </Button>
              <Button onClick={handleCheckout} className="w-full sm:w-auto">
                Valider la commande
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
