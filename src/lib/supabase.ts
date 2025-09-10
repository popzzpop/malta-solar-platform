import { createClient } from '@supabase/supabase-js'
import { Lead, Supplier, Quote } from '@/types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null

function getSupabaseClient() {
  if (!supabase && supabaseUrl && supabaseAnonKey) {
    try {
      supabase = createClient(supabaseUrl, supabaseAnonKey)
    } catch (error) {
      console.warn('Supabase initialization failed:', error)
      return null
    }
  }
  return supabase
}

export { supabase }

// Database operations for leads
export const leadsService = {
  async create(lead: Omit<Lead, 'id' | 'created_at'>) {
    const client = getSupabaseClient()
    if (!client) {
      throw new Error('Supabase client not initialized. Please check your environment variables.')
    }
    
    const { data, error } = await client
      .from('leads')
      .insert([lead])
      .select()
      .single()

    if (error) throw error
    return data as Lead
  },

  async getAll() {
    const client = getSupabaseClient()
    if (!client) {
      throw new Error('Supabase client not initialized. Please check your environment variables.')
    }
    
    const { data, error } = await client
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as Lead[]
  },

  async getById(id: string) {
    const client = getSupabaseClient()
    if (!client) {
      throw new Error('Supabase client not initialized. Please check your environment variables.')
    }
    
    const { data, error } = await client
      .from('leads')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data as Lead
  },

  async update(id: string, updates: Partial<Lead>) {
    const client = getSupabaseClient()
    if (!client) {
      throw new Error('Supabase client not initialized. Please check your environment variables.')
    }
    
    const { data, error } = await client
      .from('leads')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data as Lead
  },

  async delete(id: string) {
    const client = getSupabaseClient()
    if (!client) {
      throw new Error('Supabase client not initialized. Please check your environment variables.')
    }
    
    const { error } = await client
      .from('leads')
      .delete()
      .eq('id', id)

    if (error) throw error
  }
}

// Database operations for suppliers
export const suppliersService = {
  async getAll() {
    const client = getSupabaseClient()
    if (!client) {
      throw new Error('Supabase client not initialized. Please check your environment variables.')
    }
    
    const { data, error } = await client
      .from('suppliers')
      .select('*')
      .eq('active', true)
      .order('company_name')

    if (error) throw error
    return data as Supplier[]
  },

  async create(supplier: Omit<Supplier, 'id' | 'created_at'>) {
    const client = getSupabaseClient()
    if (!client) {
      throw new Error('Supabase client not initialized. Please check your environment variables.')
    }
    
    const { data, error } = await client
      .from('suppliers')
      .insert([supplier])
      .select()
      .single()

    if (error) throw error
    return data as Supplier
  },

  async update(id: string, updates: Partial<Supplier>) {
    const client = getSupabaseClient()
    if (!client) {
      throw new Error('Supabase client not initialized. Please check your environment variables.')
    }
    
    const { data, error } = await client
      .from('suppliers')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data as Supplier
  }
}

// Database operations for quotes
export const quotesService = {
  async create(quote: Omit<Quote, 'id' | 'created_at'>) {
    const client = getSupabaseClient()
    if (!client) {
      throw new Error('Supabase client not initialized. Please check your environment variables.')
    }
    
    const { data, error } = await client
      .from('quotes')
      .insert([quote])
      .select()
      .single()

    if (error) throw error
    return data as Quote
  },

  async getByLeadId(leadId: string) {
    const client = getSupabaseClient()
    if (!client) {
      throw new Error('Supabase client not initialized. Please check your environment variables.')
    }
    
    const { data, error } = await client
      .from('quotes')
      .select(`
        *,
        supplier:suppliers(*)
      `)
      .eq('lead_id', leadId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }
}