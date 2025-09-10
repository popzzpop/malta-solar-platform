// Core application types
export interface Address {
  formatted_address: string;
  latitude: number;
  longitude: number;
  components: {
    street_number?: string;
    route?: string;
    locality?: string;
    administrative_area_level_1?: string;
    country?: string;
    postal_code?: string;
  };
}

export interface RoofArea {
  area_sqm: number;
  polygon: google.maps.LatLng[];
  tilt_angle?: number;
  aspect_angle?: number;
}

export interface SolarCalculation {
  systemSize: number; // kW
  annualProduction: number; // kWh
  annualSavings: number; // EUR
  co2Offset: number; // kg CO2
  paybackPeriod: number; // years
  governmentGrants: number; // EUR
  totalSystemCost: number; // EUR
  netCostAfterGrants: number; // EUR
  twentyYearSavings: number; // EUR
  monthlyProduction: number[]; // kWh per month
  performanceRatio: number;
  equivalentTreesPlanted: number;
  carsOffRoadEquivalent: number;
}

export interface Lead {
  id?: string;
  created_at?: string;
  email: string;
  phone?: string;
  address: string;
  latitude: number;
  longitude: number;
  roof_area_sqm?: number;
  system_size_kw?: number;
  annual_production_kwh?: number;
  annual_savings_eur?: number;
  timeline: 'immediate' | '1-3-months' | '3-6-months' | 'just-researching';
  property_type?: 'house' | 'apartment' | 'penthouse' | 'commercial';
  status?: 'new' | 'contacted' | 'converted' | 'lost';
  notes?: string;
}

export interface Supplier {
  id?: string;
  created_at?: string;
  company_name: string;
  contact_email: string;
  contact_phone?: string;
  website?: string;
  description?: string;
  service_areas?: string[];
  certifications?: string[];
  logo_url?: string;
  active?: boolean;
}

export interface Quote {
  id?: string;
  created_at?: string;
  lead_id: string;
  supplier_id: string;
  quote_amount?: number;
  valid_until?: string;
  status?: 'pending' | 'sent' | 'accepted' | 'rejected';
}

export interface PVGISResponse {
  inputs: {
    location: {
      latitude: number;
      longitude: number;
      elevation: number;
    };
    meteo_data: {
      radiation_db: string;
      meteo_db: string;
      year_min: number;
      year_max: number;
    };
    mounting_system: {
      fixed: {
        slope: {
          value: number;
          optimal: boolean;
        };
        azimuth: {
          value: number;
          optimal: boolean;
        };
      };
    };
    pv_module: {
      technology: string;
      peak_power: number;
      system_loss: number;
    };
  };
  outputs: {
    monthly: Array<{
      month: number;
      E_d: number; // Average daily energy production
      E_m: number; // Average monthly energy production
      H_sun: number; // Average daily sum of global irradiation
      T2m: number; // Average daily air temperature
    }>;
    totals: {
      fixed: {
        E_d: number; // Average daily energy production for the whole year
        E_m: number; // Average monthly energy production for the whole year
        E_y: number; // Total yearly energy production
        SD_m: number; // Standard deviation of the monthly energy production
        SD_y: number; // Standard deviation of the yearly energy production
        l_aoi: number; // Angle of incidence loss
        l_spec: number; // Spectral loss
        l_tg: number; // Temperature and irradiance loss
        l_total: number; // Total loss
      };
    };
  };
}

// Malta specific constants
export const MALTA_CONSTANTS = {
  // Solar irradiation data
  AVERAGE_SOLAR_IRRADIATION: 5.3, // kWh/m²/day
  OPTIMAL_TILT_ANGLE: 35, // degrees
  OPTIMAL_AZIMUTH: 180, // degrees (south-facing)
  
  // System efficiency factors
  PANEL_EFFICIENCY: 0.20, // 20%
  SYSTEM_EFFICIENCY: 0.80, // 80% (inverter losses, wiring, etc.)
  PERFORMANCE_RATIO: 0.75, // Overall system performance
  
  // Financial data
  ELECTRICITY_RATE: 0.16, // EUR/kWh average in Malta
  ANNUAL_ELECTRICITY_INCREASE: 0.03, // 3% per year
  
  // Government grants (as of 2024)
  GRANTS: {
    PV_BASE: 1500, // EUR base amount
    PV_PER_KW: 600, // EUR per kW
    PV_MAX: 3600, // EUR maximum for PV
    BATTERY_MAX: 7200, // EUR maximum for battery
    TOTAL_MAX: 10800, // EUR total maximum
  },
  
  // System costs
  COST_PER_KW: 1750, // EUR per kW installed (average)
  BATTERY_COST_PER_KWH: 800, // EUR per kWh battery capacity
  
  // Environmental factors
  CO2_PER_KWH: 0.4, // kg CO2 per kWh grid electricity
  TREES_PER_TON_CO2: 40, // trees planted equivalent per ton CO2
  KM_PER_TON_CO2: 4000, // km driven by average car per ton CO2
  
  // Location constraints
  BOUNDS: {
    NORTH: 36.0821,
    SOUTH: 35.7908,
    EAST: 14.5764,
    WEST: 14.1834,
  },
  
  CENTER: {
    lat: 35.9375,
    lng: 14.3754,
  },
};