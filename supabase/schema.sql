-- Equine Manager Database Schema
-- Run this in Supabase SQL Editor to set up your database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- OWNERS TABLE
-- ============================================
CREATE TABLE owners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT,
    payment_terms TEXT, -- e.g., "Net 30", "Due on receipt"
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- FIELDS TABLE
-- ============================================
CREATE TABLE fields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    farm_name TEXT,
    size_acres DECIMAL(10,2),
    max_capacity INTEGER DEFAULT 10,
    field_score INTEGER CHECK (field_score >= 1 AND field_score <= 10), -- 1-10 grass quality
    current_crop TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Field history for crop rotation tracking
CREATE TABLE field_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    field_id UUID REFERENCES fields(id) ON DELETE CASCADE,
    year INTEGER NOT NULL,
    crop_type TEXT,
    field_score INTEGER,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- STABLES TABLE
-- ============================================
CREATE TABLE stables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    farm_name TEXT,
    capacity INTEGER DEFAULT 1,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- LIVESTOCK TABLE
-- ============================================
CREATE TABLE livestock (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    animal_type TEXT DEFAULT 'Horse', -- Horse, Pony, Donkey, etc.
    breed TEXT,
    date_of_birth DATE,
    sex TEXT CHECK (sex IN ('Mare', 'Stallion', 'Gelding', 'Colt', 'Filly', 'Unknown')),
    color TEXT,
    microchip_number TEXT,
    passport_number TEXT,
    owner_id UUID REFERENCES owners(id) ON DELETE SET NULL,
    
    -- Current location (either field or stable, not both)
    current_field_id UUID REFERENCES fields(id) ON DELETE SET NULL,
    current_stable_id UUID REFERENCES stables(id) ON DELETE SET NULL,
    
    -- Pricing (client-specific rates)
    field_rate_weekly DECIMAL(10,2),
    stable_rate_weekly DECIMAL(10,2),
    field_rate_daily DECIMAL(10,2),
    stable_rate_daily DECIMAL(10,2),
    
    -- Care details
    feed_requirements TEXT,
    special_instructions TEXT,
    notes TEXT,
    
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT location_check CHECK (
        (current_field_id IS NULL OR current_stable_id IS NULL)
    )
);

-- ============================================
-- LOCATION HISTORY TABLE
-- ============================================
CREATE TABLE location_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    livestock_id UUID REFERENCES livestock(id) ON DELETE CASCADE,
    location_type TEXT CHECK (location_type IN ('field', 'stable', 'off_site')),
    field_id UUID REFERENCES fields(id) ON DELETE SET NULL,
    stable_id UUID REFERENCES stables(id) ON DELETE SET NULL,
    arrival_date DATE NOT NULL,
    departure_date DATE,
    rate_type TEXT CHECK (rate_type IN ('daily', 'weekly')),
    rate_amount DECIMAL(10,2),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- VACCINATIONS TABLE
-- ============================================
CREATE TABLE vaccination_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE, -- Flu, Tetanus, Worming, etc.
    default_interval_days INTEGER, -- Standard interval between doses
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert common vaccination types
INSERT INTO vaccination_types (name, default_interval_days) VALUES
    ('Flu', 180),
    ('Tetanus', 730),
    ('Worming', 90),
    ('Strangles', 365),
    ('EHV (Herpes)', 180);

CREATE TABLE vaccinations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    livestock_id UUID REFERENCES livestock(id) ON DELETE CASCADE,
    vaccination_type_id UUID REFERENCES vaccination_types(id) ON DELETE CASCADE,
    date_given DATE NOT NULL,
    next_due_date DATE,
    administered_by TEXT,
    batch_number TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DOCUMENTS/PHOTOS TABLE
-- ============================================
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    livestock_id UUID REFERENCES livestock(id) ON DELETE CASCADE,
    document_type TEXT CHECK (document_type IN ('passport', 'photo', 'vet_report', 'other')),
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL, -- Supabase storage path
    file_size INTEGER,
    mime_type TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INVOICES TABLE
