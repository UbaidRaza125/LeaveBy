const KARACHI = { lat: 24.8607, lon: 67.0011 }

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return response.status(405).json({ error: 'Method not allowed' })
  }

  const query = request.query.q
  if (typeof query !== 'string' || query.trim().length < 3 || query.length > 120) {
    return response.status(400).json({ error: 'A location query between 3 and 120 characters is required' })
  }

  const url = new URL('https://photon.komoot.io/api/')
  url.searchParams.set('q', query.trim())
  url.searchParams.set('lat', String(KARACHI.lat))
  url.searchParams.set('lon', String(KARACHI.lon))
  url.searchParams.set('limit', '5')

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 8000)

  try {
    const upstream = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'LeaveBy/1.0 (+https://github.com/UbaidRaza125/LeaveBy)',
      },
      signal: controller.signal,
    })
    const body = await upstream.text()
    response.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json')
    if (upstream.ok) {
      response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
    }
    return response.status(upstream.status).send(body)
  } catch {
    if (controller.signal.aborted) {
      return response.status(504).json({ error: 'Location search provider timed out' })
    }
    return response.status(502).json({ error: 'Location search provider is unavailable' })
  } finally {
    clearTimeout(timeoutId)
  }
}
