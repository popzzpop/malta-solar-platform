import { NextRequest, NextResponse } from 'next/server'
import { suppliersService } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    console.log('Fetching suppliers...')

    // Get all active suppliers
    const suppliers = await suppliersService.getAll()

    console.log(`Found ${suppliers.length} active suppliers`)

    // Return suppliers data
    return NextResponse.json({
      suppliers,
      count: suppliers.length
    })

  } catch (error) {
    console.error('Error fetching suppliers:', error)
    return NextResponse.json(
      { 
        error: 'Failed to fetch suppliers',
        message: 'Unable to retrieve supplier data.'
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // Simple authentication check for creating suppliers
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
    const { 
      company_name, 
      contact_email, 
      contact_phone, 
      website, 
      description, 
      service_areas, 
      certifications, 
      logo_url 
    } = body

    // Basic validation
    if (!company_name || !contact_email) {
      return NextResponse.json(
        { error: 'Company name and contact email are required' },
        { status: 400 }
      )
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(contact_email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      )
    }

    console.log('Creating supplier:', company_name)

    // Create supplier
    const supplier = await suppliersService.create({
      company_name,
      contact_email,
      contact_phone,
      website,
      description,
      service_areas: service_areas || [],
      certifications: certifications || [],
      logo_url,
      active: true
    })

    console.log('Supplier created successfully:', supplier.id)

    return NextResponse.json(
      {
        message: 'Supplier created successfully',
        supplier
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('Error creating supplier:', error)

    // Handle duplicate email
    if (error instanceof Error && error.message.includes('duplicate key')) {
      return NextResponse.json(
        { 
          error: 'Supplier already exists',
          message: 'A supplier with this email already exists.'
        },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Failed to create supplier',
        message: 'Unable to create supplier. Please try again.'
      },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    // Authentication check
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
    const { id, ...updates } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Supplier ID is required' },
        { status: 400 }
      )
    }

    console.log('Updating supplier:', id)

    // Update supplier
    const supplier = await suppliersService.update(id, updates)

    console.log('Supplier updated successfully')

    return NextResponse.json({
      message: 'Supplier updated successfully',
      supplier
    })

  } catch (error) {
    console.error('Error updating supplier:', error)
    return NextResponse.json(
      { 
        error: 'Failed to update supplier',
        message: 'Unable to update supplier. Please try again.'
      },
      { status: 500 }
    )
  }
}