'use client'

import { useEffect, useRef, useState } from 'react'
import { Loader } from '@googlemaps/js-api-loader'
import { Square, RotateCcw, Check, AlertTriangle } from 'lucide-react'
import { RoofArea } from '@/types'
import { calculatePolygonArea, cn } from '@/lib/utils'

interface RoofSelectorProps {
  lat: number
  lng: number
  onAreaSelect: (roofArea: RoofArea) => void
  className?: string
  disabled?: boolean
}

export default function RoofSelector({
  lat,
  lng,
  onAreaSelect,
  className,
  disabled = false
}: RoofSelectorProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [isDrawing, setIsDrawing] = useState(false)
  const [selectedArea, setSelectedArea] = useState<number | null>(null)
  const [currentPolygon, setCurrentPolygon] = useState<google.maps.LatLng[]>([])
  const [error, setError] = useState<string | null>(null)

  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<google.maps.Map | null>(null)
  const drawingManagerRef = useRef<google.maps.drawing.DrawingManager | null>(null)
  const currentPolygonRef = useRef<google.maps.Polygon | null>(null)
  const markerRef = useRef<google.maps.Marker | null>(null)

  useEffect(() => {
    if (lat && lng) {
      initializeMap()
    }
  }, [lat, lng])

  const initializeMap = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
      if (!apiKey) {
        throw new Error('Google Maps API key not found')
      }

      const loader = new Loader({
        apiKey,
        version: 'weekly',
        libraries: ['drawing', 'geometry']
      })

      await loader.load()
      createMap()
    } catch (error) {
      console.error('Error loading Google Maps:', error)
      setError('Failed to load Google Maps')
    } finally {
      setIsLoading(false)
    }
  }

  const createMap = () => {
    if (!mapRef.current || !window.google) return

    const map = new google.maps.Map(mapRef.current, {
      center: { lat, lng },
      zoom: 20, // High zoom for roof detail
      mapTypeId: google.maps.MapTypeId.SATELLITE,
      tilt: 0, // Disable 3D tilt for better roof visibility
      disableDefaultUI: true,
      zoomControl: true,
      gestureHandling: 'greedy',
      styles: [
        {
          featureType: 'poi',
          stylers: [{ visibility: 'off' }]
        },
        {
          featureType: 'transit',
          stylers: [{ visibility: 'off' }]
        }
      ]
    })

    mapInstanceRef.current = map

    // Add marker for the address
    markerRef.current = new google.maps.Marker({
      position: { lat, lng },
      map,
      title: 'Your Location',
      icon: {
        url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
        scaledSize: new google.maps.Size(24, 24)
      }
    })

    // Initialize drawing manager
    initializeDrawing()
  }

  const initializeDrawing = () => {
    if (!mapInstanceRef.current || !window.google) return

    const drawingManager = new google.maps.drawing.DrawingManager({
      drawingMode: null,
      drawingControl: false,
      polygonOptions: {
        fillColor: '#FF6B35',
        fillOpacity: 0.3,
        strokeColor: '#FF6B35',
        strokeWeight: 2,
        strokeOpacity: 0.8,
        editable: true,
        draggable: false
      }
    })

    drawingManager.setMap(mapInstanceRef.current)
    drawingManagerRef.current = drawingManager

    // Listen for polygon completion
    drawingManager.addListener('polygoncomplete', (polygon: google.maps.Polygon) => {
      handlePolygonComplete(polygon)
    })
  }

  const handlePolygonComplete = (polygon: google.maps.Polygon) => {
    // Remove previous polygon if exists
    if (currentPolygonRef.current) {
      currentPolygonRef.current.setMap(null)
    }

    currentPolygonRef.current = polygon
    setIsDrawing(false)
    
    // Get polygon path
    const path = polygon.getPath()
    const coordinates: google.maps.LatLng[] = []
    
    for (let i = 0; i < path.getLength(); i++) {
      coordinates.push(path.getAt(i))
    }

    setCurrentPolygon(coordinates)
    
    // Calculate area
    const area = calculatePolygonArea(coordinates)
    setSelectedArea(area)

    // Update drawing manager
    if (drawingManagerRef.current) {
      drawingManagerRef.current.setDrawingMode(null)
    }

    // Listen for polygon edits
    path.addListener('set_at', () => updatePolygonArea(polygon))
    path.addListener('insert_at', () => updatePolygonArea(polygon))
  }

  const updatePolygonArea = (polygon: google.maps.Polygon) => {
    const path = polygon.getPath()
    const coordinates: google.maps.LatLng[] = []
    
    for (let i = 0; i < path.getLength(); i++) {
      coordinates.push(path.getAt(i))
    }

    const area = calculatePolygonArea(coordinates)
    setSelectedArea(area)
    setCurrentPolygon(coordinates)
  }

  const startDrawing = () => {
    if (!drawingManagerRef.current) return
    
    setIsDrawing(true)
    setError(null)
    drawingManagerRef.current.setDrawingMode(google.maps.drawing.OverlayType.POLYGON)
  }

  const clearDrawing = () => {
    if (currentPolygonRef.current) {
      currentPolygonRef.current.setMap(null)
      currentPolygonRef.current = null
    }
    
    if (drawingManagerRef.current) {
      drawingManagerRef.current.setDrawingMode(null)
    }
    
    setCurrentPolygon([])
    setSelectedArea(null)
    setIsDrawing(false)
  }

  const confirmSelection = () => {
    if (!selectedArea || currentPolygon.length === 0) {
      setError('Please draw your roof area first')
      return
    }

    if (selectedArea < 10) {
      setError('Roof area must be at least 10 m²')
      return
    }

    if (selectedArea > 1000) {
      setError('Roof area seems too large. Please check your selection.')
      return
    }

    const roofArea: RoofArea = {
      area_sqm: selectedArea,
      polygon: currentPolygon,
      tilt_angle: 35, // Default Malta optimal tilt
      aspect_angle: 180 // South-facing default
    }

    onAreaSelect(roofArea)
  }

  if (isLoading) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="relative h-96 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="flex items-center space-x-2 text-gray-500">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span>Loading satellite view...</span>
          </div>
        </div>
      </div>
    )
  }

  if (error && !mapInstanceRef.current) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 text-red-700">
            <AlertTriangle className="h-5 w-5" />
            <span className="font-medium">Map Error</span>
          </div>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-900 mb-2">Draw Your Roof Area</h3>
        <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
          <li>Click "Start Drawing" below</li>
          <li>Click on the corners of your roof to outline the area</li>
          <li>Double-click to finish the shape</li>
          <li>Drag the corner points to adjust if needed</li>
          <li>Click "Confirm Selection" when satisfied</li>
        </ol>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={startDrawing}
          disabled={disabled || isDrawing}
          className={cn(
            "flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors",
            "bg-blue-600 hover:bg-blue-700 text-white",
            "disabled:bg-gray-300 disabled:cursor-not-allowed",
            isDrawing && "bg-blue-700"
          )}
        >
          <Square className="h-4 w-4" />
          <span>{isDrawing ? 'Drawing...' : 'Start Drawing'}</span>
        </button>

        <button
          onClick={clearDrawing}
          disabled={disabled || (!currentPolygonRef.current && !isDrawing)}
          className={cn(
            "flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors",
            "bg-gray-600 hover:bg-gray-700 text-white",
            "disabled:bg-gray-300 disabled:cursor-not-allowed"
          )}
        >
          <RotateCcw className="h-4 w-4" />
          <span>Clear</span>
        </button>

        {selectedArea && selectedArea > 0 && (
          <button
            onClick={confirmSelection}
            disabled={disabled}
            className={cn(
              "flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors",
              "bg-green-600 hover:bg-green-700 text-white",
              "disabled:bg-gray-300 disabled:cursor-not-allowed"
            )}
          >
            <Check className="h-4 w-4" />
            <span>Confirm Selection</span>
          </button>
        )}
      </div>

      {/* Area Display */}
      {selectedArea && selectedArea > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="font-medium text-green-900">Selected Roof Area:</span>
            <span className="text-2xl font-bold text-green-700">
              {Math.round(selectedArea)} m²
            </span>
          </div>
          <p className="text-sm text-green-600 mt-1">
            This area can accommodate approximately {Math.floor(selectedArea * 0.4)} solar panels
          </p>
        </div>
      )}

      {/* Error Display */}
      {error && mapInstanceRef.current && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <div className="flex items-center space-x-2 text-red-700">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-sm">{error}</span>
          </div>
        </div>
      )}

      {/* Map Container */}
      <div className="relative h-96 bg-gray-100 rounded-lg overflow-hidden">
        <div 
          ref={mapRef}
          className="w-full h-full"
        />

        {/* Drawing Status Overlay */}
        {isDrawing && (
          <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-2 rounded-lg shadow-lg">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">Click on roof corners</span>
            </div>
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="text-xs text-gray-600 space-y-1">
        <p><strong>Tips for accurate measurement:</strong></p>
        <p>• Zoom in closely using the controls or mouse wheel</p>
        <p>• Only select the usable roof area (avoid chimneys, vents, etc.)</p>
        <p>• For complex roofs, select the largest continuous area</p>
        <p>• The system will automatically account for panel spacing</p>
      </div>
    </div>
  )
}