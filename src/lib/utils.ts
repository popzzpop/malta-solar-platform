import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Generate a random delay for staggered animations
 */
export function randomDelay(max: number = 1000): number {
  return Math.random() * max
}

/**
 * Debounce function for input handling
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

/**
 * Format Malta phone number
 */
export function formatMaltaPhone(phone: string): string {
  // Remove all non-digits
  const digits = phone.replace(/\D/g, '')
  
  // Malta mobile numbers: +356 79XX XXXX or +356 99XX XXXX
  // Landline: +356 21XX XXXX or +356 27XX XXXX
  if (digits.length === 8) {
    if (digits.startsWith('79') || digits.startsWith('99')) {
      return `+356 ${digits.substring(0, 2)} ${digits.substring(2, 4)} ${digits.substring(4, 6)} ${digits.substring(6)}`
    } else if (digits.startsWith('21') || digits.startsWith('27')) {
      return `+356 ${digits.substring(0, 2)} ${digits.substring(2, 5)} ${digits.substring(5)}`
    }
  }
  
  return phone // Return original if doesn't match Malta format
}

/**
 * Validate email address
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validate Malta phone number
 */
export function isValidMaltaPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '')
  
  // Malta mobile: 79XX XXXX or 99XX XXXX (8 digits)
  // Malta landline: 21XX XXXX or 27XX XXXX (8 digits)
  if (digits.length === 8) {
    return /^(79|99|21|27)\d{6}$/.test(digits)
  }
  
  // With country code: +356 or 356
  if (digits.length === 11 && digits.startsWith('356')) {
    const localNumber = digits.substring(3)
    return /^(79|99|21|27)\d{6}$/.test(localNumber)
  }
  
  return false
}

/**
 * Sleep function for delays
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Convert polygon to area in square meters
 * Using the shoelace formula for polygon area
 */
export function calculatePolygonArea(polygon: google.maps.LatLng[]): number {
  if (polygon.length < 3) return 0
  
  const earthRadius = 6371000 // Earth's radius in meters
  
  // Convert to Cartesian coordinates
  const points = polygon.map(point => {
    const lat = point.lat() * Math.PI / 180
    const lng = point.lng() * Math.PI / 180
    
    return {
      x: earthRadius * Math.cos(lat) * Math.cos(lng),
      y: earthRadius * Math.cos(lat) * Math.sin(lng)
    }
  })
  
  // Calculate area using shoelace formula
  let area = 0
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length
    area += points[i].x * points[j].y
    area -= points[j].x * points[i].y
  }
  
  return Math.abs(area) / 2
}

/**
 * Generate CSV from array of objects
 */
export function generateCSV<T extends Record<string, unknown>>(data: T[]): string {
  if (data.length === 0) return ''
  
  const headers = Object.keys(data[0]).join(',')
  const rows = data.map(item => 
    Object.values(item).map(value => 
      typeof value === 'string' && value.includes(',') 
        ? `"${value}"` 
        : value
    ).join(',')
  )
  
  return [headers, ...rows].join('\n')
}

/**
 * Download file as blob
 */
export function downloadFile(content: string, filename: string, type: string = 'text/plain') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  URL.revokeObjectURL(url)
}

/**
 * Format file size in human readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Check if user is on mobile device
 */
export function isMobile(): boolean {
  if (typeof window === 'undefined') return false
  return window.innerWidth < 768
}

/**
 * Get Malta time zone
 */
export function getMaltaTime(): string {
  return new Intl.DateTimeFormat('en-MT', {
    timeZone: 'Europe/Malta',
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date())
}