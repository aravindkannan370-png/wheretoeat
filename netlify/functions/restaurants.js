const https = require('https')

function httpsGet(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = ''
      res.on('data', (chunk) => (data += chunk))
      res.on('end', () => {
        try {
          resolve(JSON.parse(data))
        } catch (e) {
          reject(e)
        }
      })
    }).on('error', reject)
  })
}

async function geocodeRegion(region) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(region)}&format=json&limit=1`
  const results = await httpsGet(url)
  if (!results || results.length === 0) throw new Error('Region not found')
  return { lat: parseFloat(results[0].lat), lon: parseFloat(results[0].lon) }
}

async function fetchOverpass(lat, lon, radius, query) {
  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass.openstreetmap.fr/api/interpreter'
  ]
  
  const overpassQuery = `[out:json][timeout:25];(node["amenity"="${query}"](around:${radius},${lat},${lon});way["amenity"="${query}"](around:${radius},${lat},${lon});relation["amenity"="${query}"](around:${radius},${lat},${lon}););out center;`
  
  for (const endpoint of endpoints) {
    try {
      const url = `${endpoint}?data=${encodeURIComponent(overpassQuery)}`
      const data = await httpsGet(url)
      return data.elements || []
    } catch (err) {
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
    vicinity: el.tags?.['addr:street'] || el.tags?.['addr:city'] || '',
    formatted_address: [el.tags?.['addr:street'], el.tags?.['addr:city'], el.tags?.['addr:postcode']].filter(Boolean).join(', '),
    lat,
    lon,
    tags: el.tags || {}
  }
}

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  }
  
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' }
  }
  
  try {
    const region = event.queryStringParameters?.region || 'Kochi, Kerala'
    const coords = await geocodeRegion(region)
    const elements = await fetchOverpass(coords.lat, coords.lon, 5000, 'restaurant')
    const results = elements.map(normalizeOverpassElement).slice(0, 20)
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ results })
    }
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    }
  }
}
