import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Toaster } from 'sonner'
import { AgeVerification } from '@/components/AgeVerification'
import { Navigation } from '@/components/Navigation'
import { HomePage } from '@/components/pages/HomePage'
import { ShopPage } from '@/components/pages/ShopPage'
import { EventsPage } from '@/components/pages/EventsPage'
import { ContactPage } from '@/components/pages/ContactPage'
import type { PicnicKit, CartItem, Event, Testimonial, ContactFormData } from '@/lib/types'

function App() {
  const [isAgeVerified, setIsAgeVerified] = useKV<string>('age-verified', 'false')
  const [currentPage, setCurrentPage] = useState('home')
  const [cart, setCart] = useKV<CartItem[]>('cart', [])
  const [kits] = useKV<PicnicKit[]>('kits', [])
  const [events] = useKV<Event[]>('events', [])
  const [testimonials, setTestimonials] = useKV<Testimonial[]>('testimonials', [])
  const [contacts, setContacts] = useKV<ContactFormData[]>('contacts', [])

  const cartItemCount = (cart || []).reduce((sum, item) => sum + item.quantity, 0)

  const handleAddTestimonial = (testimonial: Omit<Testimonial, 'id' | 'date'>) => {
    const newTestimonial: Testimonial = {
      ...testimonial,
      id: `testimonial-${Date.now()}`,
      date: new Date().toISOString(),
    }
    setTestimonials((current) => [...(current || []), newTestimonial])
  }

  const handleContactSubmit = (data: ContactFormData) => {
    setContacts((current) => [...(current || []), data])
  }

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [currentPage])

  if (isAgeVerified !== 'true') {
    return <AgeVerification onVerified={() => setIsAgeVerified('true')} />
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation 
        currentPage={currentPage} 
        onPageChange={setCurrentPage}
        cartCount={cartItemCount}
      />
      
      {currentPage === 'home' && <HomePage onNavigate={setCurrentPage} />}
      {currentPage === 'shop' && (
        <ShopPage 
          kits={kits || []} 
          cart={cart || []} 
          onUpdateCart={setCart} 
        />
      )}
      {currentPage === 'events' && (
        <EventsPage 
          events={events || []} 
          testimonials={testimonials || []}
          onAddTestimonial={handleAddTestimonial}
        />
      )}
      {currentPage === 'contact' && (
        <ContactPage onSubmit={handleContactSubmit} />
      )}

      <footer className="bg-muted/30 border-t border-border mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-sm text-muted-foreground">
            <p className="font-semibold mb-2">© 2024 La Bonne Pioche - Tous droits réservés</p>
            <p>Livraison éco-responsable à vélo de bières artisanales et tartinables</p>
          </div>
        </div>
      </footer>

      <Toaster position="bottom-right" richColors />
    </div>
  )
}

export default App
