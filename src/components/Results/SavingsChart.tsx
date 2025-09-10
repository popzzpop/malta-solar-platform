'use client'

import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { SolarCalculation } from '@/types'

interface SavingsChartProps {
  calculation: SolarCalculation
  chartType?: 'monthly' | 'yearly' | 'breakdown'
  height?: number
}

export default function SavingsChart({ 
  calculation, 
  chartType = 'monthly',
  height = 300 
}: SavingsChartProps) {
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ]

  // Monthly production data
  const monthlyData = calculation.monthlyProduction.map((production, index) => ({
    month: monthNames[index],
    production: Math.round(production),
    savings: Math.round(production * 0.16 * 0.75) // Assuming 75% self-consumption
  }))

  // 20-year savings projection
  const yearlyData = Array.from({ length: 20 }, (_, year) => {
    const degradation = Math.pow(0.995, year) // 0.5% annual degradation
    const electricityInflation = Math.pow(1.03, year) // 3% annual increase
    const baseProduction = calculation.annualProduction * degradation
    const baseSavings = calculation.annualSavings * electricityInflation * degradation
    
    return {
      year: `Year ${year + 1}`,
      yearNumber: year + 1,
      production: Math.round(baseProduction),
      savings: Math.round(baseSavings),
      cumulativeSavings: Math.round(
        Array.from({ length: year + 1 }, (_, i) => 
          calculation.annualSavings * Math.pow(1.03, i) * Math.pow(0.995, i)
        ).reduce((sum, val) => sum + val, 0)
      )
    }
  })

  // Cost breakdown data
  const breakdownData = [
    { name: 'System Cost', value: calculation.totalSystemCost, color: '#ef4444' },
    { name: 'Government Grants', value: -calculation.governmentGrants, color: '#10b981' },
    { name: 'Net Investment', value: calculation.netCostAfterGrants, color: '#f59e0b' }
  ]

  const renderMonthlyChart = () => (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="month" 
          tick={{ fontSize: 12 }}
          stroke="#6b7280"
        />
        <YAxis 
          tick={{ fontSize: 12 }}
          stroke="#6b7280"
          label={{ value: 'kWh', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#f9fafb',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            fontSize: '14px'
          }}
          formatter={(value: number, name: string) => [
            `${value.toLocaleString()} kWh`,
            name === 'production' ? 'Production' : 'Savings'
          ]}
        />
        <Bar 
          dataKey="production" 
          fill="#3b82f6" 
          name="production"
          radius={[2, 2, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  )

  const renderYearlyChart = () => (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={yearlyData.slice(0, 10)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="year" 
          tick={{ fontSize: 12 }}
          stroke="#6b7280"
        />
        <YAxis 
          tick={{ fontSize: 12 }}
          stroke="#6b7280"
          label={{ value: '€', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#f9fafb',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            fontSize: '14px'
          }}
          formatter={(value: number, name: string) => [
            `€${value.toLocaleString()}`,
            name === 'savings' ? 'Annual Savings' : 'Cumulative Savings'
          ]}
        />
        <Line 
          type="monotone" 
          dataKey="savings" 
          stroke="#10b981" 
          strokeWidth={3}
          dot={{ r: 4, fill: '#10b981' }}
          name="savings"
        />
        <Line 
          type="monotone" 
          dataKey="cumulativeSavings" 
          stroke="#3b82f6" 
          strokeWidth={3}
          dot={{ r: 4, fill: '#3b82f6' }}
          name="cumulativeSavings"
        />
      </LineChart>
    </ResponsiveContainer>
  )

  const renderBreakdownChart = () => (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={breakdownData.filter(d => d.value > 0)}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={5}
          dataKey="value"
        >
          {breakdownData.filter(d => d.value > 0).map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: '#f9fafb',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            fontSize: '14px'
          }}
          formatter={(value: number, name: string) => [
            `€${Math.abs(value).toLocaleString()}`,
            name
          ]}
        />
      </PieChart>
    </ResponsiveContainer>
  )

  const getChartTitle = () => {
    switch (chartType) {
      case 'monthly':
        return 'Monthly Solar Production'
      case 'yearly':
        return '10-Year Savings Projection'
      case 'breakdown':
        return 'Investment Breakdown'
      default:
        return 'Solar Analysis'
    }
  }

  const getChartDescription = () => {
    switch (chartType) {
      case 'monthly':
        return 'Solar energy production varies by season, with peak generation in summer months'
      case 'yearly':
        return 'Your savings will increase over time as electricity prices rise'
      case 'breakdown':
        return 'Government grants significantly reduce your initial investment'
      default:
        return ''
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {getChartTitle()}
        </h3>
        <p className="text-sm text-gray-600">
          {getChartDescription()}
        </p>
      </div>

      <div className="mb-4">
        {chartType === 'monthly' && renderMonthlyChart()}
        {chartType === 'yearly' && renderYearlyChart()}
        {chartType === 'breakdown' && renderBreakdownChart()}
      </div>

      {/* Chart Legend/Summary */}
      <div className="border-t border-gray-100 pt-4">
        {chartType === 'monthly' && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Peak Month:</span>
              <span className="ml-2 font-medium text-gray-900">
                {monthNames[calculation.monthlyProduction.indexOf(Math.max(...calculation.monthlyProduction))]}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Lowest Month:</span>
              <span className="ml-2 font-medium text-gray-900">
                {monthNames[calculation.monthlyProduction.indexOf(Math.min(...calculation.monthlyProduction))]}
              </span>
            </div>
          </div>
        )}

        {chartType === 'yearly' && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Year 10 Savings:</span>
              <span className="ml-2 font-medium text-green-600">
                €{yearlyData[9]?.cumulativeSavings.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Payback Period:</span>
              <span className="ml-2 font-medium text-blue-600">
                {calculation.paybackPeriod.toFixed(1)} years
              </span>
            </div>
          </div>
        )}

        {chartType === 'breakdown' && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Total Grants:</span>
              <span className="ml-2 font-medium text-green-600">
                €{calculation.governmentGrants.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Your Investment:</span>
              <span className="ml-2 font-medium text-blue-600">
                €{calculation.netCostAfterGrants.toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}