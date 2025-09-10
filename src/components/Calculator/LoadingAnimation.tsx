'use client'

import { useState, useEffect } from 'react'
import { 
  Zap, 
  Sun, 
  Calculator, 
  TrendingUp, 
  Leaf, 
  Home,
  MapPin,
  BarChart3
} from 'lucide-react'

const steps = [
  {
    icon: MapPin,
    title: 'Analyzing Location',
    description: 'Getting solar irradiation data for your area',
    duration: 2000
  },
  {
    icon: Home,
    title: 'Measuring Roof Area',
    description: 'Calculating optimal panel placement',
    duration: 1500
  },
  {
    icon: Sun,
    title: 'Solar Production Analysis',
    description: 'Estimating energy generation potential',
    duration: 2500
  },
  {
    icon: Calculator,
    title: 'Financial Calculations',
    description: 'Computing savings and payback period',
    duration: 1800
  },
  {
    icon: TrendingUp,
    title: 'Government Grants',
    description: 'Applying Malta solar incentives',
    duration: 1200
  },
  {
    icon: Leaf,
    title: 'Environmental Impact',
    description: 'Calculating CO₂ reduction and benefits',
    duration: 1000
  }
]

export default function LoadingAnimation() {
  const [currentStep, setCurrentStep] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let stepTimeout: NodeJS.Timeout
    let progressInterval: NodeJS.Timeout

    const runStep = (stepIndex: number) => {
      if (stepIndex >= steps.length) return

      setCurrentStep(stepIndex)
      setProgress(0)

      const step = steps[stepIndex]
      const stepDuration = step.duration
      const progressIncrement = 100 / (stepDuration / 50) // Update every 50ms

      progressInterval = setInterval(() => {
        setProgress(prev => {
          const next = prev + progressIncrement
          return next >= 100 ? 100 : next
        })
      }, 50)

      stepTimeout = setTimeout(() => {
        clearInterval(progressInterval)
        setProgress(100)
        
        // Wait a bit to show completion, then move to next step
        setTimeout(() => {
          runStep(stepIndex + 1)
        }, 300)
      }, stepDuration)
    }

    runStep(0)

    return () => {
      clearTimeout(stepTimeout)
      clearInterval(progressInterval)
    }
  }, [])

  const getCurrentStepIcon = () => {
    if (currentStep >= steps.length) return BarChart3
    return steps[currentStep].icon
  }

  const getCurrentStepTitle = () => {
    if (currentStep >= steps.length) return 'Finalizing Results'
    return steps[currentStep].title
  }

  const getCurrentStepDescription = () => {
    if (currentStep >= steps.length) return 'Preparing your personalized solar analysis'
    return steps[currentStep].description
  }

  const Icon = getCurrentStepIcon()

  return (
    <div className="max-w-md mx-auto">
      {/* Main Animation */}
      <div className="text-center mb-8">
        <div className="relative inline-flex items-center justify-center w-24 h-24 mb-6">
          {/* Outer rotating ring */}
          <div className="absolute inset-0 border-4 border-blue-200 rounded-full animate-spin"></div>
          <div className="absolute inset-2 border-4 border-transparent border-t-blue-600 rounded-full animate-spin" 
               style={{ animationDuration: '0.8s' }}></div>
          
          {/* Inner icon */}
          <div className="relative bg-blue-600 rounded-full p-4">
            <Icon className="h-8 w-8 text-white" />
          </div>
        </div>

        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {getCurrentStepTitle()}
        </h3>
        
        <p className="text-gray-600 text-sm mb-6">
          {getCurrentStepDescription()}
        </p>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-100 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="text-sm text-gray-500">
          Step {Math.min(currentStep + 1, steps.length)} of {steps.length}
        </div>
      </div>

      {/* Step List */}
      <div className="space-y-3">
        {steps.map((step, index) => {
          const StepIcon = step.icon
          const isActive = index === currentStep
          const isCompleted = index < currentStep
          const isPending = index > currentStep

          return (
            <div key={index} className="flex items-center space-x-3">
              <div className={`
                flex items-center justify-center w-8 h-8 rounded-full transition-colors
                ${isCompleted ? 'bg-green-100 text-green-600' : 
                  isActive ? 'bg-blue-100 text-blue-600' : 
                  'bg-gray-100 text-gray-400'}
              `}>
                <StepIcon className="h-4 w-4" />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${
                  isCompleted ? 'text-green-700' : 
                  isActive ? 'text-blue-700' : 
                  'text-gray-500'
                }`}>
                  {step.title}
                </p>
                <p className={`text-xs ${
                  isCompleted ? 'text-green-500' : 
                  isActive ? 'text-blue-500' : 
                  'text-gray-400'
                }`}>
                  {step.description}
                </p>
              </div>

              {/* Status indicator */}
              <div className="flex items-center">
                {isCompleted && (
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                )}
                {isActive && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                )}
                {isPending && (
                  <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Fun Facts */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-center space-x-2 text-blue-700 mb-2">
          <Zap className="h-4 w-4" />
          <span className="font-medium text-sm">Did you know?</span>
        </div>
        <p className="text-blue-600 text-xs">
          Malta receives over 3,000 hours of sunshine per year, making it one of 
          Europe's best locations for solar energy. A typical home system can 
          generate enough clean energy to power your entire household!
        </p>
      </div>
    </div>
  )
}