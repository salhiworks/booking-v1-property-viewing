import type { BusinessHour, BusinessSettings, Service } from '../types'

const now = new Date().toISOString()

export const DEMO_SERVICES: Service[] = [
  {
    id: 'demo-apartment',
    name: 'Apartment Viewing',
    description:
      'A guided 30-minute walk-through of a city apartment with your dedicated property advisor.',
    duration_minutes: 30,
    price: 0,
    is_active: true,
    created_at: now,
  },
  {
    id: 'demo-house',
    name: 'House Viewing',
    description:
      'A relaxed 45-minute tour of a family home, with time to walk the block and inspect the structure.',
    duration_minutes: 45,
    price: 0,
    is_active: true,
    created_at: now,
  },
  {
    id: 'demo-luxury',
    name: 'Luxury Property Viewing',
    description:
      'A private 60-minute viewing of a premium listing — penthouse, townhouse, or estate home.',
    duration_minutes: 60,
    price: 150,
    is_active: true,
    created_at: now,
  },
  {
    id: 'demo-rental',
    name: 'Rental Property Viewing',
    description:
      'A practical 30-minute visit to a rental unit, focused on layout, light, and condition.',
    duration_minutes: 30,
    price: 0,
    is_active: true,
    created_at: now,
  },
  {
    id: 'demo-investment',
    name: 'Investment Property Viewing',
    description:
      'A 60-minute investor-focused walk-through with floor plan, condition, and area context.',
    duration_minutes: 60,
    price: 200,
    is_active: true,
    created_at: now,
  },
  {
    id: 'demo-virtual',
    name: 'Virtual Property Tour',
    description:
      'A live 30-minute video tour, hosted by an advisor walking the property with you remotely.',
    duration_minutes: 30,
    price: 0,
    is_active: true,
    created_at: now,
  },
]

export const DEMO_SETTINGS: BusinessSettings = {
  id: 'demo',
  business_name: 'Maison Estate',
  business_email: 'concierge@maisonestate.com',
  business_phone: '+1 (212) 555-0148',
  business_address: '142 West Broadway, New York, NY 10013',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  created_at: now,
}

// Open Mon–Sat 10:00–18:00, Sunday closed
export const DEMO_BUSINESS_HOURS: BusinessHour[] = Array.from({ length: 7 }, (_, i) => ({
  id: `demo-hours-${i}`,
  weekday: i,
  is_open: i !== 0,
  start_time: '10:00:00',
  end_time: '18:00:00',
}))
