import { Bicycle, BeerBottle, Package, MapPin } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface HomePageProps {
  onNavigate: (page: string) => void
}

export function HomePage({ onNavigate }: HomePageProps) {
  const features = [
    {
      icon: Bicycle,
      title: 'Livraison à vélo',
      description: 'Éco-responsable et rapide, nos vélos sillonnent la ville pour vous apporter le meilleur',
    },
    {
      icon: BeerBottle,
      title: 'Bières artisanales',
      description: 'Une sélection de bières locales et savoureuses, choisies avec soin',
    },
    {
      icon: Package,
      title: 'Kits pique-nique',
      description: 'Des combinaisons parfaites de bières et tartinables pour vos moments conviviaux',
    },
    {
      icon: MapPin,
      title: 'Service local',
      description: 'Au cœur de votre quartier, nous soutenons les producteurs locaux',
    },
  ]

  return (
    <div className="min-h-screen">
      <section className="relative bg-pattern py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-5xl md:text-6xl font-bold text-primary leading-tight">
                La Bonne Pioche
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Sylvain vous livre à vélo les meilleures bières artisanales et tartinables de la région. 
                Profitez de nos kits pique-nique pour des moments gourmands et conviviaux.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <Button 
                  size="lg" 
                  className="bg-accent text-accent-foreground hover:opacity-90"
                  onClick={() => onNavigate('shop')}
                >
                  Découvrir nos kits
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  onClick={() => onNavigate('contact')}
                >
                  Nous contacter
                </Button>
              </div>
            </div>
            <div className="relative h-80 md:h-96 rounded-lg bg-primary/10 flex items-center justify-center">
              <Bicycle size={128} weight="duotone" className="text-primary" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-foreground">
            Pourquoi choisir La Bonne Pioche ?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow duration-300">
                <feature.icon size={48} weight="duotone" className="text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-muted/50">
        <div className="container mx-auto max-w-4xl text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">
            Prêt pour un pique-nique gourmand ?
          </h2>
          <p className="text-lg text-muted-foreground">
            Découvrez nos kits soigneusement composés pour vos moments de convivialité.
          </p>
          <Button 
            size="lg" 
            className="bg-primary text-primary-foreground hover:opacity-90"
            onClick={() => onNavigate('shop')}
          >
            Voir la boutique
          </Button>
        </div>
      </section>
    </div>
  )
}
