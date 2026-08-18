const https = require('https')

function httpsGet(url, options = {}) {
  return new Promise((resolve, reject) => {
    const requestOptions = {
      headers: {
        'User-Agent': 'WhereToEat/1.0 (restaurant finder app)',
        'Accept': 'application/json',
        ...(options.headers || {})
      }
    }

    https.get(url, requestOptions, (res) => {
      let data = ''

      res.on('data', (chunk) => {
        data += chunk
      })

      res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(
            new Error(
              `Request failed with status ${res.statusCode}: ${data.slice(0, 200)}`
            )
          )
          return
        }

        try {
          resolve(JSON.parse(data))
        } catch (e) {
          reject(
            new Error(
              `Invalid JSON response: ${data.slice(0, 200)}`
            )
          )
        }
      })
    })

    requestOptions.method = 'GET'
  })
}

async function geocodeRegion(region) {
  const url =
    `https://nominatim.openstreetmap.org/search` +
    `?q=${encodeURIComponent(region)}` +
    `&format=json` +
    `&limit=1`

  const results = await httpsGet(url)

  if (!results || results.length === 0) {
    throw new Error('Region not found')
  }

  return {
    lat: parseFloat(results[0].lat),
    lon: parseFloat(results[0].lon)
  }
}

async function fetchOverpass(lat, lon, radius, query) {
  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass.openstreetmap.fr/api/interpreter'
  ]

  const overpassQuery =
    `[out:json][timeout:25];` +
    `(node["amenity"="${query}"](around:${radius},${lat},${lon});` +
    `way["amenity"="${query}"](around:${radius},${lat},${lon});` +
    `relation["amenity"="${query}"](around:${radius},${lat},${lon}););` +
    `out center;`

  for (const endpoint of endpoints) {
    try {
      const url =
        `${endpoint}?data=${encodeURIComponent(overpassQuery)}`

      const data = await httpsGet(url)

      return data.elements || []
    } catch (err) {
      console.log(`Overpass endpoint failed: ${endpoint}`)
      console.log(err.message)
      continue
    }
  }

  throw new Error('All Overpass endpoints failed')
}

function normalizeOverpassElement(el) {
  const lat = el.lat || el.center?.lat || null
  const lon = el.lon || el.center?.lon || null

  return {
    place_id: `osm_${el.type}_${el.id}`,
    name: el.tags?.name || 'Unnamed',
    vicinity:
      el.tags?.['addr:street'] ||
      el.tags?.['addr:city'] ||
      '',
    formatted_address: [
      el.tags?.['addr:street'],
      el.tags?.['addr:city'],
      el.tags?.['addr:postcode']
    ]
      .filter(Boolean)
      .join(', '),
    lat,
    lon,
    tags: el.tags || {}
  }
}

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Content-Type': 'application/json'
  }

  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    }
  }

  try {
    const region =
      event.queryStringParameters?.region ||
      'Kochi, Kerala'

    console.log(`Searching restaurants in: ${region}`)

    const coords = await geocodeRegion(region)

    console.log(
      `Coordinates: ${coords.lat}, ${coords.lon}`
    )

    const elements = await fetchOverpass(
      coords.lat,
      coords.lon,
      5000,
      'restaurant'
    )

    const results = elements
      .map(normalizeOverpassElement)
      .filter((place) => place.name !== 'Unnamed')
      .slice(0, 20)

    console.log(`Found ${results.length} restaurants`)

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        region,
        results
      })
    }
  } catch (error) {
    console.error('Restaurant API error:', error)

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: error.message
      })
    }
  }
}