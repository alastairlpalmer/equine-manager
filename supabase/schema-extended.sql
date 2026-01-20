-- Equine Manager - Extended Schema
-- Run this AFTER schema.sql, schema-herds.sql, and schema-auth.sql
-- This adds: Multi-location, Health Records, Feeding, Breeding, Calendar support

-- ============================================
-- LOCATIONS (Multi-Yard Support)
-- ============================================
CREATE TABLE IF NOT EXISTS locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    notes TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_locations_active ON locations(is_active);

-- Create trigger for locations
DROP TRIGGER IF EXISTS update_locations_updated_at ON locations;
CREATE TRIGGER update_locations_updated_at
    BEFORE UPDATE ON locations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Add location_id to existing tables (safe with IF NOT EXISTS)
ALTER TABLE fields ADD COLUMN IF NOT EXISTS location_id UUID REFERENCES locations(id) ON DELETE SET NULL;
ALTER TABLE stables ADD COLUMN IF NOT EXISTS location_id UUID REFERENCES locations(id) ON DELETE SET NULL;
ALTER TABLE livestock ADD COLUMN IF NOT EXISTS location_id UUID REFERENCES locations(id) ON DELETE SET NULL;
ALTER TABLE herds ADD COLUMN IF NOT EXISTS location_id UUID REFERENCES locations(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_fields_location ON fields(location_id);
CREATE INDEX IF NOT EXISTS idx_stables_location ON stables(location_id);
CREATE INDEX IF NOT EXISTS idx_livestock_location ON livestock(location_id);
CREATE INDEX IF NOT EXISTS idx_herds_location ON herds(location_id);

-- User's current/preferred location
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS current_location_id UUID REFERENCES locations(id) ON DELETE SET NULL;

-- Enable RLS on locations
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view locations" ON locations;
CREATE POLICY "Users can view locations" ON locations FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Users can manage locations" ON locations;
CREATE POLICY "Users can manage locations" ON locations FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================
-- VET VISITS
-- ============================================
CREATE TABLE IF NOT EXISTS vet_visits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    livestock_id UUID NOT NULL REFERENCES livestock(id) ON DELETE CASCADE,
    location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
    visit_date DATE NOT NULL,
    vet_name TEXT,
    vet_practice TEXT,
    reason TEXT NOT NULL,
    diagnosis TEXT,
    treatment TEXT,
    medications TEXT,
    cost DECIMAL(10,2),
    follow_up_date DATE,
    follow_up_completed BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vet_visits_livestock ON vet_visits(livestock_id);
CREATE INDEX IF NOT EXISTS idx_vet_visits_date ON vet_visits(visit_date);
CREATE INDEX IF NOT EXISTS idx_vet_visits_location ON vet_visits(location_id);
CREATE INDEX IF NOT EXISTS idx_vet_visits_follow_up ON vet_visits(follow_up_date) WHERE follow_up_completed = FALSE;

DROP TRIGGER IF EXISTS update_vet_visits_updated_at ON vet_visits;
CREATE TRIGGER update_vet_visits_updated_at
    BEFORE UPDATE ON vet_visits
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE vet_visits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view vet_visits" ON vet_visits;
CREATE POLICY "Users can view vet_visits" ON vet_visits FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Users can manage vet_visits" ON vet_visits;
CREATE POLICY "Users can manage vet_visits" ON vet_visits FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Vet visit details view
CREATE OR REPLACE VIEW vet_visit_details AS
SELECT 
    v.*,
    l.name AS livestock_name,
    l.animal_type,
    loc.name AS location_name
FROM vet_visits v
JOIN livestock l ON v.livestock_id = l.id
LEFT JOIN locations loc ON v.location_id = loc.id;

-- ============================================
-- FARRIER VISITS
-- ============================================
CREATE TABLE IF NOT EXISTS farrier_visits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    livestock_id UUID NOT NULL REFERENCES livestock(id) ON DELETE CASCADE,
    location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
    visit_date DATE NOT NULL,
    farrier_name TEXT,
    service_type TEXT NOT NULL DEFAULT 'trim',
    cost DECIMAL(10,2),
    next_due_date DATE,
    condition_notes TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_farrier_visits_livestock ON farrier_visits(livestock_id);
CREATE INDEX IF NOT EXISTS idx_farrier_visits_date ON farrier_visits(visit_date);
CREATE INDEX IF NOT EXISTS idx_farrier_visits_next ON farrier_visits(next_due_date);
CREATE INDEX IF NOT EXISTS idx_farrier_visits_location ON farrier_visits(location_id);

DROP TRIGGER IF EXISTS update_farrier_visits_updated_at ON farrier_visits;
CREATE TRIGGER update_farrier_visits_updated_at
    BEFORE UPDATE ON farrier_visits
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE farrier_visits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view farrier_visits" ON farrier_visits;
CREATE POLICY "Users can view farrier_visits" ON farrier_visits FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Users can manage farrier_visits" ON farrier_visits;
CREATE POLICY "Users can manage farrier_visits" ON farrier_visits FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Farrier visit details view
CREATE OR REPLACE VIEW farrier_visit_details AS
SELECT 
    f.*,
    l.name AS livestock_name,
    l.animal_type,
    loc.name AS location_name,
    CASE 
        WHEN f.next_due_date IS NOT NULL 
        THEN f.next_due_date - CURRENT_DATE 
        ELSE NULL 
    END AS days_until_due
FROM farrier_visits f
JOIN livestock l ON f.livestock_id = l.id
LEFT JOIN locations loc ON f.location_id = loc.id;

-- ============================================
-- WORMING RECORDS
-- ============================================
CREATE TABLE IF NOT EXISTS worming_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    livestock_id UUID NOT NULL REFERENCES livestock(id) ON DELETE CASCADE,
    location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
    date_given DATE NOT NULL,
    product_name TEXT NOT NULL,
    active_ingredient TEXT,
    dose TEXT,
    weight_at_dosing TEXT,
    batch_number TEXT,
    next_due_date DATE,
    fec_before INTEGER,
    fec_after INTEGER,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_worming_records_livestock ON worming_records(livestock_id);
CREATE INDEX IF NOT EXISTS idx_worming_records_date ON worming_records(date_given);
CREATE INDEX IF NOT EXISTS idx_worming_records_next ON worming_records(next_due_date);
CREATE INDEX IF NOT EXISTS idx_worming_records_location ON worming_records(location_id);

DROP TRIGGER IF EXISTS update_worming_records_updated_at ON worming_records;
CREATE TRIGGER update_worming_records_updated_at
    BEFORE UPDATE ON worming_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE worming_records ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view worming_records" ON worming_records;
CREATE POLICY "Users can view worming_records" ON worming_records FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Users can manage worming_records" ON worming_records;
CREATE POLICY "Users can manage worming_records" ON worming_records FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Worming record details view
CREATE OR REPLACE VIEW worming_record_details AS
SELECT 
    w.*,
    l.name AS livestock_name,
    l.animal_type,
    loc.name AS location_name,
    CASE 
        WHEN w.next_due_date IS NOT NULL 
        THEN w.next_due_date - CURRENT_DATE 
        ELSE NULL 
    END AS days_until_due
FROM worming_records w
JOIN livestock l ON w.livestock_id = l.id
LEFT JOIN locations loc ON w.location_id = loc.id;

-- ============================================
-- HEALTH INCIDENTS
-- ============================================
CREATE TABLE IF NOT EXISTS health_incidents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    livestock_id UUID NOT NULL REFERENCES livestock(id) ON DELETE CASCADE,
    location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
    incident_date DATE NOT NULL,
    incident_type TEXT NOT NULL DEFAULT 'other',
    title TEXT NOT NULL,
    description TEXT,
    severity TEXT,
    body_location TEXT,
    treatment TEXT,
    resolved_date DATE,
    outcome TEXT,
    vet_called BOOLEAN DEFAULT FALSE,
    vet_visit_id UUID REFERENCES vet_visits(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_health_incidents_livestock ON health_incidents(livestock_id);
CREATE INDEX IF NOT EXISTS idx_health_incidents_date ON health_incidents(incident_date);
CREATE INDEX IF NOT EXISTS idx_health_incidents_type ON health_incidents(incident_type);
CREATE INDEX IF NOT EXISTS idx_health_incidents_location ON health_incidents(location_id);
CREATE INDEX IF NOT EXISTS idx_health_incidents_ongoing ON health_incidents(resolved_date) WHERE resolved_date IS NULL;

DROP TRIGGER IF EXISTS update_health_incidents_updated_at ON health_incidents;
CREATE TRIGGER update_health_incidents_updated_at
    BEFORE UPDATE ON health_incidents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE health_incidents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view health_incidents" ON health_incidents;
CREATE POLICY "Users can view health_incidents" ON health_incidents FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Users can manage health_incidents" ON health_incidents;
CREATE POLICY "Users can manage health_incidents" ON health_incidents FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Health incident details view
CREATE OR REPLACE VIEW health_incident_details AS
SELECT 
    h.*,
    l.name AS livestock_name,
    l.animal_type,
    loc.name AS location_name,
    (h.resolved_date IS NULL) AS is_ongoing
FROM health_incidents h
JOIN livestock l ON h.livestock_id = l.id
LEFT JOIN locations loc ON h.location_id = loc.id;

-- Health incident photos
CREATE TABLE IF NOT EXISTS health_incident_photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id UUID NOT NULL REFERENCES health_incidents(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    filename TEXT NOT NULL,
    caption TEXT,
    taken_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_health_incident_photos_incident ON health_incident_photos(incident_id);

ALTER TABLE health_incident_photos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view health_incident_photos" ON health_incident_photos;
CREATE POLICY "Users can view health_incident_photos" ON health_incident_photos FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Users can manage health_incident_photos" ON health_incident_photos;
CREATE POLICY "Users can manage health_incident_photos" ON health_incident_photos FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================
-- FEEDING PLANS
-- ============================================
CREATE TABLE IF NOT EXISTS feeding_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    livestock_id UUID NOT NULL REFERENCES livestock(id) ON DELETE CASCADE,
    location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
    morning_hay TEXT,
    morning_hay_amount TEXT,
    morning_hard_feed TEXT,
    morning_hard_feed_amount TEXT,
    morning_supplements TEXT,
    lunch_hay TEXT,
    lunch_hay_amount TEXT,
    lunch_hard_feed TEXT,
    lunch_hard_feed_amount TEXT,
    lunch_supplements TEXT,
    evening_hay TEXT,
    evening_hay_amount TEXT,
    evening_hard_feed TEXT,
    evening_hard_feed_amount TEXT,
    evening_supplements TEXT,
    water_notes TEXT,
    special_instructions TEXT,
    dietary_restrictions TEXT,
    feeding_notes TEXT,
    is_current BOOLEAN DEFAULT TRUE,
    effective_from DATE,
    effective_until DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feeding_plans_livestock ON feeding_plans(livestock_id);
CREATE INDEX IF NOT EXISTS idx_feeding_plans_current ON feeding_plans(is_current) WHERE is_current = TRUE;
CREATE INDEX IF NOT EXISTS idx_feeding_plans_location ON feeding_plans(location_id);

DROP TRIGGER IF EXISTS update_feeding_plans_updated_at ON feeding_plans;
CREATE TRIGGER update_feeding_plans_updated_at
    BEFORE UPDATE ON feeding_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE feeding_plans ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view feeding_plans" ON feeding_plans;
CREATE POLICY "Users can view feeding_plans" ON feeding_plans FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Users can manage feeding_plans" ON feeding_plans;
CREATE POLICY "Users can manage feeding_plans" ON feeding_plans FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Current feeding plans view
CREATE OR REPLACE VIEW current_feeding_plans AS
SELECT 
    fp.*,
    l.name AS livestock_name,
    l.animal_type,
    l.current_field_id,
    l.current_stable_id,
    f.name AS field_name,
    s.name AS stable_name,
    loc.name AS location_name
FROM feeding_plans fp
JOIN livestock l ON fp.livestock_id = l.id
LEFT JOIN fields f ON l.current_field_id = f.id
LEFT JOIN stables s ON l.current_stable_id = s.id
LEFT JOIN locations loc ON fp.location_id = loc.id
WHERE fp.is_current = TRUE;

-- ============================================
-- BREEDING RECORDS
-- ============================================
CREATE TABLE IF NOT EXISTS breeding_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mare_id UUID NOT NULL REFERENCES livestock(id) ON DELETE CASCADE,
    stallion_id UUID REFERENCES livestock(id) ON DELETE SET NULL,
    stallion_name TEXT,
    stallion_breed TEXT,
    stallion_reg_number TEXT,
    location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
    covering_date DATE NOT NULL,
    covering_type TEXT,
    stud_farm TEXT,
    stud_fee DECIMAL(10,2),
    vet_checked BOOLEAN DEFAULT FALSE,
    first_scan_date DATE,
    first_scan_result TEXT,
    second_scan_date DATE,
    second_scan_result TEXT,
    pregnancy_confirmed BOOLEAN,
    expected_foaling_date DATE,
    outcome TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_breeding_records_mare ON breeding_records(mare_id);
CREATE INDEX IF NOT EXISTS idx_breeding_records_stallion ON breeding_records(stallion_id);
CREATE INDEX IF NOT EXISTS idx_breeding_records_date ON breeding_records(covering_date);
CREATE INDEX IF NOT EXISTS idx_breeding_records_location ON breeding_records(location_id);
CREATE INDEX IF NOT EXISTS idx_breeding_records_foaling ON breeding_records(expected_foaling_date) 
    WHERE pregnancy_confirmed = TRUE AND outcome IS NULL;

DROP TRIGGER IF EXISTS update_breeding_records_updated_at ON breeding_records;
CREATE TRIGGER update_breeding_records_updated_at
    BEFORE UPDATE ON breeding_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE breeding_records ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view breeding_records" ON breeding_records;
CREATE POLICY "Users can view breeding_records" ON breeding_records FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Users can manage breeding_records" ON breeding_records;
CREATE POLICY "Users can manage breeding_records" ON breeding_records FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Breeding record details view
CREATE OR REPLACE VIEW breeding_record_details AS
SELECT 
    br.*,
    m.name AS mare_name,
    m.breed AS mare_breed,
    COALESCE(s.name, br.stallion_name) AS resolved_stallion_name,
    COALESCE(s.breed, br.stallion_breed) AS resolved_stallion_breed,
    loc.name AS location_name,
    CASE
        WHEN br.outcome IS NOT NULL THEN br.outcome
        WHEN br.pregnancy_confirmed = TRUE THEN 'pregnant'
        WHEN br.first_scan_result = 'positive' THEN 'scanned positive'
        WHEN br.first_scan_date IS NOT NULL THEN 'scanned'
        ELSE 'covered'
    END AS status
FROM breeding_records br
JOIN livestock m ON br.mare_id = m.id
LEFT JOIN livestock s ON br.stallion_id = s.id
LEFT JOIN locations loc ON br.location_id = loc.id;

-- ============================================
-- FOALING RECORDS
-- ============================================
CREATE TABLE IF NOT EXISTS foaling_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    breeding_record_id UUID REFERENCES breeding_records(id) ON DELETE SET NULL,
    mare_id UUID NOT NULL REFERENCES livestock(id) ON DELETE CASCADE,
    foal_id UUID REFERENCES livestock(id) ON DELETE SET NULL,
    location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
    foaling_date DATE NOT NULL,
    foaling_time TIME,
    gestation_days INTEGER,
    presentation TEXT,
    foal_sex TEXT,
    foal_color TEXT,
    foal_markings TEXT,
    birth_weight_kg DECIMAL(5,2),
    stood_time TEXT,
    nursed_time TEXT,
    placenta_passed BOOLEAN,
    placenta_time TEXT,
    meconium_passed BOOLEAN,
    colostrum_quality TEXT,
    igg_tested BOOLEAN,
    igg_result DECIMAL(6,2),
    vet_attended BOOLEAN DEFAULT FALSE,
    complications TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_foaling_records_mare ON foaling_records(mare_id);
CREATE INDEX IF NOT EXISTS idx_foaling_records_foal ON foaling_records(foal_id);
CREATE INDEX IF NOT EXISTS idx_foaling_records_breeding ON foaling_records(breeding_record_id);
CREATE INDEX IF NOT EXISTS idx_foaling_records_date ON foaling_records(foaling_date);
CREATE INDEX IF NOT EXISTS idx_foaling_records_location ON foaling_records(location_id);

DROP TRIGGER IF EXISTS update_foaling_records_updated_at ON foaling_records;
CREATE TRIGGER update_foaling_records_updated_at
    BEFORE UPDATE ON foaling_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE foaling_records ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view foaling_records" ON foaling_records;
CREATE POLICY "Users can view foaling_records" ON foaling_records FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Users can manage foaling_records" ON foaling_records;
CREATE POLICY "Users can manage foaling_records" ON foaling_records FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Foaling record details view
CREATE OR REPLACE VIEW foaling_record_details AS
SELECT 
    fr.*,
    m.name AS mare_name,
    f.name AS foal_name,
    loc.name AS location_name
FROM foaling_records fr
JOIN livestock m ON fr.mare_id = m.id
LEFT JOIN livestock f ON fr.foal_id = f.id
LEFT JOIN locations loc ON fr.location_id = loc.id;

-- ============================================
-- CALENDAR EVENTS VIEW
-- ============================================
CREATE OR REPLACE VIEW calendar_events AS
-- Vaccinations due
SELECT 
    'vaccination' AS event_type,
    vd.livestock_id,
    vd.name AS livestock_name,
    vd.due_date AS event_date,
    vd.type_name AS title,
    'Vaccination due' AS description,
    NULL::uuid AS location_id
FROM vaccinations_due vd
WHERE vd.due_date IS NOT NULL

UNION ALL

-- Vet follow-ups
SELECT 
    'vet_followup' AS event_type,
    v.livestock_id,
    l.name AS livestock_name,
    v.follow_up_date AS event_date,
    'Vet follow-up' AS title,
    v.reason AS description,
    v.location_id
FROM vet_visits v
JOIN livestock l ON v.livestock_id = l.id
WHERE v.follow_up_date IS NOT NULL AND v.follow_up_completed = FALSE

UNION ALL

-- Farrier due
SELECT 
    'farrier' AS event_type,
    f.livestock_id,
    l.name AS livestock_name,
    f.next_due_date AS event_date,
    'Farrier due' AS title,
    f.service_type AS description,
    f.location_id
FROM farrier_visits f
JOIN livestock l ON f.livestock_id = l.id
WHERE f.next_due_date IS NOT NULL
AND f.id = (
    SELECT id FROM farrier_visits f2 
    WHERE f2.livestock_id = f.livestock_id 
    ORDER BY f2.visit_date DESC LIMIT 1
)

UNION ALL

-- Worming due
SELECT 
    'worming' AS event_type,
    w.livestock_id,
    l.name AS livestock_name,
    w.next_due_date AS event_date,
    'Worming due' AS title,
    w.product_name AS description,
    w.location_id
FROM worming_records w
JOIN livestock l ON w.livestock_id = l.id
WHERE w.next_due_date IS NOT NULL
AND w.id = (
    SELECT id FROM worming_records w2 
    WHERE w2.livestock_id = w.livestock_id 
    ORDER BY w2.date_given DESC LIMIT 1
)

UNION ALL

-- Expected foalings
SELECT 
    'foaling' AS event_type,
    br.mare_id AS livestock_id,
    m.name AS livestock_name,
    br.expected_foaling_date AS event_date,
    'Expected foaling' AS title,
    COALESCE(s.name, br.stallion_name, 'Unknown stallion') AS description,
    br.location_id
FROM breeding_records br
JOIN livestock m ON br.mare_id = m.id
LEFT JOIN livestock s ON br.stallion_id = s.id
WHERE br.expected_foaling_date IS NOT NULL 
AND br.pregnancy_confirmed = TRUE 
AND br.outcome IS NULL;

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Get the next farrier due date for a horse
CREATE OR REPLACE FUNCTION get_next_farrier_due(p_livestock_id UUID)
RETURNS DATE AS $$
    SELECT next_due_date 
    FROM farrier_visits 
    WHERE livestock_id = p_livestock_id 
    ORDER BY visit_date DESC 
    LIMIT 1;
$$ LANGUAGE SQL STABLE;

-- Get the next worming due date for a horse
CREATE OR REPLACE FUNCTION get_next_worming_due(p_livestock_id UUID)
RETURNS DATE AS $$
    SELECT next_due_date 
    FROM worming_records 
    WHERE livestock_id = p_livestock_id 
    ORDER BY date_given DESC 
    LIMIT 1;
$$ LANGUAGE SQL STABLE;

-- ============================================
-- STORAGE BUCKET FOR HEALTH PHOTOS
-- ============================================
-- Run this in Supabase Dashboard > Storage:
-- Create bucket: health-photos
-- Public: false
-- File size limit: 5MB
-- Allowed MIME types: image/*
