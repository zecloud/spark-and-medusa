export interface PicnicKit {
  id: string
  name: string
  description: string
  price: number
  image: string
  items: string[]
  inStock: boolean
}

export interface CartItem {
  kitId: string
  quantity: number
}

export interface Event {
  id: string
  title: string
  date: string
  location: string
  description: string
  image: string
}

export interface Testimonial {
  id: string
  eventId: string
  author: string
  content: string
  date: string
}

export interface ContactFormData {
  name: string
  email: string
  message: string
}
