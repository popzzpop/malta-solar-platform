import { SolarCalculation, MALTA_CONSTANTS } from '@/types'
import { fetchPVGISData } from './pvgis'

export interface CalculationInputs {
  latitude: number
  longitude: number
  roofArea: number // m²
  address: string
  tiltAngle?: number
  azimuthAngle?: number
}

/**
 * Calculate solar system recommendations and financial projections
 */
export async function calculateSolarSystem(inputs: CalculationInputs): Promise<SolarCalculation> {
  const {
    latitude,
    longitude,
    roofArea,
    tiltAngle = MALTA_CONSTANTS.OPTIMAL_TILT_ANGLE,
    azimuthAngle = MALTA_CONSTANTS.OPTIMAL_AZIMUTH
  } = inputs

  console.log('Calculating solar system for:', { latitude, longitude, roofArea })

  // Step 1: Calculate maximum system size based on roof area
  const maxSystemSize = calculateMaxSystemSize(roofArea)
  console.log('Max system size:', maxSystemSize, 'kW')

  // Step 2: Get production data from PVGIS
  const pvgisData = await fetchPVGISData({
    lat: latitude,
    lon: longitude,
    peakpower: maxSystemSize,
    angle: tiltAngle,
    aspect: azimuthAngle
  })

  // Step 3: Extract annual and monthly production
  const annualProduction = pvgisData.outputs.totals.fixed.E_y
  const monthlyProduction = pvgisData.outputs.monthly.map(month => month.E_m)
  const performanceRatio = (100 - pvgisData.outputs.totals.fixed.l_total) / 100

  console.log('Annual production:', annualProduction, 'kWh')

  // Step 4: Calculate financial projections
  const totalSystemCost = calculateSystemCost(maxSystemSize)
  const governmentGrants = calculateGovernmentGrants(maxSystemSize)
  const netCostAfterGrants = totalSystemCost - governmentGrants
  
  // Step 5: Calculate savings
  const annualSavings = calculateAnnualSavings(annualProduction)
  const twentyYearSavings = calculateLongTermSavings(annualProduction, 20)
  const paybackPeriod = netCostAfterGrants / annualSavings

  // Step 6: Environmental impact
  const co2Offset = calculateCO2Offset(annualProduction)
  const equivalentTreesPlanted = Math.round((co2Offset / 1000) * MALTA_CONSTANTS.TREES_PER_TON_CO2)
  const carsOffRoadEquivalent = Math.round((co2Offset / 1000) * MALTA_CONSTANTS.KM_PER_TON_CO2)

  const calculation: SolarCalculation = {
    systemSize: maxSystemSize,
    annualProduction,
    annualSavings,
    co2Offset,
    paybackPeriod,
    governmentGrants,
    totalSystemCost,
    netCostAfterGrants,
    twentyYearSavings,
    monthlyProduction,
    performanceRatio,
    equivalentTreesPlanted,
    carsOffRoadEquivalent
  }

  console.log('Solar calculation completed:', calculation)
  return calculation
}

/**
 * Calculate maximum system size based on roof area
 */
function calculateMaxSystemSize(roofArea: number): number {
  // Assumptions:
  // - Modern panels: ~2m² per panel
  // - Panel capacity: ~400W per panel
  // - Usable roof area: 80% (accounting for obstacles, spacing, etc.)
  
  const usableArea = roofArea * 0.8
  const panelsPerSqm = 0.5 // 2m² per panel
  const panelCapacity = 0.4 // 400W per panel
  
  const totalPanels = Math.floor(usableArea * panelsPerSqm)
  const systemSizeKW = totalPanels * panelCapacity
  
  // Round to nearest 0.5 kW
  return Math.round(systemSizeKW * 2) / 2
}

/**
 * Calculate total system cost
 */
