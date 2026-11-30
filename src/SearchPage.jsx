import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import cleanBusiness from './cleanBusiness.js'

const areas = [
  { name: 'Wallington', lat: 51.3614, lon: -0.1506 },
  { name: 'Carshalton', lat: 51.3683, lon: -0.1665 },
  { name: 'Sutton', lat: 51.3618, lon: -0.1945 },
  { name: 'Cheam', lat: 51.3577, lon: -0.2148 },
  { name: 'Banstead', lat: 51.3226, lon: -0.2050 },
  { name: 'Reigate', lat: 51.2373, lon: -0.2058 },
]

const types = [
  { label: 'Cafes', tag: '["amenity"="cafe"]' },
  { label: 'Restaurants', tag: '["amenity"="restaurant"]' },
  { label: 'Takeaways', tag: '["amenity"="fast_food"]' },
  { label: 'Pubs', tag: '["amenity"="pub"]' },
  { label: 'Hairdressers', tag: '["shop"="hairdresser"]' },
  { label: 'Beauty salons', tag: '["shop"="beauty"]' },
  { label: 'Gyms', tag: '["leisure"="fitness_centre"]' },
  { label: 'Florists', tag: '["shop"="florist"]' },
]

const websiteOptions = [
  { value: 'any', label: 'Any' },
  { value: 'no-site', label: 'No proper website' },
  { value: 'none', label: 'No website' },
  { value: 'social', label: 'Social media only' },
]

function SearchPage() {
  const [businesses, setBusinesses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const areaName = searchParams.get('area') || 'Wallington'
  const typeLabel = searchParams.get('type') || 'Cafes'
  const websiteFilter = searchParams.get('website') || 'any'

  useEffect(() => {
    const selectedArea = areas.find(item => item.name === areaName) || areas[0]
    const selectedType = types.find(item => item.label === typeLabel) || types[0]
    const controller = new AbortController()
    async function getBusinesses() {
      const query = '[out:json];nwr' + selectedType.tag + '(around:1000,' + selectedArea.lat + ',' + selectedArea.lon + ');out center;'
      const url = 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(query)

      try {
        const response = await fetch(url, { signal: controller.signal })

        if (!response.ok) {
          throw new Error("Couldn't load businesses. The map server might be busy, so try again in a minute.")
        }

        const data = await response.json()
        const cleaned = data.elements.map(cleanBusiness)
        setBusinesses(cleaned)
      } catch (err) {
        if (controller.signal.aborted) return
        setError(err.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    getBusinesses()
    return () => controller.abort()
  }, [areaName, typeLabel])

  function handleAreaChange(newArea) {
    setSearchParams({ area: newArea, type: typeLabel, website: websiteFilter })
    setLoading(true)
    setError('')
  }

  const shownBusinesses = businesses.filter(business => {
    if (websiteFilter === 'any') return true
    if (websiteFilter === 'no-site') return business.websiteStatus !== 'website'
    return business.websiteStatus === websiteFilter
  })

  function handleTypeChange(newType) {
    setSearchParams({ area: areaName, type: newType, website: websiteFilter })
    setLoading(true)
    setError('')
  }

  function handleWebsiteChange(newFilter) {
    setSearchParams({ area: areaName, type: typeLabel, website: newFilter })
  }

  return (
    <main>
      <h1>Prospect Finder</h1>
      <div className="filters">
        <label>
          Area
          <select value={areaName} onChange={event => handleAreaChange(event.target.value)}>
            {areas.map(area => (
              <option key={area.name} value={area.name}>{area.name}</option>
            ))}
          </select>
        </label>
        <label>
          Type
          <select value={typeLabel} onChange={event => handleTypeChange(event.target.value)}>
            {types.map(type => (
              <option key={type.label} value={type.label}>{type.label}</option>
            ))}
          </select>
        </label>

        <label>
          Website
          <select value={websiteFilter} onChange={event => handleWebsiteChange(event.target.value)}>
            {websiteOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p>Loading businesses...</p>}
      {error && <p>{error}</p>}
      {!loading && !error && (
        <>
          <p>{shownBusinesses.length} results</p>
          <ul>
            {shownBusinesses.map(business => (
              <li key={business.id}>
                <Link to={'/business/' + business.osmType + '/' + business.id}>
                  <strong>{business.name}</strong>
                </Link> {business.street}
                {business.websiteStatus === 'none' && <span className="badge">No website</span>}
                {business.websiteStatus === 'social' && <span className="badge">Social only</span>}
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}

export default SearchPage

