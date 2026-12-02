import type { CampusLocation } from '~/types/contact'

/** Digits only, strip leading 0 for wa.me (ID numbers). */
export function whatsappHref(number: string | null | undefined): string | null {
  if (!number) return null
  const cleaned = number.replace(/\D/g, '').replace(/^0+/, '62')
  if (cleaned.length < 8) return null
  return `https://wa.me/${cleaned}`
}

export function telHref(phone: string | null | undefined): string | null {
  if (!phone) return null
  const cleaned = phone.replace(/[^\d+]/g, '')
  return cleaned ? `tel:${cleaned}` : null
}

export function fullAddress(location: Pick<CampusLocation, 'address' | 'city' | 'province' | 'postal_code'>): string {
  return [
    location.address,
    location.city,
    location.province,
    location.postal_code
  ].filter(Boolean).join(', ')
}

type MapsLocation = Pick<
  CampusLocation,
  'address' | 'city' | 'province' | 'postal_code' | 'latitude' | 'longitude' | 'name'
>

function mapsQuery(location: MapsLocation): string | null {
  const address = fullAddress(location)
  if (address) return address
  if (location.name) return location.name
  if (location.latitude != null && location.longitude != null) {
    return `${location.latitude},${location.longitude}`
  }
  return null
}

/**
 * Prefer alamat lengkap via `daddr` (sama seperti tautan Google Maps yang benar),
 * jangan andalkan lat/lng API yang sering salah/offset.
 */
export function mapsDirectionsUrl(location: MapsLocation): string | null {
  const query = mapsQuery(location)
  if (!query) return null
  return `https://www.google.com/maps?daddr=${encodeURIComponent(query)}`
}

/** Embed iframe dari alamat/nama — lebih akurat daripada map_embed_url CMS yang sering salah. */
export function mapsEmbedUrl(location: MapsLocation): string | null {
  const query = mapsQuery(location)
  if (!query) return null
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&hl=id&output=embed`
}
