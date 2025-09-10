'use client'

import { useState } from 'react'
import { MapPin, Square, Calculator, ArrowRight, ArrowLeft, RotateCw, CheckCircle } from 'lucide-react'
import { Address, RoofArea, SolarCalculation } from '@/types'
import { cn } from '@/lib/utils'
import AddressInput from './AddressInput'
import RoofSelector from './RoofSelector'
import LoadingAnimation from './LoadingAnimation'

interface CalculatorFormProps {
  onCalculationComplete: (
    calculation: SolarCalculation,
    address: Address,
    roofArea: RoofArea
  ) => void
  className?: string
}

type Step = 'address' | 'roof' | 'calculating' | 'complete'

export default function CalculatorForm({ onCalculationComplete, className }: CalculatorFormProps) {
  const [currentStep, setCurrentStep] = useState<Step>('address')
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null)
  const [selectedRoof, setSelectedRoof] = useState<RoofArea | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)

  const steps = [
    { id: 'address', label: 'Enter Address', icon: MapPin },
    { id: 'roof', label: 'Select Roof Area', icon: Square },
    { id: 'calculating', label: 'Calculating', icon: Calculator },
    { id: 'complete', label: 'Results', icon: CheckCircle }
  ]

  const handleAddressSelect = (address: Address) => {
    console.log('Address selected:', address)
    setSelectedAddress(address)
    setError(null)
  }

  const handleRoofSelect = async (roofArea: RoofArea) => {
    if (!selectedAddress) {
      setError('Please select an address first')
      return
    }

    console.log('Roof area selected:', roofArea)
    setSelectedRoof(roofArea)
    setError(null)
    
    // Start calculation process
    await performCalculation(selectedAddress, roofArea)
  }

  const performCalculation = async (address: Address, roofArea: RoofArea) => {
    setCurrentStep('calculating')
    setIsCalculating(true)
    setError(null)

    try {
      console.log('Starting solar calculation...')

      // Call calculation API
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lat: address.latitude,
          lng: address.longitude,
          roofArea: roofArea.area_sqm,
          address: address.formatted_address,
          tiltAngle: roofArea.tilt_angle,
          azimuthAngle: roofArea.aspect_angle
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Calculation failed')
      }

      const calculation: SolarCalculation = await response.json()
      console.log('Solar calculation completed:', calculation)

      // Simulate some processing time for better UX
      await new Promise(resolve => setTimeout(resolve, 2000))

      setCurrentStep('complete')
      onCalculationComplete(calculation, address, roofArea)

    } catch (error) {
      console.error('Calculation error:', error)
      setError(error instanceof Error ? error.message : 'Calculation failed. Please try again.')
      setCurrentStep('roof') // Go back to roof selection
    } finally {
      setIsCalculating(false)
    }
  }

  const goToNextStep = () => {
    if (currentStep === 'address' && selectedAddress) {
      setCurrentStep('roof')
    }
  }

  const goToPreviousStep = () => {
    if (currentStep === 'roof') {
      setCurrentStep('address')
      setSelectedRoof(null)
    } else if (currentStep === 'calculating' || currentStep === 'complete') {
      setCurrentStep('roof')
    }
  }

  const restartCalculation = () => {
    setCurrentStep('address')
    setSelectedAddress(null)
    setSelectedRoof(null)
    setError(null)
    setIsCalculating(false)
  }

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center space-x-4 mb-8">
      {steps.map((step, index) => {
        const Icon = step.icon
        const isActive = step.id === currentStep
        const isCompleted = steps.findIndex(s => s.id === currentStep) > index
        const isAccessible = index === 0 || 
                            (index === 1 && selectedAddress) ||
                            (index === 2 && selectedAddress && selectedRoof)

        return (
          <div key={step.id} className="flex items-center">
            <div className="flex items-center">
              <div className={cn(
                "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors",
                isCompleted 
                  ? "bg-green-600 border-green-600 text-white"
                  : isActive
                  ? "bg-blue-600 border-blue-600 text-white"
                  : isAccessible
                  ? "bg-white border-gray-300 text-gray-700 hover:border-blue-300"
                  : "bg-gray-100 border-gray-200 text-gray-400"
              )}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="ml-3 hidden sm:block">
                <div className={cn(
                  "text-sm font-medium",
                  isActive ? "text-blue-600" : isCompleted ? "text-green-600" : "text-gray-500"
                )}>
                  {step.label}
                </div>
              </div>
            </div>
            
            {index < steps.length - 1 && (
              <ArrowRight className="mx-4 h-5 w-5 text-gray-300" />
            )}
          </div>
        )
      })}
    </div>
  )

  const renderStepContent = () => {
    switch (currentStep) {
      case 'address':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Enter Your Address
              </h2>
              <p className="text-gray-600">
                Start by entering your property address in Malta
              </p>
            </div>

            <AddressInput
              onAddressSelect={handleAddressSelect}
              className="max-w-2xl mx-auto"
            />

            {selectedAddress && (
              <div className="max-w-2xl mx-auto">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 text-green-700 mb-2">
                    <CheckCircle className="h-4 w-4" />
                    <span className="font-medium">Address Selected</span>
                  </div>
                  <p className="text-green-600 text-sm">
                    {selectedAddress.formatted_address}
                  </p>
                </div>

                <div className="mt-6 flex justify-center">
                  <button
                    onClick={goToNextStep}
                    className="flex items-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                  >
                    <span>Continue to Roof Selection</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )

      case 'roof':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Select Your Roof Area
              </h2>
              <p className="text-gray-600">
                Draw the area where you want to install solar panels
              </p>
            </div>

            {selectedAddress && (
              <RoofSelector
                lat={selectedAddress.latitude}
                lng={selectedAddress.longitude}
                onAreaSelect={handleRoofSelect}
                className="max-w-4xl mx-auto"
              />
            )}

            <div className="flex justify-center space-x-4">
              <button
                onClick={goToPreviousStep}
                className="flex items-center space-x-2 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Address</span>
              </button>
            </div>
          </div>
        )

      case 'calculating':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Calculating Your Solar Potential
              </h2>
              <p className="text-gray-600 mb-8">
                We're analyzing your roof and calculating personalized solar recommendations
              </p>
            </div>

            <LoadingAnimation />

            <div className="text-center">
              <button
                onClick={goToPreviousStep}
                disabled={isCalculating}
                className={cn(
                  "flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors mx-auto",
                  isCalculating && "opacity-50 cursor-not-allowed"
                )}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Go Back</span>
              </button>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className={cn("max-w-6xl mx-auto", className)}>
      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-red-700">
              <div className="w-4 h-4 rounded-full bg-red-600"></div>
              <span className="font-medium">Error</span>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-600 hover:text-red-800"
            >
              ×
            </button>
          </div>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
      )}

      {/* Step Indicator */}
      {renderStepIndicator()}

      {/* Step Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        {renderStepContent()}
      </div>

      {/* Restart Option (only show after calculations start) */}
      {(currentStep === 'calculating' || currentStep === 'complete') && (
        <div className="text-center mt-6">
          <button
            onClick={restartCalculation}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors mx-auto"
          >
            <RotateCw className="h-4 w-4" />
            <span>Start Over</span>
          </button>
        </div>
      )}
    </div>
  )
}