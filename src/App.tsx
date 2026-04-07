import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Toaster } from 'sonner'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AgeVerification } from '@/components/AgeVerification'
import { Navigation } from '@/components/Navigation'
import { HomePage } from '@/components/pages/HomePage'
import { ShopPage } from '@/components/pages/ShopPage'
import { EventsPage } from '@/components/pages/EventsPage'
import { ContactPage } from '@/components/pages/ContactPage'
import { CheckoutPage } from '@/components/pages/CheckoutPage'
import { useCart } from '@/hooks/useCart'
import type { Event, Testimonial, ContactFormData } from '@/lib/types'

const queryClient = new QueryClient()

const AGE_COOKIE = 'age_verified'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365 // 1 an

function getCookie(name: string): string | null {
  const cookies = document.cookie.split(';')

  for (const cookie of cookies) {
    const trimmedCookie = cookie.trim()
    const separatorIndex = trimmedCookie.indexOf('=')

    if (separatorIndex === -1) {
      continue
    }

    const cookieName = trimmedCookie.slice(0, separatorIndex)
    if (cookieName !== name) {
      continue
    }

    const cookieValue = trimmedCookie.slice(separatorIndex + 1)
    return decodeURIComponent(cookieValue)
  }

  return null
}

function setCookie(name: string, value: string) {
  const attributes = [`max-age=${COOKIE_MAX_AGE}`, 'path=/', 'SameSite=Lax']

  if (window.location.protocol === 'https:') {
    attributes.push('Secure')
  }

  document.cookie = `${name}=${encodeURIComponent(value)}; ${attributes.join('; ')}`
}

function AppContent() {
  const [isAgeVerified, setIsAgeVerified] = useState(() => getCookie(AGE_COOKIE) === 'true')
  const [currentPage, setCurrentPage] = useState('home')
  const [events] = useKV<Event[]>('events', [])
  const [testimonials, setTestimonials] = useKV<Testimonial[]>('testimonials', [])
  const [contacts, setContacts] = useKV<ContactFormData[]>('contacts', [])

  const { itemCount } = useCart()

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

  if (!isAgeVerified) {
    return <AgeVerification onVerified={() => { setCookie(AGE_COOKIE, 'true'); setIsAgeVerified(true) }} />
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        cartCount={itemCount}
      />

      {currentPage === 'home' && <HomePage onNavigate={setCurrentPage} />}
      {currentPage === 'shop' && <ShopPage onNavigate={setCurrentPage} />}
      {currentPage === 'checkout' && <CheckoutPage onNavigate={setCurrentPage} />}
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

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  )
}

export default App
