'use client'

import { useEffect, useRef, useState } from 'react'
import { Loader } from '@googlemaps/js-api-loader'
import { MapPin, Search, AlertCircle } from 'lucide-react'
import { Address, MALTA_CONSTANTS } from '@/types'
import { cn } from '@/lib/utils'

interface AddressInputProps {
  onAddressSelect: (address: Address) => void
  className?: string
  placeholder?: string
  disabled?: boolean
}

export default function AddressInput({
  onAddressSelect,
  className,
  placeholder = "Enter your address in Malta...",
  disabled = false
}: AddressInputProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [inputValue, setInputValue] = useState('')
  const [isGoogleMapsLoaded, setIsGoogleMapsLoaded] = useState(false)
  
  const inputRef = useRef<HTMLInputElement>(null)
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<google.maps.Map | null>(null)
  const markerRef = useRef<google.maps.Marker | null>(null)

  useEffect(() => {
    initializeGoogleMaps()
  }, [])

  const initializeGoogleMaps = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
      if (!apiKey) {
        throw new Error('Google Maps API key not found. Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your environment variables.')
      }

      const loader = new Loader({
        apiKey,
        version: 'weekly',
        libraries: ['places', 'geometry']
      })

      await loader.load()
      setIsGoogleMapsLoaded(true)
      initializeAutocomplete()
      initializeMap()

    } catch (error) {
      console.error('Error loading Google Maps:', error)
      setError('Failed to load Google Maps. Please check your API key.')
    } finally {
      setIsLoading(false)
    }
  }

  const initializeMap = () => {
    if (!mapRef.current || !window.google) return

    const map = new google.maps.Map(mapRef.current, {
      center: MALTA_CONSTANTS.CENTER,
      zoom: 10,
      mapTypeId: google.maps.MapTypeId.SATELLITE,
      styles: [
        {
          featureType: 'poi',
          stylers: [{ visibility: 'off' }]
        }
      ],
      restriction: {
        latLngBounds: new google.maps.LatLngBounds(
          new google.maps.LatLng(MALTA_CONSTANTS.BOUNDS.SOUTH, MALTA_CONSTANTS.BOUNDS.WEST),
          new google.maps.LatLng(MALTA_CONSTANTS.BOUNDS.NORTH, MALTA_CONSTANTS.BOUNDS.EAST)
        )
      },
      disableDefaultUI: false,
      zoomControl: true,
      streetViewControl: false,
      fullscreenControl: false
    })

    mapInstanceRef.current = map
  }

  const initializeAutocomplete = () => {
    if (!inputRef.current || !window.google) return

    const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
      componentRestrictions: { country: 'mt' },
      fields: ['place_id', 'formatted_address', 'geometry', 'address_components'],
      types: ['address']
    })

    // Bias results to Malta
    const maltaBounds = new google.maps.LatLngBounds(
      new google.maps.LatLng(MALTA_CONSTANTS.BOUNDS.SOUTH, MALTA_CONSTANTS.BOUNDS.WEST),
      new google.maps.LatLng(MALTA_CONSTANTS.BOUNDS.NORTH, MALTA_CONSTANTS.BOUNDS.EAST)
    )
    autocomplete.setBounds(maltaBounds)

    autocompleteRef.current = autocomplete

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace()
      if (place.geometry && place.geometry.location) {
        handlePlaceSelection(place)
      }
    })
  }

  const handlePlaceSelection = (place: google.maps.places.PlaceResult) => {
    if (!place.geometry?.location) return

    const lat = place.geometry.location.lat()
    const lng = place.geometry.location.lng()

    // Validate that the location is in Malta
    if (lat < MALTA_CONSTANTS.BOUNDS.SOUTH || 
        lat > MALTA_CONSTANTS.BOUNDS.NORTH ||
        lng < MALTA_CONSTANTS.BOUNDS.WEST ||
        lng > MALTA_CONSTANTS.BOUNDS.EAST) {
      setError('Please select an address within Malta.')
      return
    }

    setError(null)
    setInputValue(place.formatted_address || '')

    // Extract address components
    const components: Address['components'] = {}
    if (place.address_components) {
      place.address_components.forEach(component => {
        const types = component.types
        if (types.includes('street_number')) {
          components.street_number = component.long_name
        }
        if (types.includes('route')) {
          components.route = component.long_name
        }
        if (types.includes('locality')) {
          components.locality = component.long_name
        }
        if (types.includes('administrative_area_level_1')) {
          components.administrative_area_level_1 = component.long_name
        }
        if (types.includes('country')) {
          components.country = component.long_name
        }
        if (types.includes('postal_code')) {
          components.postal_code = component.long_name
        }
      })
    }

    const address: Address = {
      formatted_address: place.formatted_address || '',
      latitude: lat,
      longitude: lng,
      components
    }

    // Update map
    updateMap(lat, lng)
    
    // Call parent callback
    onAddressSelect(address)
  }

  const updateMap = (lat: number, lng: number) => {
    if (!mapInstanceRef.current) return

    const position = new google.maps.LatLng(lat, lng)
    
    // Center map on location
    mapInstanceRef.current.setCenter(position)
    mapInstanceRef.current.setZoom(18)

    // Remove existing marker
    if (markerRef.current) {
      markerRef.current.setMap(null)
    }

    // Add new marker
    markerRef.current = new google.maps.Marker({
      position,
      map: mapInstanceRef.current,
      title: 'Selected Location',
      icon: {
        url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
        scaledSize: new google.maps.Size(32, 32)
      }
    })
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
    setError(null)
  }

  if (isLoading) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="relative">
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <div className="flex items-center space-x-2 text-gray-500">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              <span>Loading Google Maps...</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error && !isGoogleMapsLoaded) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 text-red-700">
            <AlertCircle className="h-5 w-5" />
            <span className="font-medium">Google Maps Error</span>
          </div>
          <p className="text-red-600 text-sm mt-1">{error}</p>
          <p className="text-red-600 text-sm mt-2">
            Make sure you have:
            <br />• Added your Google Maps API key to .env.local
            <br />• Enabled Places API and Maps JavaScript API
            <br />• Added billing information to your Google Cloud project
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Address Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder={placeholder}
          disabled={disabled || !isGoogleMapsLoaded}
          className={cn(
            "w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg",
            "focus:ring-2 focus:ring-blue-500 focus:border-blue-500",
            "placeholder-gray-500 text-gray-900",
            "disabled:bg-gray-50 disabled:cursor-not-allowed",
            error && "border-red-300 focus:ring-red-500 focus:border-red-500"
          )}
        />
      </div>

      {/* Error Message */}
      {error && isGoogleMapsLoaded && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <div className="flex items-center space-x-2 text-red-700">
            <AlertCircle className="h-4 w-4" />
            <span className="text-sm">{error}</span>
          </div>
        </div>
      )}

      {/* Map Preview */}
      <div className="relative h-64 bg-gray-100 rounded-lg overflow-hidden">
        <div 
          ref={mapRef}
          className="w-full h-full"
        />
        
        {!isGoogleMapsLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
            <div className="text-center text-gray-500">
              <MapPin className="h-12 w-12 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">Map will appear here</p>
            </div>
          </div>
        )}
      </div>

      {/* Helper Text */}
      <p className="text-sm text-gray-600">
        Start typing your address in Malta and select from the suggestions.
      </p>
    </div>
  )
}