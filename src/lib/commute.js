const KARACHI = { lat: 24.8607, lng: 67.0011 }
const TIME_ZONE = 'Asia/Karachi'

export const VEHICLES = [
  { id: 'bike', label: 'Bike', icon: 'bike', timeFactor: 0.9, baseFare: 45, perKm: 32, minimumFare: 80 },
  { id: 'rickshaw', label: 'Rickshaw', icon: 'rickshaw', timeFactor: 1.1, baseFare: 70, perKm: 45, minimumFare: 140 },
  { id: 'bus', label: 'Bus', icon: 'bus', timeFactor: 1.65, baseFare: 50, perKm: 6, minimumFare: 50 },
  { id: 'car', label: 'Car / Ride-hailing', icon: 'car', timeFactor: 1, baseFare: 120, perKm: 55, minimumFare: 250 },
]

export async function searchPhoton(query, signal) {
  const photonEndpoint = import.meta.env.PROD ? '/api/photon' : 'https://photon.komoot.io/api/'
  const url = new URL(photonEndpoint, window.location.origin)
  url.searchParams.set('q', query)
  url.searchParams.set('lat', String(KARACHI.lat))
  url.searchParams.set('lon', String(KARACHI.lng))
  url.searchParams.set('limit', '5')

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 10000)
  const abortRequest = () => controller.abort()
  signal?.addEventListener('abort', abortRequest, { once: true })

  let response
  try {
    response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } })
  } catch (error) {
    if (signal?.aborted) throw error
    if (controller.signal.aborted) throw new Error('Location search timed out. Please try again.', { cause: error })
    if (error.name === 'AbortError') throw error
    throw new Error('Location search is unavailable. Check your connection and try again.', { cause: error })
  } finally {
    clearTimeout(timeoutId)
    signal?.removeEventListener('abort', abortRequest)
  }

  if (!response.ok) {
    throw new Error(`Location search failed (${response.status}). Please try again.`)
  }

  const payload = await response.json()
  return (payload.features || []).flatMap((feature) => {
    const [lng, lat] = feature.geometry?.coordinates || []
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return []

    const props = feature.properties || {}
    const title = props.name || props.street || props.locality || props.city
    if (!title) return []

    const detail = [props.district, props.city, props.state]
      .filter((part, index, list) => part && part !== title && list.indexOf(part) === index)
      .join(', ')

    return [{
      id: `${lng},${lat}`,
      label: title,
      detail,
      address: [title, detail].filter(Boolean).join(', '),
      lat,
      lng,
    }]
  })
}

export async function fetchOsrmRoute(from, to) {
  const coordinates = `${from.lng},${from.lat};${to.lng},${to.lat}`
  const url = `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=false`
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 12000)

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) throw new Error(`Route service returned ${response.status}.`)

    const payload = await response.json()
    const route = payload.routes?.[0]
    if (payload.code !== 'Ok' || !route || !Number.isFinite(route.distance) || !Number.isFinite(route.duration)) {
      throw new Error('No drivable route was found for these locations.')
    }

    return {
      distanceKm: route.distance / 1000,
      baseMinutes: route.duration / 60,
    }
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error('Route lookup timed out. Please try again.', { cause: error })
    }
    if (error instanceof TypeError) {
      throw new Error('Could not reach the route service. Check your connection and retry.', { cause: error })
    }
    throw error
  } finally {
    clearTimeout(timeoutId)
  }
}

export function getPeakPeriod(arrivalDate) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(arrivalDate)
  const hour = Number(parts.find((part) => part.type === 'hour')?.value)
  const minute = Number(parts.find((part) => part.type === 'minute')?.value)
  const minutes = hour * 60 + minute

  if (minutes >= 450 && minutes < 630) return { label: 'Morning peak', multiplier: 1.25 }
  if (minutes >= 1020 && minutes < 1230) return { label: 'Evening peak', multiplier: 1.4 }
  return { label: 'Off-peak', multiplier: 1 }
}

export function calculateRideOptions(route, arrivalInput, bufferMinutes) {
  const arrival = parseKarachiInput(arrivalInput)
  if (!Number.isFinite(arrival.getTime())) throw new Error('Choose a valid arrival time.')

  const buffer = Math.max(0, Number(bufferMinutes) || 0)
  const peak = getPeakPeriod(arrival)

  return VEHICLES.map((vehicle) => {
    const usualMinutes = Math.max(1, Math.ceil(route.baseMinutes * vehicle.timeFactor))
    const travelMinutes = Math.max(1, Math.ceil(usualMinutes * peak.multiplier))
    const trafficDelayMins = Math.max(0, travelMinutes - usualMinutes)
    const fareEstimate = vehicle.baseFare + route.distanceKm * vehicle.perKm
    const fare = Math.max(vehicle.minimumFare, Math.ceil(fareEstimate / 10) * 10)
    const leaveBy = new Date(arrival.getTime() - (travelMinutes + buffer) * 60_000)

    return {
      ...vehicle,
      fare,
      travelMinutes,
      trafficDelayMins,
      bufferMinutes: buffer,
      leaveBy,
      peak,
    }
  })
}

export function parseKarachiInput(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value || '')
  if (!match) return new Date(Number.NaN)
  const [, year, month, day, hour, minute] = match.map(Number)
  return new Date(Date.UTC(year, month - 1, day, hour - 5, minute))
}

export function formatKarachiInput(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`
}

export function defaultArrivalInput() {
  return formatKarachiInput(new Date(Date.now() + 60 * 60_000))
}

export function formatKarachiTime(date) {
  const value = asDate(date)
  return new Intl.DateTimeFormat('en-PK', {
    timeZone: TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(value)
}

export function formatKarachiDateTime(date) {
  const value = asDate(date)
  return new Intl.DateTimeFormat('en-PK', {
    timeZone: TIME_ZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(value)
}

function asDate(value) {
  if (value instanceof Date) return value
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return parseKarachiInput(value)
  }
  return new Date(value)
}

export function formatRelativeTime(value) {
  const elapsed = Math.max(0, Date.now() - new Date(value).getTime())
  const minutes = Math.floor(elapsed / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}
