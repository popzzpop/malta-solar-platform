-- Malta Solar Platform Database Schema
-- Run this script in your Supabase SQL editor

-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  
  -- Contact information
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  
  -- Location data
  address TEXT NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  
  -- System specifications
  roof_area_sqm DECIMAL(10, 2),
  system_size_kw DECIMAL(10, 2),
  annual_production_kwh DECIMAL(10, 2),
  annual_savings_eur DECIMAL(10, 2),
  
  -- Lead qualification
  timeline VARCHAR(50) CHECK (timeline IN ('immediate', '1-3-months', '3-6-months', 'just-researching')),
  property_type VARCHAR(50) CHECK (property_type IN ('house', 'apartment', 'penthouse', 'commercial')),
  
  -- Status tracking
  status VARCHAR(50) DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'converted', 'lost')),
  notes TEXT,
  
  -- Indexes
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  CONSTRAINT valid_coordinates CHECK (
    latitude BETWEEN 35.7908 AND 36.0821 AND 
    longitude BETWEEN 14.1834 AND 14.5764
  )
);

-- Create suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  
  -- Company information
  company_name VARCHAR(255) NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  contact_phone VARCHAR(50),
  website VARCHAR(255),
  description TEXT,
  
  -- Service details
  service_areas TEXT[], -- Areas in Malta they serve
  certifications TEXT[], -- Professional certifications
  logo_url VARCHAR(500),
  
  -- Status
  active BOOLEAN DEFAULT true,
  
  CONSTRAINT valid_supplier_email CHECK (contact_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Create quotes table (for future use)
CREATE TABLE IF NOT EXISTS quotes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  
  -- Relationships
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  
  -- Quote details
  quote_amount DECIMAL(10, 2),
  valid_until DATE,
  quote_details JSONB, -- Store detailed quote information
  
  -- Status
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'accepted', 'rejected')),
  
  -- Constraints
  UNIQUE(lead_id, supplier_id) -- One quote per supplier per lead
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_location ON leads(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);

CREATE INDEX IF NOT EXISTS idx_suppliers_active ON suppliers(active) WHERE active = true;
CREATE INDEX IF NOT EXISTS idx_suppliers_company_name ON suppliers(company_name);

CREATE INDEX IF NOT EXISTS idx_quotes_lead_id ON quotes(lead_id);
CREATE INDEX IF NOT EXISTS idx_quotes_supplier_id ON quotes(supplier_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON quotes(status);

-- Enable Row Level Security (RLS)
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (adjust based on your security requirements)
-- For MVP, we'll allow public read/write to leads and suppliers
-- In production, you'd want more restrictive policies

-- Leads policies
CREATE POLICY "Allow public read on leads" ON leads
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert on leads" ON leads
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update on leads" ON leads
  FOR UPDATE USING (true);

-- Suppliers policies  
CREATE POLICY "Allow public read on active suppliers" ON suppliers
  FOR SELECT USING (active = true);

CREATE POLICY "Allow authenticated insert on suppliers" ON suppliers
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated update on suppliers" ON suppliers
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Quotes policies
CREATE POLICY "Allow public read on quotes" ON quotes
  FOR SELECT USING (true);

CREATE POLICY "Allow authenticated insert on quotes" ON quotes
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated update on quotes" ON quotes
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON suppliers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quotes_updated_at BEFORE UPDATE ON quotes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample suppliers for testing
INSERT INTO suppliers (company_name, contact_email, contact_phone, website, description, service_areas, certifications, active) VALUES
('Malta Solar Solutions', 'info@maltasolar.com', '+356 21 234 567', 'https://maltasolar.com', 'Leading solar installer in Malta with 10+ years experience', ARRAY['Valletta', 'Sliema', 'St. Julians', 'Birkirkara'], ARRAY['REWS Certified', 'MEPA Approved'], true),
('EcoEnergy Malta', 'contact@ecoenergy.mt', '+356 79 123 456', 'https://ecoenergy.mt', 'Sustainable energy solutions for residential and commercial properties', ARRAY['Qormi', 'Zejtun', 'Marsaxlokk', 'Birzebbugia'], ARRAY['REWS Certified', 'ISO 9001'], true),
('SunPower Malta', 'hello@sunpower.mt', '+356 99 876 543', 'https://sunpower.mt', 'Premium solar installations with 25-year warranties', ARRAY['Mdina', 'Rabat', 'Mosta', 'Naxxar'], ARRAY['REWS Certified', 'SolarPower Europe Member'], true),
('Island Solar Co.', 'info@islandsolar.com.mt', '+356 21 555 777', 'https://islandsolar.com.mt', 'Specializing in complex roof installations and heritage buildings', ARRAY['Gozo', 'Comino'], ARRAY['REWS Certified', 'Heritage Buildings Specialist'], true);

-- Create a view for lead statistics (useful for admin dashboard)
CREATE OR REPLACE VIEW lead_statistics AS
SELECT 
  COUNT(*) as total_leads,
  COUNT(*) FILTER (WHERE status = 'new') as new_leads,
  COUNT(*) FILTER (WHERE status = 'contacted') as contacted_leads,
  COUNT(*) FILTER (WHERE status = 'converted') as converted_leads,
  COUNT(*) FILTER (WHERE status = 'lost') as lost_leads,
  ROUND(AVG(system_size_kw), 2) as avg_system_size,
  ROUND(AVG(annual_savings_eur), 0) as avg_annual_savings,
  COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') as leads_this_week,
  COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '30 days') as leads_this_month
FROM leads;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Malta Solar Platform database schema created successfully!';
    RAISE NOTICE 'Tables created: leads, suppliers, quotes';
    RAISE NOTICE 'Sample suppliers inserted: 4 companies';
    RAISE NOTICE 'RLS policies enabled for security';
END $$;