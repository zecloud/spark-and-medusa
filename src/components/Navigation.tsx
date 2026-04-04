import { useState } from 'react'
import { Bicycle, ShoppingCart, Calendar, Envelope, List, X } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface NavigationProps {
  currentPage: string
  onPageChange: (page: string) => void
  cartCount: number
}

export function Navigation({ currentPage, onPageChange, cartCount }: NavigationProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const navItems = [
    { id: 'home', label: 'Accueil', icon: null },
    { id: 'shop', label: 'Boutique', icon: ShoppingCart },
    { id: 'events', label: 'Événements', icon: Calendar },
    { id: 'contact', label: 'Contact', icon: Envelope },
  ]

  return (
    <nav className="sticky top-0 z-50 bg-card border-b border-border shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <button
            onClick={() => onPageChange('home')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <Bicycle size={32} weight="duotone" className="text-primary" />
            <span className="text-xl font-bold text-primary">La Bonne Pioche</span>
          </button>

          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
                  currentPage === item.id
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted text-foreground'
                }`}
              >
                {item.icon && <item.icon size={20} />}
                <span className="font-medium">{item.label}</span>
                {item.id === 'shop' && cartCount > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {cartCount}
                  </Badge>
                )}
              </button>
            ))}
            <Button
              variant={cartCount > 0 ? 'default' : 'ghost'}
              size="sm"
              className="relative"
              onClick={() => onPageChange('checkout')}
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <Badge
                  variant="secondary"
                  className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {cartCount}
                </Badge>
              )}
            </Button>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <Button
              variant={cartCount > 0 ? 'default' : 'ghost'}
              size="sm"
              className="relative"
              onClick={() => onPageChange('checkout')}
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <Badge
                  variant="secondary"
                  className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {cartCount}
                </Badge>
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <List size={24} />}
            </Button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onPageChange(item.id)
                  setIsMenuOpen(false)
                }}
                className={`flex items-center gap-2 w-full px-3 py-2 rounded-md transition-colors ${
                  currentPage === item.id
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted text-foreground'
                }`}
              >
                {item.icon && <item.icon size={20} />}
                <span className="font-medium">{item.label}</span>
                {item.id === 'shop' && cartCount > 0 && (
                  <Badge variant="secondary" className="ml-auto">
                    {cartCount}
                  </Badge>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
