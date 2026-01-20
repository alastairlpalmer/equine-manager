-- Equine Manager - Additional Schema for Herds and Field Combinations
-- Run this AFTER the main schema.sql

-- ============================================
-- HERDS TABLE
-- ============================================
CREATE TABLE herds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    notes TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add herd_id to livestock table
ALTER TABLE livestock ADD COLUMN herd_id UUID REFERENCES herds(id) ON DELETE SET NULL;
CREATE INDEX idx_livestock_herd ON livestock(herd_id);

-- ============================================
-- FIELD COMBINATIONS TABLE
-- ============================================
-- When fields are combined (gates open between them), they act as one grazing area
CREATE TABLE field_combinations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL, -- e.g., "North Grazing Area"
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE, -- FALSE when gates are closed
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Junction table for which fields are in each combination
CREATE TABLE field_combination_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    combination_id UUID REFERENCES field_combinations(id) ON DELETE CASCADE,
    field_id UUID REFERENCES fields(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(combination_id, field_id)
);

CREATE INDEX idx_field_combo_members_combo ON field_combination_members(combination_id);
CREATE INDEX idx_field_combo_members_field ON field_combination_members(field_id);

-- ============================================
-- VIEWS
-- ============================================

-- View: Herds with member count and current fields
CREATE OR REPLACE VIEW herd_details AS
SELECT 
    h.id,
    h.name,
    h.description,
    h.notes,
    h.is_active,
    h.created_at,
    h.updated_at,
    COUNT(l.id) AS member_count,
    ARRAY_AGG(DISTINCT l.name ORDER BY l.name) FILTER (WHERE l.id IS NOT NULL) AS member_names,
    ARRAY_AGG(DISTINCT f.name ORDER BY f.name) FILTER (WHERE f.id IS NOT NULL) AS current_fields
FROM herds h
LEFT JOIN livestock l ON l.herd_id = h.id AND l.is_active = TRUE
LEFT JOIN fields f ON l.current_field_id = f.id
GROUP BY h.id;

-- View: Field combinations with total capacity and current count
CREATE OR REPLACE VIEW field_combination_details AS
SELECT 
    fc.id,
    fc.name,
    fc.description,
    fc.is_active,
    fc.created_at,
    fc.updated_at,
    COUNT(DISTINCT fcm.field_id) AS field_count,
    ARRAY_AGG(DISTINCT f.name ORDER BY f.name) FILTER (WHERE f.id IS NOT NULL) AS field_names,
    ARRAY_AGG(DISTINCT f.id) FILTER (WHERE f.id IS NOT NULL) AS field_ids,
    COALESCE(SUM(DISTINCT f.size_acres), 0) AS total_acres,
    COALESCE(SUM(DISTINCT f.max_capacity), 0) AS total_capacity,
    COUNT(DISTINCT l.id) AS current_livestock_count
FROM field_combinations fc
LEFT JOIN field_combination_members fcm ON fcm.combination_id = fc.id
LEFT JOIN fields f ON fcm.field_id = f.id
LEFT JOIN livestock l ON l.current_field_id = f.id AND l.is_active = TRUE
GROUP BY fc.id;

-- Update field_occupancy view to include combination info
DROP VIEW IF EXISTS field_occupancy;
CREATE OR REPLACE VIEW field_occupancy AS
SELECT 
    f.id,
    f.name,
    f.farm_name,
    f.size_acres,
    f.max_capacity,
    f.field_score,
    f.current_crop,
    f.notes,
    f.created_at,
    f.updated_at,
    COUNT(l.id) AS current_count,
    f.max_capacity - COUNT(l.id) AS available_spaces,
    ARRAY_AGG(l.name ORDER BY l.name) FILTER (WHERE l.id IS NOT NULL) AS livestock_names,
    fc.id AS combination_id,
    fc.name AS combination_name,
    fc.is_active AS combination_is_active
FROM fields f
LEFT JOIN livestock l ON l.current_field_id = f.id AND l.is_active = TRUE
LEFT JOIN field_combination_members fcm ON fcm.field_id = f.id
LEFT JOIN field_combinations fc ON fc.id = fcm.combination_id
GROUP BY f.id, fc.id, fc.name, fc.is_active;

-- Update livestock_details view to include herd info
DROP VIEW IF EXISTS livestock_details;
CREATE OR REPLACE VIEW livestock_details AS
SELECT 
    l.*,
    o.name AS owner_name,
    o.email AS owner_email,
    o.phone AS owner_phone,
    f.name AS field_name,
    s.name AS stable_name,
    h.id AS herd_id,
    h.name AS herd_name,
    CASE 
        WHEN l.current_field_id IS NOT NULL THEN 'Field: ' || f.name
        WHEN l.current_stable_id IS NOT NULL THEN 'Stable: ' || s.name
        ELSE 'Off-site'
    END AS current_location
FROM livestock l
LEFT JOIN owners o ON l.owner_id = o.id
LEFT JOIN fields f ON l.current_field_id = f.id
LEFT JOIN stables s ON l.current_stable_id = s.id
LEFT JOIN herds h ON l.herd_id = h.id;

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to move an entire herd to a new field
CREATE OR REPLACE FUNCTION move_herd_to_field(
    p_herd_id UUID,
    p_field_id UUID
)
RETURNS INTEGER AS $$
DECLARE
    moved_count INTEGER;
BEGIN
    UPDATE livestock
    SET current_field_id = p_field_id,
        current_stable_id = NULL
    WHERE herd_id = p_herd_id
        AND is_active = TRUE;
    
    GET DIAGNOSTICS moved_count = ROW_COUNT;
    RETURN moved_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

CREATE TRIGGER update_herds_updated_at
    BEFORE UPDATE ON herds
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_field_combinations_updated_at
    BEFORE UPDATE ON field_combinations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