-- ============================================
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_number TEXT NOT NULL UNIQUE,
    owner_id UUID REFERENCES owners(id) ON DELETE SET NULL,
    invoice_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE,
    period_start DATE,
    period_end DATE,
    subtotal DECIMAL(10,2) DEFAULT 0,
    tax_rate DECIMAL(5,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) DEFAULT 0,
    status TEXT CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')) DEFAULT 'draft',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE invoice_line_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    livestock_id UUID REFERENCES livestock(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    quantity DECIMAL(10,2) DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    line_type TEXT CHECK (line_type IN ('location', 'additional', 'other')) DEFAULT 'other',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- GRAZING LOG TABLE (for field usage tracking)
-- ============================================
CREATE TABLE grazing_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    field_id UUID REFERENCES fields(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    livestock_count INTEGER NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(field_id, date)
);

-- ============================================
-- VIEWS
-- ============================================

-- View: Vaccinations due in next 30 days
CREATE OR REPLACE VIEW vaccinations_due AS
SELECT 
    v.id,
    v.livestock_id,
    l.name AS livestock_name,
    o.name AS owner_name,
    vt.name AS vaccination_name,
    v.date_given AS last_given,
    v.next_due_date,
    v.next_due_date - CURRENT_DATE AS days_until_due
FROM vaccinations v
JOIN livestock l ON v.livestock_id = l.id
JOIN vaccination_types vt ON v.vaccination_type_id = vt.id
LEFT JOIN owners o ON l.owner_id = o.id
WHERE v.next_due_date IS NOT NULL
    AND v.next_due_date <= CURRENT_DATE + INTERVAL '30 days'
    AND l.is_active = TRUE
ORDER BY v.next_due_date;

-- View: Current field occupancy
CREATE OR REPLACE VIEW field_occupancy AS
SELECT 
    f.id,
    f.name,
    f.farm_name,
    f.size_acres,
    f.max_capacity,
    f.field_score,
    COUNT(l.id) AS current_count,
    f.max_capacity - COUNT(l.id) AS available_spaces,
    ARRAY_AGG(l.name) FILTER (WHERE l.id IS NOT NULL) AS livestock_names
FROM fields f
LEFT JOIN livestock l ON l.current_field_id = f.id AND l.is_active = TRUE
GROUP BY f.id;

-- View: Livestock with location details
CREATE OR REPLACE VIEW livestock_details AS
SELECT 
    l.*,
    o.name AS owner_name,
    o.email AS owner_email,
    o.phone AS owner_phone,
    f.name AS field_name,
    s.name AS stable_name,
    CASE 
        WHEN l.current_field_id IS NOT NULL THEN 'Field: ' || f.name
        WHEN l.current_stable_id IS NOT NULL THEN 'Stable: ' || s.name
        ELSE 'Off-site'
    END AS current_location
FROM livestock l
LEFT JOIN owners o ON l.owner_id = o.id
LEFT JOIN fields f ON l.current_field_id = f.id
LEFT JOIN stables s ON l.current_stable_id = s.id;

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to generate invoice number
CREATE OR REPLACE FUNCTION generate_invoice_number()
RETURNS TEXT AS $$
DECLARE
    year_part TEXT;
    seq_num INTEGER;
    new_number TEXT;
BEGIN
    year_part := TO_CHAR(CURRENT_DATE, 'YYYY');
    
    SELECT COALESCE(MAX(CAST(SUBSTRING(invoice_number FROM 6) AS INTEGER)), 0) + 1
    INTO seq_num
    FROM invoices
    WHERE invoice_number LIKE 'INV-' || year_part || '-%';
    
    new_number := 'INV-' || year_part || '-' || LPAD(seq_num::TEXT, 4, '0');
    RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate days grazed for a field
