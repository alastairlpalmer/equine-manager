// Database types for Equine Manager

export interface Owner {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  payment_terms: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Field {
  id: string;
  name: string;
  farm_name: string | null;
  size_acres: number | null;
  max_capacity: number;
  field_score: number | null;
  current_crop: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface FieldWithOccupancy extends Field {
  current_count: number;
  available_spaces: number;
  livestock_names: string[] | null;
}

export interface FieldHistory {
  id: string;
  field_id: string;
  year: number;
  crop_type: string | null;
  field_score: number | null;
  notes: string | null;
  created_at: string;
}

export interface Stable {
  id: string;
  name: string;
  farm_name: string | null;
  capacity: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type Sex = 'Mare' | 'Stallion' | 'Gelding' | 'Colt' | 'Filly' | 'Unknown';

export interface Livestock {
  id: string;
  name: string;
  animal_type: string;
  breed: string | null;
  date_of_birth: string | null;
  sex: Sex | null;
  color: string | null;
  microchip_number: string | null;
  passport_number: string | null;
  owner_id: string | null;
  current_field_id: string | null;
  current_stable_id: string | null;
  field_rate_weekly: number | null;
  stable_rate_weekly: number | null;
  field_rate_daily: number | null;
  stable_rate_daily: number | null;
  feed_requirements: string | null;
  special_instructions: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LivestockDetails extends Livestock {
  owner_name: string | null;
  owner_email: string | null;
  owner_phone: string | null;
  field_name: string | null;
  stable_name: string | null;
  current_location: string;
  herd_id: string | null;
  herd_name: string | null;
}

export type LocationType = 'field' | 'stable' | 'off_site';
export type RateType = 'daily' | 'weekly';

export interface LocationHistory {
  id: string;
  livestock_id: string;
  location_type: LocationType;
  field_id: string | null;
  stable_id: string | null;
  arrival_date: string;
  departure_date: string | null;
  rate_type: RateType | null;
  rate_amount: number | null;
  notes: string | null;
  created_at: string;
}

export interface LocationHistoryWithDetails extends LocationHistory {
  field_name?: string;
  stable_name?: string;
}

export interface VaccinationType {
  id: string;
  name: string;
  default_interval_days: number | null;
  created_at: string;
}

export interface Vaccination {
  id: string;
  livestock_id: string;
  vaccination_type_id: string;
  date_given: string;
  next_due_date: string | null;
  administered_by: string | null;
  batch_number: string | null;
  notes: string | null;
  created_at: string;
}

export interface VaccinationWithDetails extends Vaccination {
  vaccination_name: string;
  livestock_name?: string;
  owner_name?: string;
}

export interface VaccinationDue {
  id: string;
  livestock_id: string;
  livestock_name: string;
  owner_name: string | null;
  vaccination_name: string;
  last_given: string;
  next_due_date: string;
  days_until_due: number;
}

export type DocumentType = 'passport' | 'photo' | 'vet_report' | 'other';

export interface Document {
  id: string;
  livestock_id: string;
  document_type: DocumentType;
  file_name: string;
  file_path: string;
  file_size: number | null;
  mime_type: string | null;
  notes: string | null;
  created_at: string;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
export type LineItemType = 'location' | 'additional' | 'other';

export interface Invoice {
  id: string;
  invoice_number: string;
  owner_id: string | null;
  invoice_date: string;
  due_date: string | null;
  period_start: string | null;
  period_end: string | null;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  status: InvoiceStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvoiceWithOwner extends Invoice {
  owner_name: string | null;
  owner_email: string | null;
}

export interface InvoiceLineItem {
  id: string;
  invoice_id: string;
  livestock_id: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
  line_type: LineItemType;
  created_at: string;
}

export interface InvoiceLineItemWithLivestock extends InvoiceLineItem {
  livestock_name?: string;
}

export interface GrazingLog {
  id: string;
  field_id: string;
  date: string;
  livestock_count: number;
  notes: string | null;
  created_at: string;
}

// Form types for creating/updating
export type CreateOwner = Omit<Owner, 'id' | 'created_at' | 'updated_at'>;
export type UpdateOwner = Partial<CreateOwner>;

export type CreateField = Omit<Field, 'id' | 'created_at' | 'updated_at'>;
export type UpdateField = Partial<CreateField>;

export type CreateStable = Omit<Stable, 'id' | 'created_at' | 'updated_at'>;
export type UpdateStable = Partial<CreateStable>;

export type CreateLivestock = Omit<Livestock, 'id' | 'created_at' | 'updated_at'>;
export type UpdateLivestock = Partial<CreateLivestock>;

export type CreateVaccination = Omit<Vaccination, 'id' | 'created_at'>;

export type CreateInvoice = Omit<Invoice, 'id' | 'invoice_number' | 'created_at' | 'updated_at'>;
export type CreateLineItem = Omit<InvoiceLineItem, 'id' | 'created_at'>;

// ============================================
// HERDS
// ============================================

export interface Herd {
  id: string;
  name: string;
  description: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface HerdDetails extends Herd {
  member_count: number;
  member_names: string[] | null;
  current_fields: string[] | null;
}

export type CreateHerd = Omit<Herd, 'id' | 'created_at' | 'updated_at'>;
export type UpdateHerd = Partial<CreateHerd>;

// ============================================
// FIELD COMBINATIONS
// ============================================

export interface FieldCombination {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FieldCombinationDetails extends FieldCombination {
  field_count: number;
  field_names: string[] | null;
  total_acres: number;
  total_capacity: number;
  current_livestock_count: number;
}

export interface FieldCombinationMember {
  id: string;
  combination_id: string;
  field_id: string;
  added_at: string;
}

export type CreateFieldCombination = Omit<FieldCombination, 'id' | 'created_at' | 'updated_at'>;
export type UpdateFieldCombination = Partial<CreateFieldCombination>;

// Extended livestock details with herd info
export interface LivestockDetailsWithHerd extends LivestockDetails {
  herd_id: string | null;
  herd_name: string | null;
}

// Extended field with combination info
export interface FieldWithCombination extends FieldWithOccupancy {
  combination_id: string | null;
  combination_name: string | null;
  linked_field_names: string[] | null;
}

// Dashboard stats
export interface DashboardStats {
  totalLivestock: number;
  activeLivestock: number;
  totalOwners: number;
  totalFields: number;
  totalStables: number;
  totalHerds: number;
  vaccinationsDueSoon: number;
  unpaidInvoices: number;
  unpaidTotal: number;
}

// ============================================
// YARDS (Multi-location)
// ============================================
export interface Yard {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserYard {
  id: string;
  user_id: string;
  yard_id: string;
  is_default: boolean;
  created_at: string;
}

export interface UserYardWithDetails extends UserYard {
  yard: Yard;
}

export type CreateYard = Omit<Yard, 'id' | 'created_at' | 'updated_at'>;
export type UpdateYard = Partial<CreateYard>;

// ============================================
// EXTENDED LIVESTOCK (with breeding fields)
// ============================================
export interface LivestockWithBreeding extends Livestock {
  sire_id: string | null;
  dam_id: string | null;
  sire_name: string | null;
  dam_name: string | null;
  registration_number: string | null;
  height_hands: number | null;
  is_breeding_stock: boolean;
}

// ============================================
// EXTENDED FIELD/STABLE (with yard)
// ============================================
export interface FieldWithYard extends Field {
  yard_id: string | null;
}

export interface StableWithYard extends Stable {
  yard_id: string | null;
}

// ============================================
// LOCATIONS (Multi-Yard Support)
// ============================================
export interface Location {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type CreateLocation = Omit<Location, 'id' | 'created_at' | 'updated_at'>;
export type UpdateLocation = Partial<CreateLocation>;

// ============================================
// VET VISITS
// ============================================
export interface VetVisit {
  id: string;
  livestock_id: string;
  location_id: string | null;
  visit_date: string;
  vet_name: string | null;
  vet_practice: string | null;
  reason: string;
  diagnosis: string | null;
  treatment: string | null;
  medications: string | null;
  cost: number | null;
  follow_up_date: string | null;
  follow_up_completed: boolean;
  follow_up_notes?: string | null; // Backward-compatible
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface VetVisitDetails extends VetVisit {
  livestock_name: string;
  animal_type: string;
  location_name: string | null;
  owner_name?: string | null; // Backward-compatible
}

export type CreateVetVisit = Omit<VetVisit, 'id' | 'created_at' | 'updated_at'>;
export type UpdateVetVisit = Partial<CreateVetVisit>;

// ============================================
// FARRIER VISITS
// ============================================
export type FarrierServiceType = 'trim' | 'front_shoes' | 'full_set' | 'remedial' | 'removal' | 'other';

// Backward-compatible type aliases
export type FarrierWorkType = 'Trim' | 'Front shoes' | 'Hind shoes' | 'Full set' | 'Remedial' | 'Remove shoes' | 'Other';
export type ShoeType = 'Barefoot' | 'Steel' | 'Aluminium' | 'Glue-on' | 'Therapeutic' | 'Other';

export interface FarrierVisit {
  id: string;
  livestock_id: string;
  location_id: string | null;
  visit_date: string;
  farrier_name: string | null;
  service_type: FarrierServiceType;
  // Backward-compatible fields
  work_type?: FarrierWorkType;
  front_type?: ShoeType | null;
  hind_type?: ShoeType | null;
  next_visit_date?: string | null;
  // New fields
  cost: number | null;
  next_due_date: string | null;
  condition_notes: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface FarrierVisitDetails extends FarrierVisit {
  livestock_name: string;
  animal_type: string;
  location_name: string | null;
  owner_name?: string | null;
  days_until_due: number | null;
}

export type CreateFarrierVisit = Omit<FarrierVisit, 'id' | 'created_at' | 'updated_at'>;
export type UpdateFarrierVisit = Partial<CreateFarrierVisit>;

// ============================================
// WORMING RECORDS
// ============================================
export type WormingIngredient = 
  | 'ivermectin' 
  | 'moxidectin' 
  | 'fenbendazole' 
  | 'pyrantel' 
  | 'praziquantel'
  | 'ivermectin_praziquantel'
  | 'moxidectin_praziquantel'
  | 'other';

// Backward-compatible type alias
export type WormingActiveIngredient = 'Ivermectin' | 'Moxidectin' | 'Fenbendazole' | 'Pyrantel' | 'Praziquantel' | 'Combination' | 'Other';

export interface WormingRecord {
  id: string;
  livestock_id: string;
  location_id: string | null;
  date_given: string;
  product_name: string;
  active_ingredient: WormingIngredient | WormingActiveIngredient | null;
  dose: string | null;
  dosage?: string | null; // Backward-compatible alias
  weight_at_dosing: string | null;
  weight_kg?: number | null; // Backward-compatible alias
  batch_number: string | null;
  next_due_date: string | null;
  fec_before: number | null;
  worm_count_before?: number | null; // Backward-compatible alias
  fec_after: number | null;
  worm_count_after?: number | null; // Backward-compatible alias
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface WormingRecordDetails extends WormingRecord {
  livestock_name: string;
  animal_type: string;
  location_name: string | null;
  owner_name?: string | null; // Backward-compatible
  days_until_due: number | null;
}

export type CreateWormingRecord = Omit<WormingRecord, 'id' | 'created_at' | 'updated_at'>;
export type UpdateWormingRecord = Partial<CreateWormingRecord>;

// ============================================
// HEALTH INCIDENTS
// ============================================
export type IncidentType = 
  | 'injury' 
  | 'illness' 
  | 'lameness' 
  | 'colic' 
  | 'respiratory'
  | 'skin_condition'
  | 'eye_issue'
  | 'dental'
  | 'behavioral'
  | 'other';

export type IncidentSeverity = 'minor' | 'moderate' | 'severe' | 'emergency';
export type IncidentOutcome = 'resolved' | 'ongoing' | 'chronic' | 'referred';

export interface HealthIncident {
  id: string;
  livestock_id: string;
  location_id: string | null;
  incident_date: string;
  incident_type: IncidentType;
  title: string;
  description: string | null;
  severity: IncidentSeverity | null;
  body_location: string | null;
  treatment: string | null;
  resolved_date: string | null;
  outcome: IncidentOutcome | null;
  vet_called: boolean;
  vet_visit_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface HealthIncidentDetails extends HealthIncident {
  livestock_name: string;
  animal_type: string;
  location_name: string | null;
  is_ongoing: boolean;
}

export type CreateHealthIncident = Omit<HealthIncident, 'id' | 'created_at' | 'updated_at'>;
export type UpdateHealthIncident = Partial<CreateHealthIncident>;

export interface HealthIncidentPhoto {
  id: string;
  incident_id: string;
  storage_path: string;
  filename: string | null;
  caption: string | null;
  taken_at: string;
  created_at: string;
}

export type CreateHealthIncidentPhoto = Omit<HealthIncidentPhoto, 'id' | 'created_at'>;

// ============================================
// FEEDING PLANS
// ============================================
export interface FeedingPlan {
  id: string;
  livestock_id: string;
  location_id: string | null;
  morning_hay: string | null;
  morning_hay_amount: string | null;
  morning_hard_feed: string | null;
  morning_hard_feed_amount: string | null;
  morning_supplements: string | null;
  lunch_hay: string | null;
  lunch_hay_amount: string | null;
  lunch_hard_feed: string | null;
  lunch_hard_feed_amount: string | null;
  lunch_supplements: string | null;
  evening_hay: string | null;
  evening_hay_amount: string | null;
  evening_hard_feed: string | null;
  evening_hard_feed_amount: string | null;
  evening_supplements: string | null;
  water_notes: string | null;
  special_instructions: string | null;
  dietary_restrictions: string | null;
  feeding_notes: string | null;
  is_current: boolean;
  effective_from: string | null;
  effective_until: string | null;
  created_at: string;
  updated_at: string;
}

export interface FeedingPlanDetails extends FeedingPlan {
  livestock_name: string;
  animal_type: string;
  current_field_id: string | null;
  current_stable_id: string | null;
  field_name: string | null;
  stable_name: string | null;
  location_name: string | null;
}

export type CreateFeedingPlan = Omit<FeedingPlan, 'id' | 'created_at' | 'updated_at'>;
export type UpdateFeedingPlan = Partial<CreateFeedingPlan>;

// ============================================
// BREEDING RECORDS
// ============================================
export type CoveringType = 'natural' | 'ai_fresh' | 'ai_chilled' | 'ai_frozen' | 'embryo_transfer';
export type BreedingOutcome = 'foaled' | 'reabsorbed' | 'aborted' | 'slipped' | 'pending';
export type ScanResult = 'positive' | 'negative' | 'inconclusive';

export interface BreedingRecord {
  id: string;
  mare_id: string;
  stallion_id: string | null;
  stallion_name: string | null;
  stallion_breed: string | null;
  stallion_reg_number: string | null;
  location_id: string | null;
  covering_date: string;
  covering_type: CoveringType | null;
  stud_farm: string | null;
  stud_fee: number | null;
  vet_checked: boolean;
  first_scan_date: string | null;
  first_scan_result: ScanResult | null;
  second_scan_date: string | null;
  second_scan_result: ScanResult | null;
  pregnancy_confirmed: boolean | null;
  expected_foaling_date: string | null;
  outcome: BreedingOutcome | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface BreedingRecordDetails extends BreedingRecord {
  mare_name: string;
  mare_breed: string | null;
  resolved_stallion_name: string | null;
  resolved_stallion_breed: string | null;
  location_name: string | null;
  status: string;
}

export type CreateBreedingRecord = Omit<BreedingRecord, 'id' | 'created_at' | 'updated_at'>;
export type UpdateBreedingRecord = Partial<CreateBreedingRecord>;

// ============================================
// FOALING RECORDS
// ============================================
export type FoalingPresentation = 'normal' | 'dystocia' | 'assisted' | 'caesarean' | 'other';
export type FoalSex = 'colt' | 'filly';
export type ColostrumQuality = 'good' | 'poor' | 'supplemented';

export interface FoalingRecord {
  id: string;
  breeding_record_id: string | null;
  mare_id: string;
  foal_id: string | null;
  location_id: string | null;
  foaling_date: string;
  foaling_time: string | null;
  gestation_days: number | null;
  presentation: FoalingPresentation | null;
  foal_sex: FoalSex | null;
  foal_color: string | null;
  foal_markings: string | null;
  birth_weight_kg: number | null;
  stood_time: string | null;
  nursed_time: string | null;
  placenta_passed: boolean | null;
  placenta_passed_time: string | null;
  meconium_passed: boolean | null;
  colostrum_quality: ColostrumQuality | null;
  igg_tested: boolean;
  igg_result: string | null;
  vet_attended: boolean;
  vet_visit_id: string | null;
  complications: string | null;
  mare_condition: string | null;
  foal_condition: string | null;
  microchip_number: string | null;
  passport_applied: boolean;
  registration_number: string | null;
  registered_name: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface FoalingRecordDetails extends FoalingRecord {
  mare_name: string;
  foal_name: string | null;
  sire_name: string | null;
  covering_type: CoveringType | null;
  location_name: string | null;
}

export type CreateFoalingRecord = Omit<FoalingRecord, 'id' | 'created_at' | 'updated_at'>;
export type UpdateFoalingRecord = Partial<CreateFoalingRecord>;

// ============================================
// CALENDAR EVENTS
// ============================================
export type CalendarEventType = 
  | 'vaccination' 
  | 'vet_visit'
  | 'vet_followup'
  | 'farrier' 
  | 'worming' 
  | 'foaling' 
  | 'arrival' 
  | 'departure';

export interface CalendarEvent {
  id: string;
  event_type: CalendarEventType;
  event_date: string;
  title: string;
  livestock_id: string;
  livestock_name: string;
  location_id: string | null;
  sub_type: string | null;
}

// ============================================
// DASHBOARD STATS (Extended)
// ============================================
export interface ExtendedDashboardStats extends DashboardStats {
  farrierDueSoon: number;
  wormingDueSoon: number;
  ongoingHealthIssues: number;
  upcomingVetFollowUps: number;
  pregnantMares: number;
}
