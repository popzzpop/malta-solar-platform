import { NextRequest, NextResponse } from 'next/server'
import { leadsService } from '@/lib/supabase'
import { z } from 'zod'
import { isValidEmail, isValidMaltaPhone } from '@/lib/utils'

// Rate limiting store (in production, use Redis or database)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

const leadCreateSchema = z.object({
  email: z.string().min(1, 'Email is required').refine(isValidEmail, {
    message: 'Please enter a valid email address'
  }),
  phone: z.string().optional().refine((phone) => !phone || isValidMaltaPhone(phone), {
    message: 'Please enter a valid Malta phone number'
  }),
  address: z.string().min(10, 'Address must be at least 10 characters'),
  latitude: z.number().min(35.7).max(36.1),
  longitude: z.number().min(14.1).max(14.6),
  roof_area_sqm: z.number().min(10).max(1000).optional(),
  system_size_kw: z.number().min(1).max(50).optional(),
  annual_production_kwh: z.number().min(100).max(100000).optional(),
  annual_savings_eur: z.number().min(50).max(20000).optional(),
  timeline: z.enum(['immediate', '1-3-months', '3-6-months', 'just-researching']),
  property_type: z.enum(['house', 'apartment', 'penthouse', 'commercial']).optional(),
  notes: z.string().max(500, 'Notes must be less than 500 characters').optional()
})

function getRateLimitKey(request: NextRequest): string {
  // Use IP address for rate limiting
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0] : 
             request.headers.get('x-real-ip') || 
             '127.0.0.1'
  return `leads:${ip}`
}

function checkRateLimit(key: string): { allowed: boolean; resetTime: number } {
  const now = Date.now()
  const windowMs = 24 * 60 * 60 * 1000 // 24 hours
  const maxRequests = 5 // 5 submissions per day

  const record = rateLimitStore.get(key)

  if (!record || now > record.resetTime) {
    // Create new record or reset expired one
    rateLimitStore.set(key, { count: 1, resetTime: now + windowMs })
    return { allowed: true, resetTime: now + windowMs }
  }

  if (record.count >= maxRequests) {
    return { allowed: false, resetTime: record.resetTime }
  }

  // Increment count
  record.count += 1
  rateLimitStore.set(key, record)
  
  return { allowed: true, resetTime: record.resetTime }
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitKey = getRateLimitKey(request)
    const { allowed, resetTime } = checkRateLimit(rateLimitKey)

    if (!allowed) {
      const resetDate = new Date(resetTime).toISOString()
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded',
          message: 'You have exceeded the daily submission limit. Please try again tomorrow.',
          resetTime: resetDate
        },
        { status: 429 }
      )
    }

    const body = await request.json()
    console.log('Creating lead with data:', { ...body, phone: body.phone ? '[REDACTED]' : undefined })

    // Validate input data
    const validatedData = leadCreateSchema.parse(body)

    // Create lead in database
    const lead = await leadsService.create(validatedData)

    console.log('Lead created successfully:', { id: lead.id, email: lead.email })

    // Return success response (without sensitive data)
    return NextResponse.json(
      { 
        id: lead.id,
        message: 'Lead created successfully',
        email: lead.email,
        timeline: lead.timeline
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('Lead creation error:', error)

    // Handle validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: 'Invalid input data',
          message: 'Please check your input parameters.',
          details: error.issues.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        },
        { status: 400 }
      )
    }

    // Handle database errors
    if (error instanceof Error && error.message.includes('duplicate key')) {
      return NextResponse.json(
        { 
          error: 'Duplicate submission',
          message: 'A submission with this email already exists for this location.'
        },
        { status: 409 }
      )
    }

    // Generic error response
    return NextResponse.json(
      { 
        error: 'Failed to create lead',
        message: 'Unable to submit your information. Please try again later.'
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Simple authentication for admin access
    const authHeader = request.headers.get('authorization')
    const adminPassword = process.env.ADMIN_PASSWORD || 'changeme123'
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    if (token !== adminPassword) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 403 }
      )
    }

    // Get query parameters
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '50'), 100)
    const status = url.searchParams.get('status')

    console.log('Fetching leads:', { page, limit, status })

    // Get all leads (in production, implement pagination)
    const allLeads = await leadsService.getAll()
    
    // Filter by status if provided
    const filteredLeads = status ? 
      allLeads.filter(lead => lead.status === status) : 
      allLeads

    // Simple pagination
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedLeads = filteredLeads.slice(startIndex, endIndex)

    const response = {
      leads: paginatedLeads,
      pagination: {
        page,
        limit,
        total: filteredLeads.length,
        pages: Math.ceil(filteredLeads.length / limit)
      },
      summary: {
        total: allLeads.length,
        new: allLeads.filter(l => l.status === 'new').length,
        contacted: allLeads.filter(l => l.status === 'contacted').length,
        converted: allLeads.filter(l => l.status === 'converted').length,
        lost: allLeads.filter(l => l.status === 'lost').length
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Error fetching leads:', error)
    return NextResponse.json(
      { 
        error: 'Failed to fetch leads',
        message: 'Unable to retrieve lead data.'
      },
      { status: 500 }
    )
  }
}

// Update lead status (for admin)
export async function PATCH(request: NextRequest) {
  try {
    // Simple authentication check
    const authHeader = request.headers.get('authorization')
    const adminPassword = process.env.ADMIN_PASSWORD || 'changeme123'
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    if (token !== adminPassword) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { id, status, notes } = body

    if (!id || !status) {
      return NextResponse.json(
        { error: 'Lead ID and status are required' },
        { status: 400 }
      )
    }

    const validStatuses = ['new', 'contacted', 'converted', 'lost']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      )
    }

    // Update lead
    const updatedLead = await leadsService.update(id, { status, notes })

    return NextResponse.json({
      message: 'Lead updated successfully',
      lead: updatedLead
    })

  } catch (error) {
    console.error('Error updating lead:', error)
    return NextResponse.json(
      { 
        error: 'Failed to update lead',
        message: 'Unable to update lead status.'
      },
      { status: 500 }
    )
  }
}