import express from 'express'
import cors from 'cors'

const app = express()
const port = process.env.PORT || 5050

app.use(cors())
app.use(express.json())

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search'
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.nchc.org.tw/api/interpreter',
]
const CACHE_TTL_MS = 5 * 60 * 1000
const cache = new Map()
const geocodeCache = new Map()

async function geocodeRegion(region) {
  const cacheKey = region.toLowerCase()
  const cached = geocodeCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value
  }

  const url = new URL(NOMINATIM_URL)
  url.searchParams.set('format', 'json')
  url.searchParams.set('q', region)
  url.searchParams.set('limit', '1')

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'where-to-eat-app/1.0 (local dev)',
    },
  })

  if (!response.ok) {
    throw new Error(`Nominatim error: ${response.status}`)
  }

  const results = await response.json()
  if (!results.length) {
    throw new Error('Region not found')
  }

  const result = {
    lat: Number(results[0].lat),
    lon: Number(results[0].lon),
    displayName: results[0].display_name,
  }

  geocodeCache.set(cacheKey, { value: result, expiresAt: Date.now() + CACHE_TTL_MS })
  return result
}

function buildOverpassQuery(tagKey, tagValue, center, radiusMeters) {
  return `
    [out:json][timeout:15];
    (
      node["${tagKey}"="${tagValue}"](around:${radiusMeters},${center.lat},${center.lon});
      way["${tagKey}"="${tagValue}"](around:${radiusMeters},${center.lat},${center.lon});
      relation["${tagKey}"="${tagValue}"](around:${radiusMeters},${center.lat},${center.lon});
    );
    out center 20;
  `
}

function formatAddress(tags = {}) {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:city'],
    tags['addr:state'],
    tags['addr:postcode'],
  ].filter(Boolean)

  return parts.length ? parts.join(' ') : tags['addr:full'] || tags['name'] || ''
}

function normalizeOverpassElement(element) {
  const tags = element.tags || {}
  const lat = element.lat ?? element.center?.lat
  const lon = element.lon ?? element.center?.lon
  return {
    place_id: `${element.type}-${element.id}`,
    name: tags.name || 'Unnamed place',
    rating: null,
    user_ratings_total: null,
    vicinity: tags['addr:city'] || tags['addr:suburb'] || tags['addr:town'] || '',
    formatted_address: formatAddress(tags),
    lat: typeof lat === 'number' ? lat : null,
    lon: typeof lon === 'number' ? lon : null,
    tags,
  }
}

function normalizeNominatimResult(result) {
  const address = result.address || {}
  const tags = result.extratags || {}
  return {
    place_id: `nominatim-${result.place_id}`,
    name: result.name || result.display_name?.split(',')[0] || 'Unnamed place',
    rating: null,
    user_ratings_total: null,
    vicinity: address.city || address.town || address.village || address.suburb || '',
    formatted_address: result.display_name || '',
    lat: result.lat ? Number(result.lat) : null,
    lon: result.lon ? Number(result.lon) : null,
    tags,
  }
}

async function fetchNominatimPlaces(query) {
  const url = new URL(NOMINATIM_URL)
  url.searchParams.set('format', 'json')
  url.searchParams.set('q', query)
  url.searchParams.set('limit', '20')
  url.searchParams.set('addressdetails', '1')
  url.searchParams.set('extratags', '1')

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'where-to-eat-app/1.0 (local dev)',
    },
  })

  if (!response.ok) {
    throw new Error(`Nominatim error: ${response.status}`)
  }

  const results = await response.json()
  return results.map(normalizeNominatimResult)
}

async function fetchOverpass(query) {
  let lastError = null
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 12000)

      const response = await fetch(endpoint, {
        method: 'POST',
        body: query,
        headers: {
          'Content-Type': 'text/plain',
          'User-Agent': 'where-to-eat-app/1.0 (local dev)',
        },
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error(`Overpass error: ${response.status}`)
      }

      return response.json()
    } catch (error) {
      lastError = error
    }
  }

  throw lastError ?? new Error('Overpass request failed')
}

async function fetchPlacesByTag(region, tagKey, tagValue) {
  const cacheKey = `${tagKey}:${tagValue}:${region}`.toLowerCase()
  const cached = cache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value
  }

  let result = null
  try {
    const center = await geocodeRegion(region)
    const radiusMeters = 5000
    const query = buildOverpassQuery(tagKey, tagValue, center, radiusMeters)

    const data = await fetchOverpass(query)
    const elements = data.elements || []
    result = {
      region: center.displayName,
      results: elements.map(normalizeOverpassElement),
    }
  } catch (error) {
    const fallback = await fetchNominatimPlaces(`${tagValue} in ${region}`)
    result = {
      region,
      results: fallback,
    }
  }

  cache.set(cacheKey, { value: result, expiresAt: Date.now() + CACHE_TTL_MS })
  return result
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.get('/api/restaurants', async (req, res) => {
  const region = (req.query.region ?? '').toString().trim()
  if (!region) {
    res.status(400).json({ error: 'Missing region query parameter' })
    return
  }

  try {
    const data = await fetchPlacesByTag(region, 'amenity', 'restaurant')
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: String(error) })
  }
})

app.get('/api/hotels', async (req, res) => {
  const region = (req.query.region ?? '').toString().trim()
  if (!region) {
    res.status(400).json({ error: 'Missing region query parameter' })
    return
  }

  try {
    const data = await fetchPlacesByTag(region, 'tourism', 'hotel')
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: String(error) })
  }
})

app.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`)
})
