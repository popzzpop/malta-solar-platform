# Malta Solar Platform MVP

A comprehensive solar calculator web application for Malta that analyzes roofs, calculates solar potential, captures leads, and connects users with solar installers.

## 🌞 Features

- **Interactive Solar Calculator**: Step-by-step wizard to calculate solar potential
- **Google Maps Integration**: Address input and roof area selection with satellite imagery
- **Real-time Solar Calculations**: Using PVGIS API for accurate Malta solar data
- **Lead Management**: Capture and manage potential customer inquiries
- **Admin Dashboard**: Track leads, view analytics, and export data
- **Malta-specific**: Government grants up to €10,800, local regulations, and certified REWS installers

## 🛠 Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Maps**: Google Maps JavaScript API
- **Solar Data**: PVGIS API (free, no API key required)
- **Charts**: Recharts
- **Forms**: React Hook Form with Zod validation
- **Icons**: Lucide React

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- A Supabase account and project
- A Google Maps API key with Places API and Maps JavaScript API enabled

### Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Set up environment variables**:
Edit `.env.local` and add your API keys:
```bash
# Google Maps API Configuration
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Admin Configuration (Basic Auth for MVP)
ADMIN_PASSWORD=changeme123
```

3. **Set up the database**:
- Create a new Supabase project
- Run the SQL script in `database-schema.sql` in your Supabase SQL editor
- This will create all required tables, policies, and sample data

4. **Configure Google Maps API**:
- Create a Google Cloud Project
- Enable Maps JavaScript API and Places API
- Create an API key and restrict it to your domain
- Add the API key to your environment variables

5. **Start the development server**:
```bash
npm run dev
```

6. **Open your browser**:
Navigate to [http://localhost:3000](http://localhost:3000)

## 📱 Usage

### For Users (Solar Calculator)

1. **Start Analysis**: Click "Start Free Analysis" on the homepage
2. **Enter Address**: Type your Malta address and select from suggestions
3. **Select Roof Area**: Draw your roof area on the satellite map
4. **View Results**: Get instant solar calculations, savings, and environmental impact
5. **Get Quotes**: Fill out the lead form to connect with certified installers

### For Admins (Dashboard)

1. **Access Admin Panel**: Navigate to `/admin`
2. **Login**: Use the admin password (default: `changeme123`)
3. **View Leads**: See all submitted leads with filtering and search
4. **Manage Status**: Update lead status (new → contacted → converted/lost)
5. **Export Data**: Download leads as CSV for external processing

## 🧪 Testing

Test the complete flow with these Malta addresses:

- "Triq ir-Repubblika, Valletta, Malta"
- "Triq il-Kbira, Qormi, Malta"
- "Dawret il-Gzejjer, Gzira, Malta"

## 🚢 Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

## 🐛 Troubleshooting

### Common Issues

1. **Google Maps not loading**: Check API key and enabled services
2. **Supabase connection errors**: Verify URL and keys in environment
3. **PVGIS calculations failing**: Check network connectivity (API is free)
4. **TypeScript errors**: Ensure all dependencies are installed

---

**Built with ❤️ for Malta's solar future** 🌞
