'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Phone, Mail, Clock, Home, MessageSquare, Check, AlertCircle } from 'lucide-react'
import { Lead, SolarCalculation } from '@/types'
import { cn, formatMaltaPhone, isValidEmail, isValidMaltaPhone } from '@/lib/utils'

const leadFormSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  phone: z.string()
    .optional()
    .refine((phone) => !phone || isValidMaltaPhone(phone), {
      message: 'Please enter a valid Malta phone number'
    }),
  timeline: z.enum(['immediate', '1-3-months', '3-6-months', 'just-researching'], {
    message: 'Please select your timeline'
  }),
  property_type: z.enum(['house', 'apartment', 'penthouse', 'commercial']).optional(),
  notes: z.string().max(500, 'Notes must be less than 500 characters').optional()
})

type LeadFormData = z.infer<typeof leadFormSchema>

interface LeadFormProps {
  calculation: SolarCalculation
  address: string
  latitude: number
  longitude: number
  roofArea: number
  onSubmitSuccess?: (lead: Lead) => void
  onSubmitError?: (error: string) => void
  className?: string
}

export default function LeadForm({
  calculation,
  address,
  latitude,
  longitude,
  roofArea,
  onSubmitSuccess,
  onSubmitError,
  className
}: LeadFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      timeline: 'just-researching'
    }
  })

  const watchedPhone = watch('phone')

  // Auto-format phone number as user types
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatMaltaPhone(e.target.value)
    setValue('phone', formatted)
  }

  const onSubmit = async (data: LeadFormData) => {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      // Prepare lead data
      const leadData: Omit<Lead, 'id' | 'created_at'> = {
        email: data.email,
        phone: data.phone || undefined,
        address,
        latitude,
        longitude,
        roof_area_sqm: roofArea,
        system_size_kw: calculation.systemSize,
        annual_production_kwh: calculation.annualProduction,
        annual_savings_eur: calculation.annualSavings,
        timeline: data.timeline,
        property_type: data.property_type,
        status: 'new',
        notes: data.notes || undefined
      }

      // Submit to API
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(leadData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to submit lead')
      }

      const createdLead = await response.json()
      
      setIsSubmitted(true)
      
      // Call success callback
      if (onSubmitSuccess) {
        onSubmitSuccess(createdLead)
      }

    } catch (error) {
      console.error('Lead submission error:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit your information'
      setSubmitError(errorMessage)
      
      // Call error callback
      if (onSubmitError) {
        onSubmitError(errorMessage)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className={cn("max-w-md mx-auto", className)}>
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-4">
            <Check className="h-6 w-6 text-green-600" />
          </div>
          
          <h3 className="text-lg font-semibold text-green-900 mb-2">
            Thank You!
          </h3>
          
          <p className="text-green-700 mb-4">
            Your solar analysis has been saved and our certified installers will contact you soon with personalized quotes.
          </p>
          
          <div className="bg-white rounded-lg p-4 mb-4">
            <div className="text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">System Size:</span>
                <span className="font-medium">{calculation.systemSize} kW</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Annual Savings:</span>
                <span className="font-medium">€{calculation.annualSavings.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Government Grants:</span>
                <span className="font-medium text-green-600">€{calculation.governmentGrants.toLocaleString()}</span>
              </div>
            </div>
          </div>
          
          <p className="text-xs text-green-600">
            We'll send you a detailed PDF report via email within 24 hours.
          </p>
        </div>
      </div>
    )
  }

  const timelineOptions = [
    { value: 'immediate', label: 'Ready to start immediately', icon: '🚀' },
    { value: '1-3-months', label: '1-3 months', icon: '📅' },
    { value: '3-6-months', label: '3-6 months', icon: '⏰' },
    { value: 'just-researching', label: 'Just researching options', icon: '🔍' }
  ]

  const propertyTypes = [
    { value: 'house', label: 'House' },
    { value: 'apartment', label: 'Apartment' },
    { value: 'penthouse', label: 'Penthouse' },
    { value: 'commercial', label: 'Commercial Property' }
  ]

  return (
    <div className={cn("max-w-md mx-auto", className)}>
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
            <User className="h-6 w-6 text-blue-600" />
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Get Your Free Quotes
          </h3>
          
          <p className="text-gray-600 text-sm">
            Connect with certified solar installers in Malta. 100% free, no obligations.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-4 w-4 text-gray-400" />
              </div>
              <input
                {...register('email')}
                type="email"
                placeholder="your.email@example.com"
                className={cn(
                  "w-full pl-10 pr-4 py-2 border rounded-lg text-sm",
                  "focus:ring-2 focus:ring-blue-500 focus:border-blue-500",
                  errors.email ? "border-red-300" : "border-gray-300"
                )}
              />
            </div>
            {errors.email && (
              <p className="text-red-600 text-xs mt-1">{errors.email.message}</p>
            )}
          </div>

          {/* Phone Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number (Optional)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Phone className="h-4 w-4 text-gray-400" />
              </div>
              <input
                {...register('phone')}
                type="tel"
                placeholder="+356 79 12 34 56"
                value={watchedPhone || ''}
                onChange={handlePhoneChange}
                className={cn(
                  "w-full pl-10 pr-4 py-2 border rounded-lg text-sm",
                  "focus:ring-2 focus:ring-blue-500 focus:border-blue-500",
                  errors.phone ? "border-red-300" : "border-gray-300"
                )}
              />
            </div>
            {errors.phone && (
              <p className="text-red-600 text-xs mt-1">{errors.phone.message}</p>
            )}
          </div>

          {/* Timeline Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              When are you looking to install? *
            </label>
            <div className="space-y-2">
              {timelineOptions.map((option) => (
                <label key={option.value} className="flex items-center">
                  <input
                    {...register('timeline')}
                    type="radio"
                    value={option.value}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-3 text-sm text-gray-700">
                    <span className="mr-2">{option.icon}</span>
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
            {errors.timeline && (
              <p className="text-red-600 text-xs mt-1">{errors.timeline.message}</p>
            )}
          </div>

          {/* Property Type Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Property Type
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Home className="h-4 w-4 text-gray-400" />
              </div>
              <select
                {...register('property_type')}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select property type...</option>
                {propertyTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Notes Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Additional Notes
            </label>
            <div className="relative">
              <div className="absolute top-2 left-0 pl-3 flex pointer-events-none">
                <MessageSquare className="h-4 w-4 text-gray-400" />
              </div>
              <textarea
                {...register('notes')}
                rows={3}
                placeholder="Any specific requirements or questions?"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              />
            </div>
            {errors.notes && (
              <p className="text-red-600 text-xs mt-1">{errors.notes.message}</p>
            )}
          </div>

          {/* Submit Error */}
          {submitError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-center space-x-2 text-red-700">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">{submitError}</span>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={cn(
              "w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-colors",
              "bg-blue-600 hover:bg-blue-700 text-white",
              "disabled:bg-gray-300 disabled:cursor-not-allowed"
            )}
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Clock className="h-4 w-4" />
                <span>Get Free Quotes</span>
              </>
            )}
          </button>

          {/* Privacy Note */}
          <p className="text-xs text-gray-500 text-center">
            Your information is secure and will only be shared with certified REWS installers. 
            We never sell your data to third parties.
          </p>
        </form>
      </div>
    </div>
  )
}