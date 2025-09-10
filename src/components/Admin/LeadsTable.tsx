'use client'

import { useState, useEffect } from 'react'
import { 
  Users, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Euro,
  Zap,
  Download,
  Filter,
  Search,
  ChevronDown,
  Eye,
  Edit,
  Trash2,
  RefreshCw
} from 'lucide-react'
import { Lead } from '@/types'
import { cn, formatMaltaPhone, generateCSV, downloadFile } from '@/lib/utils'

interface LeadsTableProps {
  adminPassword: string
  className?: string
}

interface LeadSummary {
  total: number
  new: number
  contacted: number
  converted: number
  lost: number
}

export default function LeadsTable({ adminPassword, className }: LeadsTableProps) {
  const [leads, setLeads] = useState<Lead[]>([])
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([])
  const [summary, setSummary] = useState<LeadSummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  const statusOptions = [
    { value: 'all', label: 'All Status', count: 0 },
    { value: 'new', label: 'New', count: 0 },
    { value: 'contacted', label: 'Contacted', count: 0 },
    { value: 'converted', label: 'Converted', count: 0 },
    { value: 'lost', label: 'Lost', count: 0 }
  ]

  useEffect(() => {
    fetchLeads()
  }, [])

  useEffect(() => {
    filterLeads()
  }, [leads, searchTerm, statusFilter])

  const fetchLeads = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/leads', {
        headers: {
          'Authorization': `Bearer ${adminPassword}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch leads')
      }

      const data = await response.json()
      setLeads(data.leads)
      setSummary(data.summary)

    } catch (error) {
      console.error('Error fetching leads:', error)
      setError(error instanceof Error ? error.message : 'Failed to fetch leads')
    } finally {
      setIsLoading(false)
    }
  }

  const filterLeads = () => {
    let filtered = [...leads]

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(lead =>
        lead.email.toLowerCase().includes(term) ||
        lead.address.toLowerCase().includes(term) ||
        (lead.phone && lead.phone.includes(term))
      )
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(lead => lead.status === statusFilter)
    }

    // Sort by creation date (newest first)
    filtered.sort((a, b) => 
      new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime()
    )

    setFilteredLeads(filtered)
  }

  const updateLeadStatus = async (leadId: string, newStatus: string, notes?: string) => {
    setIsUpdating(true)
    setError(null)

    try {
      const response = await fetch('/api/leads', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminPassword}`
        },
        body: JSON.stringify({
          id: leadId,
          status: newStatus,
          notes
        })
      })

      if (!response.ok) {
        throw new Error('Failed to update lead')
      }

      // Refresh leads data
      await fetchLeads()

      // Close modal
      setSelectedLead(null)

    } catch (error) {
      console.error('Error updating lead:', error)
      setError(error instanceof Error ? error.message : 'Failed to update lead')
    } finally {
      setIsUpdating(false)
    }
  }

  const exportToCSV = () => {
    const csvData = filteredLeads.map(lead => ({
      'Date': new Date(lead.created_at || '').toLocaleDateString(),
      'Email': lead.email,
      'Phone': lead.phone || '',
      'Address': lead.address,
      'Timeline': lead.timeline,
      'Property Type': lead.property_type || '',
      'System Size (kW)': lead.system_size_kw || '',
      'Annual Savings (€)': lead.annual_savings_eur || '',
      'Status': lead.status,
      'Notes': lead.notes || ''
    }))

    const csv = generateCSV(csvData)
    downloadFile(csv, `malta-solar-leads-${new Date().toISOString().split('T')[0]}.csv`, 'text/csv')
  }

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800'
      case 'contacted': return 'bg-yellow-100 text-yellow-800'
      case 'converted': return 'bg-green-100 text-green-800'
      case 'lost': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTimelineColor = (timeline: string) => {
    switch (timeline) {
      case 'immediate': return 'bg-red-100 text-red-800'
      case '1-3-months': return 'bg-orange-100 text-orange-800'
      case '3-6-months': return 'bg-yellow-100 text-yellow-800'
      case 'just-researching': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <div className={cn("bg-white rounded-lg shadow border border-gray-200 p-6", className)}>
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center space-x-2 text-gray-500">
            <RefreshCw className="h-5 w-5 animate-spin" />
            <span>Loading leads...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-lg shadow border border-gray-200 p-4">
            <div className="flex items-center">
              <Users className="h-5 w-5 text-blue-600" />
              <span className="ml-2 text-sm font-medium text-gray-600">Total</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-2">{summary.total}</p>
          </div>
          
          <div className="bg-white rounded-lg shadow border border-gray-200 p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="ml-2 text-sm font-medium text-gray-600">New</span>
            </div>
            <p className="text-2xl font-bold text-blue-600 mt-2">{summary.new}</p>
          </div>

          <div className="bg-white rounded-lg shadow border border-gray-200 p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span className="ml-2 text-sm font-medium text-gray-600">Contacted</span>
            </div>
            <p className="text-2xl font-bold text-yellow-600 mt-2">{summary.contacted}</p>
          </div>

          <div className="bg-white rounded-lg shadow border border-gray-200 p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="ml-2 text-sm font-medium text-gray-600">Converted</span>
            </div>
            <p className="text-2xl font-bold text-green-600 mt-2">{summary.converted}</p>
          </div>

          <div className="bg-white rounded-lg shadow border border-gray-200 p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="ml-2 text-sm font-medium text-gray-600">Lost</span>
            </div>
            <p className="text-2xl font-bold text-red-600 mt-2">{summary.lost}</p>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 text-red-700">
            <div className="w-4 h-4 rounded-full bg-red-600"></div>
            <span className="font-medium">Error</span>
          </div>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
      )}

      {/* Controls */}
      <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search leads..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full sm:w-64 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label} {summary && option.value !== 'all' && `(${(summary as any)[option.value]})`}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchLeads}
              disabled={isLoading}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
              <span>Refresh</span>
            </button>

            <button
              onClick={exportToCSV}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          Showing {filteredLeads.length} of {leads.length} leads
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  System Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timeline
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-900">
                        <Mail className="h-4 w-4 text-gray-400 mr-2" />
                        <a 
                          href={`mailto:${lead.email}`}
                          className="hover:text-blue-600 hover:underline"
                        >
                          {lead.email}
                        </a>
                      </div>
                      {lead.phone && (
                        <div className="flex items-center text-sm text-gray-500">
                          <Phone className="h-4 w-4 text-gray-400 mr-2" />
                          <a 
                            href={`tel:${lead.phone}`}
                            className="hover:text-blue-600 hover:underline"
                          >
                            {formatMaltaPhone(lead.phone)}
                          </a>
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-start text-sm text-gray-900">
                      <MapPin className="h-4 w-4 text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2">{lead.address}</span>
                    </div>
                    {lead.property_type && (
                      <div className="text-xs text-gray-500 mt-1 capitalize">
                        {lead.property_type.replace('-', ' ')}
                      </div>
                    )}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      {lead.system_size_kw && (
                        <div className="flex items-center text-sm text-gray-900">
                          <Zap className="h-4 w-4 text-gray-400 mr-2" />
                          <span>{lead.system_size_kw} kW</span>
                        </div>
                      )}
                      {lead.annual_savings_eur && (
                        <div className="flex items-center text-sm text-gray-500">
                          <Euro className="h-4 w-4 text-gray-400 mr-2" />
                          <span>€{lead.annual_savings_eur.toLocaleString()}/year</span>
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn(
                      "inline-flex px-2 py-1 text-xs font-medium rounded-full",
                      getTimelineColor(lead.timeline)
                    )}>
                      {lead.timeline.replace('-', ' ')}
                    </span>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn(
                      "inline-flex px-2 py-1 text-xs font-medium rounded-full capitalize",
                      getStatusColor(lead.status)
                    )}>
                      {lead.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : 'N/A'}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <button
                      onClick={() => setSelectedLead(lead)}
                      className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredLeads.length === 0 && (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No leads found</h3>
              <p className="text-gray-500">
                {searchTerm || statusFilter !== 'all' 
                  ? 'Try adjusting your search criteria'
                  : 'No leads have been submitted yet'
                }
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Lead Details Modal */}
      {selectedLead && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Lead Details</h3>
                <button
                  onClick={() => setSelectedLead(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <p className="text-sm text-gray-900">{selectedLead.email}</p>
                  </div>
                  
                  {selectedLead.phone && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <p className="text-sm text-gray-900">{formatMaltaPhone(selectedLead.phone)}</p>
                    </div>
                  )}

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <p className="text-sm text-gray-900">{selectedLead.address}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Timeline</label>
                    <span className={cn(
                      "inline-flex px-2 py-1 text-xs font-medium rounded-full",
                      getTimelineColor(selectedLead.timeline)
                    )}>
                      {selectedLead.timeline.replace('-', ' ')}
                    </span>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Current Status</label>
                    <span className={cn(
                      "inline-flex px-2 py-1 text-xs font-medium rounded-full capitalize",
                      getStatusColor(selectedLead.status)
                    )}>
                      {selectedLead.status}
                    </span>
                  </div>

                  {selectedLead.system_size_kw && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">System Size</label>
                      <p className="text-sm text-gray-900">{selectedLead.system_size_kw} kW</p>
                    </div>
                  )}

                  {selectedLead.annual_savings_eur && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Annual Savings</label>
                      <p className="text-sm text-gray-900">€{selectedLead.annual_savings_eur.toLocaleString()}</p>
                    </div>
                  )}
                </div>

                {selectedLead.notes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded">{selectedLead.notes}</p>
                  </div>
                )}

                {/* Status Update */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Update Status</label>
                  <div className="flex gap-2">
                    {['new', 'contacted', 'converted', 'lost'].map(status => (
                      <button
                        key={status}
                        onClick={() => updateLeadStatus(selectedLead.id!, status)}
                        disabled={isUpdating || selectedLead.status === status}
                        className={cn(
                          "px-3 py-2 text-xs font-medium rounded capitalize transition-colors",
                          selectedLead.status === status
                            ? getStatusColor(status)
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200",
                          isUpdating && "opacity-50 cursor-not-allowed"
                        )}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}