function calculateSystemCost(systemSizeKW: number): number {
  const baseCost = systemSizeKW * MALTA_CONSTANTS.COST_PER_KW
  
  // Add additional costs (permits, installation, etc.)
  const additionalCosts = baseCost * 0.1 // 10% additional
  
  return Math.round(baseCost + additionalCosts)
}

/**
 * Calculate government grants available
 */
function calculateGovernmentGrants(systemSizeKW: number): number {
  const { GRANTS } = MALTA_CONSTANTS
  
  // PV grant calculation
  const pvGrant = Math.min(
    GRANTS.PV_BASE + (systemSizeKW * GRANTS.PV_PER_KW),
    GRANTS.PV_MAX
  )
  
  // For MVP, we'll focus on PV grants only
  // Battery grants can be added in future versions
  
  return Math.round(pvGrant)
}

/**
 * Calculate annual electricity savings
 */
function calculateAnnualSavings(annualProductionKWh: number): number {
  // Assume 100% self-consumption for simplicity in MVP
  // In reality, this would be ~70-80% depending on usage patterns
  const selfConsumptionRate = 0.75
  const consumedEnergy = annualProductionKWh * selfConsumptionRate
  const exportedEnergy = annualProductionKWh * (1 - selfConsumptionRate)
  
  // Malta electricity rates
  const retailRate = MALTA_CONSTANTS.ELECTRICITY_RATE
  const exportRate = retailRate * 0.6 // Feed-in tariff is typically lower
  
  const savings = (consumedEnergy * retailRate) + (exportedEnergy * exportRate)
  
  return Math.round(savings)
}

/**
 * Calculate long-term savings with inflation
 */
function calculateLongTermSavings(annualProductionKWh: number, years: number): number {
  let totalSavings = 0
  let currentElectricityRate = MALTA_CONSTANTS.ELECTRICITY_RATE
  const annualIncrease = MALTA_CONSTANTS.ANNUAL_ELECTRICITY_INCREASE
  
  for (let year = 1; year <= years; year++) {
    const yearlyProduction = annualProductionKWh * Math.pow(0.995, year - 1) // 0.5% degradation per year
    const yearlySavings = calculateAnnualSavingsAtRate(yearlyProduction, currentElectricityRate)
    totalSavings += yearlySavings
    currentElectricityRate *= (1 + annualIncrease)
  }
  
  return Math.round(totalSavings)
}

function calculateAnnualSavingsAtRate(annualProductionKWh: number, electricityRate: number): number {
  const selfConsumptionRate = 0.75
  const consumedEnergy = annualProductionKWh * selfConsumptionRate
  const exportedEnergy = annualProductionKWh * (1 - selfConsumptionRate)
  const exportRate = electricityRate * 0.6
  
  return (consumedEnergy * electricityRate) + (exportedEnergy * exportRate)
}

/**
 * Calculate CO2 offset
 */
function calculateCO2Offset(annualProductionKWh: number): number {
  return Math.round(annualProductionKWh * MALTA_CONSTANTS.CO2_PER_KWH)
}

/**
 * Validate Malta coordinates
 */
export function isValidMaltaLocation(latitude: number, longitude: number): boolean {
  const { BOUNDS } = MALTA_CONSTANTS
  
  return (
    latitude >= BOUNDS.SOUTH &&
    latitude <= BOUNDS.NORTH &&
    longitude >= BOUNDS.WEST &&
    longitude <= BOUNDS.EAST
  )
}

/**
 * Calculate roof coverage percentage
 */
export function calculateRoofCoverage(systemSizeKW: number, roofArea: number): number {
  const panelArea = (systemSizeKW / 0.4) * 2 // 400W panels, 2m² each
  return Math.round((panelArea / roofArea) * 100)
}

/**
 * Calculate number of panels needed
 */
export function calculatePanelCount(systemSizeKW: number): number {
  return Math.round(systemSizeKW / 0.4) // 400W panels
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-MT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Format number with commas
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-MT').format(Math.round(num))
}