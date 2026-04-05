import { useState, type ChangeEvent } from "react"
import { MapPin, CreditCard, Package, ArrowLeft, CheckCircle } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { useCart } from "@/hooks/useCart"
import { formatPrice } from "@/hooks/useProducts"
import { sdk } from "@/lib/medusa"

interface CheckoutPageProps {
  onNavigate: (page: string) => void
}

interface ShippingForm {
  first_name: string
  last_name: string
  email: string
  phone: string
  address_1: string
  city: string
  postal_code: string
  country_code: string
}

export function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const { cart, clearCart, total } = useCart()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isOrdered, setIsOrdered] = useState(false)
  const [form, setForm] = useState<ShippingForm>({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address_1: "",
    city: "",
    postal_code: "",
    country_code: "fr",
  })

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const validate = () => {
    const required: (keyof ShippingForm)[] = ["first_name", "last_name", "email", "address_1", "city", "postal_code"]
    for (const field of required) {
      if (!form[field].trim()) {
        toast.error("Veuillez remplir tous les champs obligatoires")
        return false
      }
    }
    if (!form.email.includes("@")) {
      toast.error("Adresse email invalide")
      return false
    }
    return true
  }

  const handleSubmit = async () => {
    if (!cart || !validate()) return
    setIsSubmitting(true)

    try {
      // Étape 1 : Mettre à jour l'adresse de livraison
      await sdk.store.cart.update(cart.id, {
        email: form.email,
        shipping_address: {
          first_name: form.first_name,
          last_name: form.last_name,
          address_1: form.address_1,
          city: form.city,
          postal_code: form.postal_code,
          country_code: form.country_code,
          phone: form.phone,
        },
      })

      // Étape 2 : Récupérer les méthodes de livraison disponibles
      const { shipping_options } = await sdk.store.fulfillment.listCartOptions({ cart_id: cart.id })

      if (!shipping_options?.length) {
        toast.error("Livraison temporairement indisponible. Contactez Sylvain directement.")
        return
      }

      await sdk.store.cart.addShippingMethod(cart.id, {
        option_id: shipping_options[0].id,
      })

      // Étape 3 : Initialiser la collection de paiement (paiement à la livraison)
      const { cart: updatedCart } = await sdk.store.cart.retrieve(cart.id)
      await sdk.store.payment.initiatePaymentSession(updatedCart, {
        provider_id: "pp_system_default",
      })

      // Étape 4 : Compléter le panier (créer la commande)
      await sdk.store.cart.complete(cart.id)

      clearCart()
      setIsOrdered(true)
      toast.success("🎉 Commande passée avec succès !")
    } catch (error) {
      console.error("Checkout error:", error)
      toast.error("Une erreur est survenue. Réessayez ou contactez Sylvain.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isOrdered) {
    return (
      <div className="min-h-screen py-16 px-4 flex items-center justify-center">
        <div className="text-center space-y-6 max-w-md">
          <CheckCircle size={96} weight="duotone" className="text-primary mx-auto" />
          <h1 className="text-3xl font-bold text-foreground">Commande confirmée !</h1>
          <p className="text-muted-foreground text-lg">
            Merci pour votre commande. Sylvain vous livrera à vélo très bientôt 🚲
          </p>
          <p className="text-sm text-muted-foreground">
            Un email de confirmation vous a été envoyé à <strong>{form.email}</strong>
          </p>
          <Button size="lg" onClick={() => onNavigate("home")}>
            Retour à l'accueil
          </Button>
        </div>
      </div>
    )
  }

  if (!cart?.items?.length) {
    return (
      <div className="min-h-screen py-16 px-4 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Package size={64} weight="duotone" className="text-muted-foreground mx-auto" />
          <h2 className="text-2xl font-bold">Votre panier est vide</h2>
          <Button onClick={() => onNavigate("shop")}>Voir la boutique</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-5xl">
        <button
          onClick={() => onNavigate("shop")}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          Retour à la boutique
        </button>

        <h1 className="text-3xl font-bold mb-8">Finaliser la commande</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Formulaire livraison */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin size={20} className="text-primary" />
                  Adresse de livraison
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="first_name">Prénom *</Label>
                    <Input id="first_name" name="first_name" value={form.first_name} onChange={handleChange} placeholder="Jean" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="last_name">Nom *</Label>
                    <Input id="last_name" name="last_name" value={form.last_name} onChange={handleChange} placeholder="Dupont" />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="jean@exemple.fr" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Téléphone</Label>
                  <Input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="06 12 34 56 78" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="address_1">Adresse *</Label>
                  <Input id="address_1" name="address_1" value={form.address_1} onChange={handleChange} placeholder="12 rue des Brasseurs" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="postal_code">Code postal *</Label>
                    <Input id="postal_code" name="postal_code" value={form.postal_code} onChange={handleChange} placeholder="59000" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="city">Ville *</Label>
                    <Input id="city" name="city" value={form.city} onChange={handleChange} placeholder="Lille" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard size={20} className="text-primary" />
                  Paiement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 rounded-md p-4 text-sm text-muted-foreground text-center">
                  🚲 Paiement à la livraison — Sylvain vous contactera pour confirmer les détails
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Résumé commande */}
          <div>
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Récapitulatif</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cart.items?.map((item) => (
                  <div key={item.id} className="flex justify-between items-start text-sm">
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-muted-foreground">× {item.quantity}</p>
                    </div>
                    <p className="font-semibold">{formatPrice(item.total)}</p>
                  </div>
                ))}

                <Separator />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sous-total</span>
                    <span>{formatPrice(cart.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Livraison</span>
                    <span className="text-primary font-medium">Gratuite 🚲</span>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(total)}</span>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Envoi en cours…" : "Passer la commande"}
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  Zone de livraison : Lille et environs
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
