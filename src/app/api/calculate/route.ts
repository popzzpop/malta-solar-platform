import { NextRequest, NextResponse } from 'next/server'
import { calculateSolarSystem, isValidMaltaLocation } from '@/lib/calculations'
import { z } from 'zod'

const calculateRequestSchema = z.object({
  lat: z.number().min(35.7).max(36.1),
  lng: z.number().min(14.1).max(14.6),
  roofArea: z.number().min(10).max(1000),
  address: z.string().min(10).max(500),
  tiltAngle: z.number().min(0).max(90).optional(),
  azimuthAngle: z.number().min(0).max(360).optional()
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input data
    const validatedData = calculateRequestSchema.parse(body)
    const { lat, lng, roofArea, address, tiltAngle, azimuthAngle } = validatedData

    // Additional validation for Malta location
    if (!isValidMaltaLocation(lat, lng)) {
      return NextResponse.json(
        { 
          error: 'Location must be within Malta',
          message: 'The provided coordinates are outside Malta boundaries.' 
        },
        { status: 400 }
      )
    }

    console.log('Calculating solar system for:', { lat, lng, roofArea, address })

    // Perform solar calculations
    const calculation = await calculateSolarSystem({
      latitude: lat,
      longitude: lng,
      roofArea,
      address,
      tiltAngle,
      azimuthAngle
    })

    // Log successful calculation
    console.log('Solar calculation completed:', {
      systemSize: calculation.systemSize,
      annualProduction: calculation.annualProduction,
      annualSavings: calculation.annualSavings
    })

    return NextResponse.json(calculation, { status: 200 })

  } catch (error) {
    console.error('Solar calculation error:', error)

    // Handle validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: 'Invalid input data',
          message: 'Please check your input parameters.',
          details: error.issues
        },
        { status: 400 }
      )
    }

    // Handle calculation errors
    if (error instanceof Error) {
      return NextResponse.json(
        { 
          error: 'Calculation failed',
          message: error.message
        },
        { status: 500 }
      )
    }

    // Generic error response
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'Failed to calculate solar potential. Please try again later.'
      },
      { status: 500 }
    )
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({ 
    status: 'ok',
    message: 'Solar calculation API is running',
    timestamp: new Date().toISOString()
  })
}