import { useState } from 'react'
import { Calendar, MapPin, User } from '@phosphor-icons/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import type { Event, Testimonial } from '@/lib/types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

interface EventsPageProps {
  events: Event[]
  testimonials: Testimonial[]
  onAddTestimonial: (testimonial: Omit<Testimonial, 'id' | 'date'>) => void
}

export function EventsPage({ events, testimonials, onAddTestimonial }: EventsPageProps) {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [showTestimonialForm, setShowTestimonialForm] = useState(false)
  const [formData, setFormData] = useState({ author: '', content: '' })

  const getEventTestimonials = (eventId: string) => {
    return testimonials.filter(t => t.eventId === eventId)
  }

  const handleSubmitTestimonial = () => {
    if (!formData.author || !formData.content || !selectedEvent) {
      toast.error('Veuillez remplir tous les champs')
      return
    }

    try {
      onAddTestimonial({
        eventId: selectedEvent.id,
        author: formData.author,
        content: formData.content,
      })
    } catch (error) {
      console.error("Impossible d’enregistrer le témoignage :", error)
      toast.error("Impossible d’enregistrer le témoignage sur cet appareil.")
      return
    }

    toast.success('Témoignage enregistré sur cet appareil.')
    setFormData({ author: '', content: '' })
    setShowTestimonialForm(false)
  }

  const formatEventDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'EEEE d MMMM yyyy', { locale: fr })
    } catch {
      return dateString
    }
  }

  return (
    <div className="min-h-screen py-16 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-12 text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            Événements & Agenda
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Rejoignez-nous lors de nos événements et découvrez l'univers de La Bonne Pioche
          </p>
        </div>

        <div className="grid gap-8">
          {events.length === 0 ? (
            <div className="rounded-lg border border-dashed py-16 text-center text-muted-foreground">
              <Calendar size={48} weight="duotone" className="mx-auto mb-4 opacity-40" />
              <p className="text-lg">Aucun événement à l’agenda pour le moment.</p>
              <p className="mt-2 text-sm">Revenez bientôt pour découvrir nos prochaines rencontres.</p>
            </div>
          ) : events.map((event) => {
            const eventTestimonials = getEventTestimonials(event.id)
            const isPast = new Date(event.date) < new Date()

            return (
              <Card key={event.id} className="overflow-hidden">
                <div className="md:flex">
                  <div className="md:w-1/3 h-64 md:h-auto bg-gradient-to-br from-accent/30 to-primary/30 flex items-center justify-center">
                    <Calendar size={96} weight="duotone" className="text-primary" />
                  </div>
                  <div className="md:w-2/3">
                    <CardHeader>
                      <div className="flex justify-between items-start mb-2">
                        <CardTitle className="text-2xl md:text-3xl">{event.title}</CardTitle>
                        {isPast && <Badge variant="secondary">Passé</Badge>}
                      </div>
                      <div className="flex flex-col gap-2 text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar size={20} />
                          <span className="capitalize">{formatEventDate(event.date)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin size={20} />
                          <span>{event.location}</span>
                        </div>
                      </div>
                      <CardDescription className="mt-4 text-base">
                        {event.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {eventTestimonials.length > 0 ? (
                        <div className="space-y-4">
                          <Separator />
                          <div>
                            <h4 className="font-semibold mb-3">Témoignages ({eventTestimonials.length})</h4>
                            <div className="space-y-3">
                              {eventTestimonials.slice(0, 2).map((testimonial) => (
                                <div key={testimonial.id} className="bg-muted/50 p-4 rounded-md">
                                  <div className="flex items-center gap-2 mb-2">
                                    <User size={16} />
                                    <span className="font-medium text-sm">{testimonial.author}</span>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{testimonial.content}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <p className="text-muted-foreground text-sm">
                            Aucun témoignage pour le moment
                          </p>
                        </div>
                      )}
                      <Button
                        variant="outline"
                        className="w-full mt-4"
                        onClick={() => {
                          setSelectedEvent(event)
                          setShowTestimonialForm(true)
                        }}
                      >
                        Partager mon expérience
                      </Button>
                    </CardContent>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>

        <Dialog open={showTestimonialForm} onOpenChange={setShowTestimonialForm}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-2xl">Partager votre expérience</DialogTitle>
              <DialogDescription>
                {selectedEvent?.title}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="author">Votre nom</Label>
                <Input
                  id="author"
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  placeholder="Jean Dupont"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="content">Votre témoignage</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Partagez votre expérience lors de cet événement..."
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowTestimonialForm(false)}>
                Annuler
              </Button>
              <Button onClick={handleSubmitTestimonial}>
                Envoyer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
