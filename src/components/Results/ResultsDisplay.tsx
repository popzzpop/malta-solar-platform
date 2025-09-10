'use client'

import { useState } from 'react'
import { 
  Zap, 
  TrendingUp, 
  Leaf, 
  Calculator, 
  Download,
  Users,
  Award,
  Clock
} from 'lucide-react'
import { SolarCalculation } from '@/types'
import { formatCurrency, formatNumber, calculatePanelCount, calculateRoofCoverage } from '@/lib/calculations'
import SavingsChart from './SavingsChart'
import { cn } from '@/lib/utils'

interface ResultsDisplayProps {
  calculation: SolarCalculation
  address: string
  roofArea: number
  onDownloadPDF?: () => void
  onContactSuppliers?: () => void
  className?: string
}

export default function ResultsDisplay({
  calculation,
  address,
  roofArea,
  onDownloadPDF,
  onContactSuppliers,
  className
}: ResultsDisplayProps) {
  const [activeChart, setActiveChart] = useState<'monthly' | 'yearly' | 'breakdown'>('monthly')

  const panelCount = calculatePanelCount(calculation.systemSize)
  const roofCoverage = calculateRoofCoverage(calculation.systemSize, roofArea)

  const stats = [
    {
      icon: Zap,
      label: 'System Size',
      value: `${calculation.systemSize} kW`,
      description: `${panelCount} solar panels`,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      icon: TrendingUp,
      label: 'Annual Production',
      value: `${formatNumber(calculation.annualProduction)} kWh`,
      description: `${Math.round(calculation.annualProduction / 365)} kWh per day`,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      icon: Calculator,
      label: 'Annual Savings',
      value: formatCurrency(calculation.annualSavings),
      description: `${formatCurrency(calculation.annualSavings / 12)} per month`,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      icon: Leaf,
      label: 'CO₂ Offset',
      value: `${formatNumber(calculation.co2Offset)} kg`,
      description: `${calculation.equivalentTreesPlanted} trees planted`,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50'
    }
  ]

  const financialHighlights = [
    {
      label: 'Total System Cost',
      value: formatCurrency(calculation.totalSystemCost),
      description: 'Before grants'
    },
    {
      label: 'Government Grants',
      value: `- ${formatCurrency(calculation.governmentGrants)}`,
      description: 'Up to €10,800 available',
      highlight: true
    },
    {
      label: 'Your Investment',
      value: formatCurrency(calculation.netCostAfterGrants),
      description: 'After grants'
    },
    {
      label: '20-Year Savings',
      value: formatCurrency(calculation.twentyYearSavings),
      description: 'Total projected savings',
      highlight: true
    },
    {
      label: 'Payback Period',
      value: `${calculation.paybackPeriod.toFixed(1)} years`,
      description: 'Return on investment'
    },
    {
      label: 'Performance Ratio',
      value: `${Math.round(calculation.performanceRatio * 100)}%`,
      description: 'System efficiency'
    }
  ]

  const environmentalImpact = [
    {
      icon: Leaf,
      label: 'Trees Planted Equivalent',
      value: calculation.equivalentTreesPlanted.toLocaleString()
    },
    {
      icon: Users,
      label: 'Car Miles Offset',
      value: `${Math.round(calculation.carsOffRoadEquivalent / 1000)}k km`
    },
    {
      icon: Award,
      label: 'Clean Energy Generated',
      value: `${formatNumber(calculation.annualProduction * 20)} kWh over 20 years`
    }
  ]

  return (
    <div className={cn("space-y-8", className)}>
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center space-x-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium">
          <Award className="h-4 w-4" />
          <span>Solar Analysis Complete</span>
        </div>
        
        <h2 className="text-3xl font-bold text-gray-900">
          Your Solar Potential
        </h2>
        
        <p className="text-gray-600 max-w-2xl mx-auto">
          Based on your roof at <span className="font-medium">{address}</span>, 
          here's what solar can do for you.
        </p>
      </div>

      {/* Key Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className={cn("p-2 rounded-lg", stat.bgColor)}>
                  <Icon className={cn("h-5 w-5", stat.color)} />
                </div>
                <span className="text-sm font-medium text-gray-600">
                  {stat.label}
                </span>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold text-gray-900">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-500">
                  {stat.description}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* System Overview */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          System Overview
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Roof Area</span>
              <span className="font-medium">{Math.round(roofArea)} m²</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Usable Area</span>
              <span className="font-medium">{Math.round(roofArea * 0.8)} m²</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Coverage</span>
              <span className="font-medium">{roofCoverage}%</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Number of Panels</span>
              <span className="font-medium">{panelCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Panel Type</span>
              <span className="font-medium">Monocrystalline</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Panel Power</span>
              <span className="font-medium">400W each</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Optimal Tilt</span>
              <span className="font-medium">35°</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Orientation</span>
              <span className="font-medium">South-facing</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Warranty</span>
              <span className="font-medium">25 years</span>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Analysis */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          Financial Analysis
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {financialHighlights.map((item, index) => (
            <div 
              key={index} 
              className={cn(
                "p-4 rounded-lg border",
                item.highlight 
                  ? "border-green-200 bg-green-50" 
                  : "border-gray-200 bg-gray-50"
              )}
            >
              <div className="space-y-1">
                <div className="text-sm font-medium text-gray-600">
                  {item.label}
                </div>
                <div className={cn(
                  "text-xl font-bold",
                  item.highlight ? "text-green-700" : "text-gray-900"
                )}>
                  {item.value}
                </div>
                <div className="text-xs text-gray-500">
                  {item.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div>
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          <button
            onClick={() => setActiveChart('monthly')}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              activeChart === 'monthly'
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            )}
          >
            Monthly Production
          </button>
          <button
            onClick={() => setActiveChart('yearly')}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              activeChart === 'yearly'
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            )}
          >
            Long-term Savings
          </button>
          <button
            onClick={() => setActiveChart('breakdown')}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              activeChart === 'breakdown'
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            )}
          >
            Investment Breakdown
          </button>
        </div>

        <SavingsChart 
          calculation={calculation}
          chartType={activeChart}
          height={400}
        />
      </div>

      {/* Environmental Impact */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          Environmental Impact
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {environmentalImpact.map((item, index) => {
            const Icon = item.icon
            return (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-3">
                  <Icon className="h-6 w-6 text-green-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {item.value}
                </div>
                <div className="text-sm text-gray-600">
                  {item.label}
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-6 p-4 bg-white/50 rounded-lg">
          <p className="text-sm text-gray-600 text-center">
            By switching to solar, you'll prevent <strong>{formatNumber(calculation.co2Offset * 20)} kg</strong> of 
            CO₂ emissions over 20 years — equivalent to driving <strong>{Math.round(calculation.carsOffRoadEquivalent * 20 / 1000)} km</strong> less 
            or planting <strong>{calculation.equivalentTreesPlanted * 20}</strong> trees.
          </p>
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Ready to Get Started?
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {onDownloadPDF && (
            <button
              onClick={onDownloadPDF}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Download PDF Report</span>
            </button>
          )}
          
          {onContactSuppliers && (
            <button
              onClick={onContactSuppliers}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
            >
              <Clock className="h-4 w-4" />
              <span>Get Free Quotes</span>
            </button>
          )}
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-start space-x-3">
            <Award className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900 mb-1">
                Government Grant Available
              </h4>
              <p className="text-sm text-blue-700">
                You're eligible for up to <strong>{formatCurrency(calculation.governmentGrants)}</strong> in 
                government grants. Our certified installers will help you claim these incentives.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}