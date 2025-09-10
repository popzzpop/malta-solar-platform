'use client'

import { useState } from 'react'
import { 
  Sun, 
  Zap, 
  Euro, 
  Leaf, 
  Shield, 
  Award, 
  MapPin, 
  Users,
  CheckCircle,
  ArrowRight,
  Calculator
} from 'lucide-react'
import { Address, RoofArea, SolarCalculation } from '@/types'
import CalculatorForm from '@/components/Calculator/CalculatorForm'
import ResultsDisplay from '@/components/Results/ResultsDisplay'
import LeadForm from '@/components/Results/LeadForm'

export default function HomePage() {
  const [showCalculator, setShowCalculator] = useState(false)
  const [calculationResult, setCalculationResult] = useState<{
    calculation: SolarCalculation
    address: Address
    roofArea: RoofArea
  } | null>(null)
  const [showLeadForm, setShowLeadForm] = useState(false)

  const handleStartCalculation = () => {
    setShowCalculator(true)
    // Smooth scroll to calculator
    setTimeout(() => {
      document.getElementById('calculator')?.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      })
    }, 100)
  }

  const handleCalculationComplete = (
    calculation: SolarCalculation,
    address: Address,
    roofArea: RoofArea
  ) => {
    setCalculationResult({ calculation, address, roofArea })
    
    // Scroll to results
    setTimeout(() => {
      document.getElementById('results')?.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      })
    }, 500)
  }

  const handleGetQuotes = () => {
    setShowLeadForm(true)
    
    // Scroll to lead form
    setTimeout(() => {
      document.getElementById('lead-form')?.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      })
    }, 100)
  }

  const handleDownloadPDF = () => {
    // TODO: Implement PDF generation
    alert('PDF download feature coming soon!')
  }

  const benefits = [
    {
      icon: Euro,
      title: 'Up to €10,800 in Grants',
      description: 'Government incentives make solar more affordable than ever',
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      icon: Zap,
      title: 'Reduce Electricity Bills',
      description: 'Save up to 80% on your monthly electricity costs',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      icon: Leaf,
      title: 'Environmental Impact',
      description: 'Reduce your carbon footprint and help fight climate change',
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50'
    },
    {
      icon: Shield,
      title: 'Energy Independence',
      description: 'Generate your own clean energy and protect against rising prices',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    }
  ]

  const features = [
    {
      icon: MapPin,
      title: 'Precise Malta Analysis',
      description: 'Location-specific solar calculations using local weather data and regulations'
    },
    {
      icon: Calculator,
      title: 'Instant Calculations',
      description: 'Get your solar potential, savings, and payback period in minutes'
    },
    {
      icon: Award,
      title: 'Certified Partners',
      description: 'Connect with REWS-certified solar installers across Malta'
    },
    {
      icon: Shield,
      title: '100% Free Analysis',
      description: 'No hidden costs, no obligations. Just honest solar advice'
    }
  ]

  const steps = [
    {
      number: 1,
      title: 'Enter Your Address',
      description: 'Tell us where you live in Malta'
    },
    {
      number: 2,
      title: 'Select Roof Area',
      description: 'Draw your roof area on our satellite map'
    },
    {
      number: 3,
      title: 'Get Your Analysis',
      description: 'Receive instant solar calculations and savings'
    },
    {
      number: 4,
      title: 'Compare Quotes',
      description: 'Connect with certified installers for free quotes'
    }
  ]

  const faqItems = [
    {
      question: 'How much can I save with solar in Malta?',
      answer: 'Typical Malta homeowners save €800-2,500 per year on electricity bills, depending on system size and usage patterns. With government grants up to €10,800, the payback period is typically 6-8 years.'
    },
    {
      question: 'What government grants are available?',
      answer: 'Malta offers generous solar grants: €1,500 base amount + €600 per kW installed (up to €3,600 for PV systems). Additional €7,200 available for battery storage. Total grants can reach €10,800.'
    },
    {
      question: 'How long does installation take?',
      answer: 'Most residential solar installations in Malta take 1-3 days once permits are approved. The entire process from quote to completion typically takes 4-8 weeks.'
    },
    {
      question: 'Do I need planning permission?',
      answer: 'Most residential solar installations don\'t require planning permission in Malta, but building permits may be needed. Our certified installers handle all paperwork for you.'
    },
    {
      question: 'What happens on cloudy days?',
      answer: 'Solar panels still generate electricity on cloudy days, just at reduced efficiency. Malta\'s 3,000+ annual sunshine hours provide excellent year-round solar production.'
    },
    {
      question: 'How accurate is this calculator?',
      answer: 'Our calculator uses real Malta weather data, PVGIS solar irradiation data, and current government incentives to provide accurate estimates within 10-15% of professional assessments.'
    }
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-6">
              <Sun className="h-8 w-8 text-yellow-400" />
              <span className="text-xl font-semibold">Malta Solar Calculator</span>
            </div>
            
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              Calculate Your Solar Savings in
              <span className="text-yellow-400"> Malta</span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Discover how much you can save with solar panels. Get instant calculations, 
              government grants up to <strong className="text-yellow-400">€10,800</strong>, 
              and connect with certified installers.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <button
                onClick={handleStartCalculation}
                className="flex items-center space-x-2 bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-bold py-4 px-8 rounded-lg text-lg transition-colors"
              >
                <Calculator className="h-6 w-6" />
                <span>Start Free Analysis</span>
              </button>
              
              <div className="flex items-center space-x-2 text-blue-100">
                <CheckCircle className="h-5 w-5" />
                <span>100% Free • No Obligations • 2-Minute Setup</span>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap justify-center gap-6 text-blue-200 text-sm">
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4" />
                <span>REWS Certified Partners</span>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>500+ Happy Customers</span>
              </div>
              <div className="flex items-center space-x-2">
                <Award className="h-4 w-4" />
                <span>Malta&apos;s #1 Solar Platform</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Solar in Malta?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Malta&apos;s abundant sunshine and generous government incentives make solar 
              an excellent investment for your home and the environment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon
              return (
                <div key={index} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                  <div className={`inline-flex p-3 rounded-lg ${benefit.bgColor} mb-4`}>
                    <Icon className={`h-6 w-6 ${benefit.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-gray-600">
                    {benefit.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Calculator Section */}
      {showCalculator && (
        <section id="calculator" className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Solar Calculator
              </h2>
              <p className="text-xl text-gray-600">
                Get your personalized solar analysis in just a few steps
              </p>
            </div>

            <CalculatorForm onCalculationComplete={handleCalculationComplete} />
          </div>
        </section>
      )}

      {/* Results Section */}
      {calculationResult && (
        <section id="results" className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ResultsDisplay
              calculation={calculationResult.calculation}
              address={calculationResult.address.formatted_address}
              roofArea={calculationResult.roofArea.area_sqm}
              onDownloadPDF={handleDownloadPDF}
              onContactSuppliers={handleGetQuotes}
            />
          </div>
        </section>
      )}

      {/* Lead Form Section */}
      {showLeadForm && calculationResult && (
        <section id="lead-form" className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Get Your Free Quotes
              </h2>
              <p className="text-xl text-gray-600">
                Connect with certified solar installers for personalized quotes
              </p>
            </div>

            <LeadForm
              calculation={calculationResult.calculation}
              address={calculationResult.address.formatted_address}
              latitude={calculationResult.address.latitude}
              longitude={calculationResult.address.longitude}
              roofArea={calculationResult.roofArea.area_sqm}
              onSubmitSuccess={() => {
                alert('Thank you! We\'ll be in touch soon with your quotes.')
              }}
            />
          </div>
        </section>
      )}

      {/* How It Works Section */}
      {!showCalculator && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                How It Works
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Get your solar analysis and quotes in four simple steps
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {steps.map((step, index) => (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-full text-xl font-bold mb-4">
                    {step.number}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-gray-600">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="text-center mt-12">
              <button
                onClick={handleStartCalculation}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition-colors mx-auto"
              >
                <span>Get Started Now</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      {!showCalculator && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Why Use Our Calculator?
              </h2>
              <p className="text-xl text-gray-600">
                The most accurate and comprehensive solar analysis tool for Malta
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {features.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <div key={index} className="flex space-x-4">
                    <div className="flex-shrink-0">
                      <div className="inline-flex p-3 bg-blue-100 rounded-lg">
                        <Icon className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {!showCalculator && (
        <section className="py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-xl text-gray-600">
                Everything you need to know about solar in Malta
              </p>
            </div>

            <div className="space-y-8">
              {faqItems.map((item, index) => (
                <div key={index} className="border-b border-gray-200 pb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    {item.question}
                  </h3>
                  <p className="text-gray-600">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-6">
              <Sun className="h-6 w-6 text-yellow-400" />
              <span className="text-xl font-semibold">Malta Solar Platform</span>
            </div>
            
            <p className="text-gray-400 mb-6">
              Empowering Malta with clean, affordable solar energy since 2024
            </p>

            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-8 text-gray-400 text-sm">
              <span>© 2024 Malta Solar Platform</span>
              <span>Made with ❤️ in Malta</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