CREATE OR REPLACE FUNCTION calculate_grazing_days(
    p_field_id UUID,
    p_start_date DATE DEFAULT NULL,
    p_end_date DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE (
    total_animal_days BIGINT,
    unique_animals BIGINT,
    avg_daily_count NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        SUM(gl.livestock_count)::BIGINT AS total_animal_days,
        COUNT(DISTINCT lh.livestock_id)::BIGINT AS unique_animals,
        AVG(gl.livestock_count)::NUMERIC AS avg_daily_count
    FROM grazing_log gl
    LEFT JOIN location_history lh ON lh.field_id = p_field_id
    WHERE gl.field_id = p_field_id
        AND gl.date >= COALESCE(p_start_date, '1900-01-01')
        AND gl.date <= p_end_date;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_owners_updated_at
    BEFORE UPDATE ON owners
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_fields_updated_at
    BEFORE UPDATE ON fields
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_stables_updated_at
    BEFORE UPDATE ON stables
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_livestock_updated_at
    BEFORE UPDATE ON livestock
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_invoices_updated_at
    BEFORE UPDATE ON invoices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Trigger to auto-create location history when livestock location changes
CREATE OR REPLACE FUNCTION track_location_change()
RETURNS TRIGGER AS $$
BEGIN
    -- Close previous location record if exists
    IF OLD.current_field_id IS DISTINCT FROM NEW.current_field_id 
       OR OLD.current_stable_id IS DISTINCT FROM NEW.current_stable_id THEN
        
        -- Close the old location record
        UPDATE location_history
        SET departure_date = CURRENT_DATE
        WHERE livestock_id = NEW.id
            AND departure_date IS NULL;
        
        -- Create new location record
        IF NEW.current_field_id IS NOT NULL THEN
            INSERT INTO location_history (
                livestock_id, location_type, field_id, arrival_date,
                rate_type, rate_amount
            ) VALUES (
                NEW.id, 'field', NEW.current_field_id, CURRENT_DATE,
                'weekly', NEW.field_rate_weekly
            );
        ELSIF NEW.current_stable_id IS NOT NULL THEN
            INSERT INTO location_history (
                livestock_id, location_type, stable_id, arrival_date,
                rate_type, rate_amount
            ) VALUES (
                NEW.id, 'stable', NEW.current_stable_id, CURRENT_DATE,
                'weekly', NEW.stable_rate_weekly
            );
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER track_livestock_location
    AFTER UPDATE ON livestock
    FOR EACH ROW EXECUTE FUNCTION track_location_change();

-- ============================================
-- ROW LEVEL SECURITY (optional, for future multi-tenant)
-- ============================================
-- Enable RLS on all tables (disabled by default for single-user)
-- ALTER TABLE owners ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE fields ENABLE ROW LEVEL SECURITY;
-- etc.

-- ============================================
-- STORAGE BUCKET (run separately in Supabase dashboard)
-- ============================================
-- Create a bucket called 'documents' for passport copies and photos
-- Settings: Public = false, File size limit = 10MB
-- Allowed MIME types: image/*, application/pdf

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX idx_livestock_owner ON livestock(owner_id);
CREATE INDEX idx_livestock_field ON livestock(current_field_id);
CREATE INDEX idx_livestock_stable ON livestock(current_stable_id);
CREATE INDEX idx_livestock_active ON livestock(is_active);
CREATE INDEX idx_location_history_livestock ON location_history(livestock_id);
CREATE INDEX idx_location_history_dates ON location_history(arrival_date, departure_date);
CREATE INDEX idx_vaccinations_livestock ON vaccinations(livestock_id);
CREATE INDEX idx_vaccinations_due_date ON vaccinations(next_due_date);
CREATE INDEX idx_invoices_owner ON invoices(owner_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoice_items_invoice ON invoice_line_items(invoice_id);
CREATE INDEX idx_grazing_log_field_date ON grazing_log(field_id, date);
