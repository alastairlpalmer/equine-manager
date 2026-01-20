import { supabase, handleSupabaseError } from './supabase';
import type {
  Owner, CreateOwner, UpdateOwner,
  Field, FieldWithOccupancy, CreateField, UpdateField, FieldHistory,
  Stable, CreateStable, UpdateStable,
  Livestock, LivestockDetails, CreateLivestock, UpdateLivestock,
  LocationHistory, LocationHistoryWithDetails,
  VaccinationType, Vaccination, VaccinationWithDetails, VaccinationDue,
  Document, DocumentType,
  Invoice, InvoiceWithOwner, CreateInvoice, InvoiceLineItem, CreateLineItem,
  DashboardStats,
  GrazingLog,
  Herd, HerdDetails, CreateHerd, UpdateHerd,
  FieldCombination, FieldCombinationDetails, CreateFieldCombination, UpdateFieldCombination,
  // Extended features
  Location, CreateLocation, UpdateLocation,
  VetVisit, VetVisitDetails, CreateVetVisit, UpdateVetVisit,
  FarrierVisit, FarrierVisitDetails, CreateFarrierVisit, UpdateFarrierVisit,
  WormingRecord, WormingRecordDetails, CreateWormingRecord, UpdateWormingRecord,
  HealthIncident, HealthIncidentDetails, CreateHealthIncident, UpdateHealthIncident,
  HealthIncidentPhoto, CreateHealthIncidentPhoto,
  FeedingPlan, FeedingPlanDetails, CreateFeedingPlan, UpdateFeedingPlan,
  BreedingRecord, BreedingRecordDetails, CreateBreedingRecord, UpdateBreedingRecord,
  FoalingRecord, FoalingRecordDetails, CreateFoalingRecord, UpdateFoalingRecord,
  CalendarEvent, CalendarEventType,
  ExtendedDashboardStats,
} from './types';

// ============================================
// OWNERS
// ============================================

export async function getOwners(): Promise<Owner[]> {
  const { data, error } = await supabase
    .from('owners')
    .select('*')
    .order('name');
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getOwner(id: string): Promise<Owner | null> {
  const { data, error } = await supabase
    .from('owners')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createOwner(owner: CreateOwner): Promise<Owner> {
  const { data, error } = await supabase
    .from('owners')
    .insert(owner)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateOwner(id: string, updates: UpdateOwner): Promise<Owner> {
  const { data, error } = await supabase
    .from('owners')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteOwner(id: string): Promise<void> {
  const { error } = await supabase
    .from('owners')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

// ============================================
// FIELDS
// ============================================

export async function getFields(): Promise<Field[]> {
  const { data, error } = await supabase
    .from('fields')
    .select('*')
    .order('name');
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getFieldsWithOccupancy(): Promise<FieldWithOccupancy[]> {
  const { data, error } = await supabase
    .from('field_occupancy')
    .select('*')
    .order('name');
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getField(id: string): Promise<Field | null> {
  const { data, error } = await supabase
    .from('fields')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createField(field: CreateField): Promise<Field> {
  const { data, error } = await supabase
    .from('fields')
    .insert(field)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateField(id: string, updates: UpdateField): Promise<Field> {
  const { data, error } = await supabase
    .from('fields')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteField(id: string): Promise<void> {
  const { error } = await supabase
    .from('fields')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function getFieldHistory(fieldId: string): Promise<FieldHistory[]> {
  const { data, error } = await supabase
    .from('field_history')
    .select('*')
    .eq('field_id', fieldId)
    .order('year', { ascending: false });
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function addFieldHistory(history: Omit<FieldHistory, 'id' | 'created_at'>): Promise<FieldHistory> {
  const { data, error } = await supabase
    .from('field_history')
    .insert(history)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

// ============================================
// STABLES
// ============================================

export async function getStables(): Promise<Stable[]> {
  const { data, error } = await supabase
    .from('stables')
    .select('*')
    .order('name');
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getStable(id: string): Promise<Stable | null> {
  const { data, error } = await supabase
    .from('stables')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createStable(stable: CreateStable): Promise<Stable> {
  const { data, error } = await supabase
    .from('stables')
    .insert(stable)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateStable(id: string, updates: UpdateStable): Promise<Stable> {
  const { data, error } = await supabase
    .from('stables')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteStable(id: string): Promise<void> {
  const { error } = await supabase
    .from('stables')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

// ============================================
// LIVESTOCK
// ============================================

export async function getLivestock(activeOnly: boolean = false): Promise<LivestockDetails[]> {
  let query = supabase
    .from('livestock_details')
    .select('*')
    .order('name');
  
  if (activeOnly) {
    query = query.eq('is_active', true);
  }
  
  const { data, error } = await query;
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getLivestockByOwner(ownerId: string): Promise<LivestockDetails[]> {
  const { data, error } = await supabase
    .from('livestock_details')
    .select('*')
    .eq('owner_id', ownerId)
    .order('name');
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getLivestockByField(fieldId: string): Promise<LivestockDetails[]> {
  const { data, error } = await supabase
    .from('livestock_details')
    .select('*')
    .eq('current_field_id', fieldId)
    .eq('is_active', true)
    .order('name');
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getLivestockById(id: string): Promise<LivestockDetails | null> {
  const { data, error } = await supabase
    .from('livestock_details')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createLivestock(livestock: CreateLivestock): Promise<Livestock> {
  const { data, error } = await supabase
    .from('livestock')
    .insert(livestock)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateLivestock(id: string, updates: UpdateLivestock): Promise<Livestock> {
  const { data, error } = await supabase
    .from('livestock')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteLivestock(id: string): Promise<void> {
  const { error } = await supabase
    .from('livestock')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

// ============================================
// LOCATION HISTORY
// ============================================

export async function getLocationHistory(livestockId: string): Promise<LocationHistoryWithDetails[]> {
  const { data, error } = await supabase
    .from('location_history')
    .select(`
      *,
      fields:field_id(name),
      stables:stable_id(name)
    `)
    .eq('livestock_id', livestockId)
    .order('arrival_date', { ascending: false });
  
  if (error) throw new Error(handleSupabaseError(error));
  
  return (data || []).map((item: any) => ({
    ...item,
    field_name: item.fields?.name,
    stable_name: item.stables?.name,
  }));
}

export async function getUnbilledLocationHistory(
  livestockId: string,
  startDate: string,
  endDate: string
): Promise<LocationHistoryWithDetails[]> {
  const { data, error } = await supabase
    .from('location_history')
    .select(`
      *,
      fields:field_id(name),
      stables:stable_id(name)
    `)
    .eq('livestock_id', livestockId)
    .gte('arrival_date', startDate)
    .lte('arrival_date', endDate)
    .order('arrival_date');
  
  if (error) throw new Error(handleSupabaseError(error));
  
  return (data || []).map((item: any) => ({
    ...item,
    field_name: item.fields?.name,
    stable_name: item.stables?.name,
  }));
}

// ============================================
// VACCINATIONS
// ============================================

export async function getVaccinationTypes(): Promise<VaccinationType[]> {
  const { data, error } = await supabase
    .from('vaccination_types')
    .select('*')
    .order('name');
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getVaccinationsForLivestock(livestockId: string): Promise<VaccinationWithDetails[]> {
  const { data, error } = await supabase
    .from('vaccinations')
    .select(`
      *,
      vaccination_types:vaccination_type_id(name)
    `)
    .eq('livestock_id', livestockId)
    .order('date_given', { ascending: false });
  
  if (error) throw new Error(handleSupabaseError(error));
  
  return (data || []).map((item: any) => ({
    ...item,
    vaccination_name: item.vaccination_types?.name || 'Unknown',
  }));
}

export async function getVaccinationsDue(): Promise<VaccinationDue[]> {
  const { data, error } = await supabase
    .from('vaccinations_due')
    .select('*')
    .order('next_due_date');
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function createVaccination(vaccination: Omit<Vaccination, 'id' | 'created_at'>): Promise<Vaccination> {
  const { data, error } = await supabase
    .from('vaccinations')
    .insert(vaccination)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteVaccination(id: string): Promise<void> {
  const { error } = await supabase
    .from('vaccinations')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

// ============================================
// DOCUMENTS
// ============================================

export async function getDocumentsForLivestock(livestockId: string): Promise<Document[]> {
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('livestock_id', livestockId)
    .order('created_at', { ascending: false });
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function uploadDocument(
  livestockId: string,
  file: File,
  documentType: DocumentType,
  notes?: string
): Promise<Document> {
  // Upload file to storage
  const fileExt = file.name.split('.').pop();
  const fileName = `${livestockId}/${Date.now()}.${fileExt}`;
  
  const { error: uploadError } = await supabase.storage
    .from('documents')
    .upload(fileName, file);
  
  if (uploadError) throw new Error(handleSupabaseError(uploadError));
  
  // Create document record
  const { data, error } = await supabase
    .from('documents')
    .insert({
      livestock_id: livestockId,
      document_type: documentType,
      file_name: file.name,
      file_path: fileName,
      file_size: file.size,
      mime_type: file.type,
      notes,
    })
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function getDocumentUrl(filePath: string): Promise<string> {
  const { data } = await supabase.storage
    .from('documents')
    .getPublicUrl(filePath);
  
  return data.publicUrl;
}

export async function deleteDocument(id: string, filePath: string): Promise<void> {
  // Delete from storage
  const { error: storageError } = await supabase.storage
    .from('documents')
    .remove([filePath]);
  
  if (storageError) throw new Error(handleSupabaseError(storageError));
  
  // Delete record
  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

// ============================================
// INVOICES
// ============================================

export async function getInvoices(status?: string): Promise<InvoiceWithOwner[]> {
  let query = supabase
    .from('invoices')
    .select(`
      *,
      owners:owner_id(name, email)
    `)
    .order('invoice_date', { ascending: false });
  
  if (status) {
    query = query.eq('status', status);
  }
  
  const { data, error } = await query;
  
  if (error) throw new Error(handleSupabaseError(error));
  
  return (data || []).map((item: any) => ({
    ...item,
    owner_name: item.owners?.name || null,
    owner_email: item.owners?.email || null,
  }));
}

export async function getInvoicesByOwner(ownerId: string): Promise<InvoiceWithOwner[]> {
  const { data, error } = await supabase
    .from('invoices')
    .select(`
      *,
      owners:owner_id(name, email)
    `)
    .eq('owner_id', ownerId)
    .order('invoice_date', { ascending: false });
  
  if (error) throw new Error(handleSupabaseError(error));
  
  return (data || []).map((item: any) => ({
    ...item,
    owner_name: item.owners?.name || null,
    owner_email: item.owners?.email || null,
  }));
}

export async function getInvoice(id: string): Promise<InvoiceWithOwner | null> {
  const { data, error } = await supabase
    .from('invoices')
    .select(`
      *,
      owners:owner_id(name, email)
    `)
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  
  return data ? {
    ...data,
    owner_name: data.owners?.name || null,
    owner_email: data.owners?.email || null,
  } : null;
}

export async function getInvoiceLineItems(invoiceId: string): Promise<InvoiceLineItem[]> {
  const { data, error } = await supabase
    .from('invoice_line_items')
    .select(`
      *,
      livestock:livestock_id(name)
    `)
    .eq('invoice_id', invoiceId)
    .order('created_at');
  
  if (error) throw new Error(handleSupabaseError(error));
  
  return (data || []).map((item: any) => ({
    ...item,
    livestock_name: item.livestock?.name,
  }));
}

export async function generateInvoiceNumber(): Promise<string> {
  const { data, error } = await supabase.rpc('generate_invoice_number');
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createInvoice(invoice: CreateInvoice): Promise<Invoice> {
  const invoiceNumber = await generateInvoiceNumber();
  
  const { data, error } = await supabase
    .from('invoices')
    .insert({ ...invoice, invoice_number: invoiceNumber })
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateInvoice(id: string, updates: Partial<Invoice>): Promise<Invoice> {
  const { data, error } = await supabase
    .from('invoices')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteInvoice(id: string): Promise<void> {
  const { error } = await supabase
    .from('invoices')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function addLineItem(item: CreateLineItem): Promise<InvoiceLineItem> {
  const { data, error } = await supabase
    .from('invoice_line_items')
    .insert(item)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateLineItem(id: string, updates: Partial<InvoiceLineItem>): Promise<InvoiceLineItem> {
  const { data, error } = await supabase
    .from('invoice_line_items')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteLineItem(id: string): Promise<void> {
  const { error } = await supabase
    .from('invoice_line_items')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function recalculateInvoiceTotals(invoiceId: string): Promise<Invoice> {
  const items = await getInvoiceLineItems(invoiceId);
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  
  const invoice = await getInvoice(invoiceId);
  if (!invoice) throw new Error('Invoice not found');
  
  const taxAmount = subtotal * (invoice.tax_rate / 100);
  const total = subtotal + taxAmount;
  
  return updateInvoice(invoiceId, { subtotal, tax_amount: taxAmount, total });
}

// ============================================
// GRAZING LOG
// ============================================

export async function updateGrazingLog(fieldId: string, date: string, count: number): Promise<GrazingLog> {
  const { data, error } = await supabase
    .from('grazing_log')
    .upsert({
      field_id: fieldId,
      date,
      livestock_count: count,
    }, { onConflict: 'field_id,date' })
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function getGrazingLog(fieldId: string, startDate: string, endDate: string): Promise<GrazingLog[]> {
  const { data, error } = await supabase
    .from('grazing_log')
    .select('*')
    .eq('field_id', fieldId)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date');
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

// ============================================
// DASHBOARD STATS
// ============================================

export async function getDashboardStats(): Promise<DashboardStats> {
  const [
    { count: totalLivestock },
    { count: activeLivestock },
    { count: totalOwners },
    { count: totalFields },
    { count: totalStables },
    vaccinationsDue,
    unpaidInvoices,
  ] = await Promise.all([
    supabase.from('livestock').select('*', { count: 'exact', head: true }),
    supabase.from('livestock').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('owners').select('*', { count: 'exact', head: true }),
    supabase.from('fields').select('*', { count: 'exact', head: true }),
    supabase.from('stables').select('*', { count: 'exact', head: true }),
    getVaccinationsDue(),
    getInvoices('sent'),
  ]);
  
  const overdueInvoices = await getInvoices('overdue');
  const allUnpaid = [...unpaidInvoices, ...overdueInvoices];
  
  // Get herd count
  const { count: totalHerds } = await supabase
    .from('herds')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true);
  
  return {
    totalLivestock: totalLivestock || 0,
    activeLivestock: activeLivestock || 0,
    totalOwners: totalOwners || 0,
    totalFields: totalFields || 0,
    totalStables: totalStables || 0,
    totalHerds: totalHerds || 0,
    vaccinationsDueSoon: vaccinationsDue.length,
    unpaidInvoices: allUnpaid.length,
    unpaidTotal: allUnpaid.reduce((sum, inv) => sum + inv.total, 0),
  };
}

// ============================================
// HERDS
// ============================================

export async function getHerds(activeOnly: boolean = true): Promise<HerdDetails[]> {
  let query = supabase
    .from('herd_details')
    .select('*')
    .order('name');
  
  if (activeOnly) {
    query = query.eq('is_active', true);
  }
  
  const { data, error } = await query;
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getHerd(id: string): Promise<HerdDetails | null> {
  const { data, error } = await supabase
    .from('herd_details')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createHerd(herd: CreateHerd): Promise<Herd> {
  const { data, error } = await supabase
    .from('herds')
    .insert(herd)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateHerd(id: string, updates: UpdateHerd): Promise<Herd> {
  const { data, error } = await supabase
    .from('herds')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteHerd(id: string): Promise<void> {
  const { error } = await supabase
    .from('herds')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function getHerdMembers(herdId: string): Promise<LivestockDetails[]> {
  const { data, error } = await supabase
    .from('livestock_details')
    .select('*')
    .eq('herd_id', herdId)
    .eq('is_active', true)
    .order('name');
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function addToHerd(herdId: string, livestockId: string): Promise<void> {
  const { error } = await supabase
    .from('livestock')
    .update({ herd_id: herdId })
    .eq('id', livestockId);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function removeFromHerd(livestockId: string): Promise<void> {
  const { error } = await supabase
    .from('livestock')
    .update({ herd_id: null })
    .eq('id', livestockId);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function addMultipleToHerd(herdId: string, livestockIds: string[]): Promise<void> {
  const { error } = await supabase
    .from('livestock')
    .update({ herd_id: herdId })
    .in('id', livestockIds);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function moveHerd(
  herdId: string,
  fieldId: string | null,
  combinationId: string | null
): Promise<number> {
  // Determine target field
  let targetFieldId = fieldId;
  
  if (combinationId && !fieldId) {
    // Get first field in combination
    const { data: members } = await supabase
      .from('field_combination_members')
      .select('field_id')
      .eq('combination_id', combinationId)
      .order('created_at')
      .limit(1);
    
    if (members && members.length > 0) {
      targetFieldId = members[0].field_id;
    }
  }
  
  if (targetFieldId) {
    // Move all livestock in herd to target field
    const { data, error } = await supabase
      .from('livestock')
      .update({ current_field_id: targetFieldId, current_stable_id: null })
      .eq('herd_id', herdId)
      .eq('is_active', true)
      .select('id');
    
    if (error) throw new Error(handleSupabaseError(error));
    return data?.length || 0;
  }
  
  return 0;
}

// ============================================
// FIELD COMBINATIONS
// ============================================

export async function getFieldCombinations(activeOnly: boolean = true): Promise<FieldCombinationDetails[]> {
  let query = supabase
    .from('field_combination_details')
    .select('*')
    .order('name');
  
  if (activeOnly) {
    query = query.eq('is_active', true);
  }
  
  const { data, error } = await query;
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getFieldCombination(id: string): Promise<FieldCombinationDetails | null> {
  const { data, error } = await supabase
    .from('field_combination_details')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createFieldCombination(
  combination: CreateFieldCombination,
  fieldIds: string[]
): Promise<FieldCombination> {
  // Create the combination
  const { data, error } = await supabase
    .from('field_combinations')
    .insert(combination)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  
  // Add fields to combination
  if (fieldIds.length > 0) {
    const members = fieldIds.map(fieldId => ({
      combination_id: data.id,
      field_id: fieldId,
    }));
    
    const { error: memberError } = await supabase
      .from('field_combination_members')
      .insert(members);
    
    if (memberError) throw new Error(handleSupabaseError(memberError));
  }
  
  return data;
}

export async function updateFieldCombination(
  id: string,
  updates: UpdateFieldCombination
): Promise<FieldCombination> {
  const { data, error } = await supabase
    .from('field_combinations')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteFieldCombination(id: string): Promise<void> {
  const { error } = await supabase
    .from('field_combinations')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function addFieldToCombination(combinationId: string, fieldId: string): Promise<void> {
  const { error } = await supabase
    .from('field_combination_members')
    .insert({ combination_id: combinationId, field_id: fieldId });
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function removeFieldFromCombination(combinationId: string, fieldId: string): Promise<void> {
  const { error } = await supabase
    .from('field_combination_members')
    .delete()
    .eq('combination_id', combinationId)
    .eq('field_id', fieldId);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function getFieldsInCombination(combinationId: string): Promise<Field[]> {
  const { data, error } = await supabase
    .from('field_combination_members')
    .select(`
      fields:field_id(*)
    `)
    .eq('combination_id', combinationId);
  
  if (error) throw new Error(handleSupabaseError(error));
  return (data || []).map((item: any) => item.fields).filter(Boolean);
}

export async function getFieldCombinationForField(fieldId: string): Promise<FieldCombinationDetails | null> {
  const { data, error } = await supabase
    .from('field_combination_members')
    .select('combination_id')
    .eq('field_id', fieldId)
    .single();
  
  if (error) {
    // No combination found is not an error
    if (error.code === 'PGRST116') return null;
    throw new Error(handleSupabaseError(error));
  }
  
  if (!data) return null;
  
  return getFieldCombination(data.combination_id);
}

// Get available fields (not in any combination)
export async function getAvailableFieldsForCombination(excludeCombinationId?: string): Promise<Field[]> {
  // Get all fields
  const { data: allFields, error: fieldsError } = await supabase
    .from('fields')
    .select('*')
    .order('name');
  
  if (fieldsError) throw new Error(handleSupabaseError(fieldsError));
  
  // Get fields already in combinations
  let query = supabase
    .from('field_combination_members')
    .select('field_id, combination_id');
  
  const { data: members, error: membersError } = await query;
  
  if (membersError) throw new Error(handleSupabaseError(membersError));
  
  // Filter out fields that are in other combinations
  const fieldsInOtherCombinations = new Set(
    (members || [])
      .filter((m: any) => !excludeCombinationId || m.combination_id !== excludeCombinationId)
      .map((m: any) => m.field_id)
  );
  
  return (allFields || []).filter((f: any) => !fieldsInOtherCombinations.has(f.id));
}

// ============================================
// LOCATIONS (Multi-Yard Support)
// ============================================

export async function getLocations(activeOnly: boolean = true): Promise<Location[]> {
  let query = supabase
    .from('locations')
    .select('*')
    .order('name');
  
  if (activeOnly) {
    query = query.eq('is_active', true);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getLocation(id: string): Promise<Location | null> {
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createLocation(location: CreateLocation): Promise<Location> {
  const { data, error } = await supabase
    .from('locations')
    .insert(location)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateLocation(id: string, updates: UpdateLocation): Promise<Location> {
  const { data, error } = await supabase
    .from('locations')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteLocation(id: string): Promise<void> {
  const { error } = await supabase
    .from('locations')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

// ============================================
// VET VISITS
// ============================================

export async function getVetVisits(livestockId?: string, locationId?: string): Promise<VetVisitDetails[]> {
  let query = supabase
    .from('vet_visit_details')
    .select('*')
    .order('visit_date', { ascending: false });
  
  if (livestockId) {
    query = query.eq('livestock_id', livestockId);
  }
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getVetVisit(id: string): Promise<VetVisitDetails | null> {
  const { data, error } = await supabase
    .from('vet_visit_details')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createVetVisit(visit: CreateVetVisit): Promise<VetVisit> {
  const { data, error } = await supabase
    .from('vet_visits')
    .insert(visit)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateVetVisit(id: string, updates: UpdateVetVisit): Promise<VetVisit> {
  const { data, error } = await supabase
    .from('vet_visits')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteVetVisit(id: string): Promise<void> {
  const { error } = await supabase
    .from('vet_visits')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function getUpcomingVetFollowUps(locationId?: string): Promise<VetVisitDetails[]> {
  let query = supabase
    .from('vet_visit_details')
    .select('*')
    .eq('follow_up_completed', false)
    .not('follow_up_date', 'is', null)
    .lte('follow_up_date', new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
    .order('follow_up_date');
  
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

// Alias for backward compatibility
export const getVetVisitsWithFollowUp = getUpcomingVetFollowUps;

// ============================================
// FARRIER VISITS
// ============================================

export async function getFarrierVisits(livestockId?: string, locationId?: string): Promise<FarrierVisitDetails[]> {
  let query = supabase
    .from('farrier_visit_details')
    .select('*')
    .order('visit_date', { ascending: false });
  
  if (livestockId) {
    query = query.eq('livestock_id', livestockId);
  }
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getFarrierVisit(id: string): Promise<FarrierVisitDetails | null> {
  const { data, error } = await supabase
    .from('farrier_visit_details')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createFarrierVisit(visit: CreateFarrierVisit): Promise<FarrierVisit> {
  const { data, error } = await supabase
    .from('farrier_visits')
    .insert(visit)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateFarrierVisit(id: string, updates: UpdateFarrierVisit): Promise<FarrierVisit> {
  const { data, error } = await supabase
    .from('farrier_visits')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteFarrierVisit(id: string): Promise<void> {
  const { error } = await supabase
    .from('farrier_visits')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function getFarrierDue(daysAhead: number = 14, locationId?: string): Promise<FarrierVisitDetails[]> {
  const futureDate = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  
  let query = supabase
    .from('farrier_visit_details')
    .select('*')
    .not('next_due_date', 'is', null)
    .lte('next_due_date', futureDate)
    .order('next_due_date');
  
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  
  // Only return the most recent visit per horse (which has the next due date)
  const latestByHorse = new Map<string, FarrierVisitDetails>();
  ((data || []) as FarrierVisitDetails[]).forEach((visit: FarrierVisitDetails) => {
    const existing = latestByHorse.get(visit.livestock_id);
    if (!existing || new Date(visit.visit_date) > new Date(existing.visit_date)) {
      latestByHorse.set(visit.livestock_id, visit);
    }
  });
  
  return Array.from(latestByHorse.values()).sort((a, b) => 
    new Date(a.next_due_date!).getTime() - new Date(b.next_due_date!).getTime()
  );
}

// ============================================
// WORMING RECORDS
// ============================================

export async function getWormingRecords(livestockId?: string, locationId?: string): Promise<WormingRecordDetails[]> {
  let query = supabase
    .from('worming_record_details')
    .select('*')
    .order('date_given', { ascending: false });
  
  if (livestockId) {
    query = query.eq('livestock_id', livestockId);
  }
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getWormingRecord(id: string): Promise<WormingRecordDetails | null> {
  const { data, error } = await supabase
    .from('worming_record_details')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createWormingRecord(record: CreateWormingRecord): Promise<WormingRecord> {
  const { data, error } = await supabase
    .from('worming_records')
    .insert(record)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateWormingRecord(id: string, updates: UpdateWormingRecord): Promise<WormingRecord> {
  const { data, error } = await supabase
    .from('worming_records')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteWormingRecord(id: string): Promise<void> {
  const { error } = await supabase
    .from('worming_records')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function getWormingDue(daysAhead: number = 14, locationId?: string): Promise<WormingRecordDetails[]> {
  const futureDate = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  
  let query = supabase
    .from('worming_record_details')
    .select('*')
    .not('next_due_date', 'is', null)
    .lte('next_due_date', futureDate)
    .order('next_due_date');
  
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  
  // Only return the most recent record per horse
  const latestByHorse = new Map<string, WormingRecordDetails>();
  ((data || []) as WormingRecordDetails[]).forEach((record: WormingRecordDetails) => {
    const existing = latestByHorse.get(record.livestock_id);
    if (!existing || new Date(record.date_given) > new Date(existing.date_given)) {
      latestByHorse.set(record.livestock_id, record);
    }
  });
  
  return Array.from(latestByHorse.values()).sort((a, b) => 
    new Date(a.next_due_date!).getTime() - new Date(b.next_due_date!).getTime()
  );
}

// ============================================
// HEALTH INCIDENTS
// ============================================

export async function getHealthIncidents(livestockId?: string, locationId?: string, ongoingOnly?: boolean): Promise<HealthIncidentDetails[]> {
  let query = supabase
    .from('health_incident_details')
    .select('*')
    .order('incident_date', { ascending: false });
  
  if (livestockId) {
    query = query.eq('livestock_id', livestockId);
  }
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  if (ongoingOnly) {
    query = query.is('resolved_date', null);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getHealthIncident(id: string): Promise<HealthIncidentDetails | null> {
  const { data, error } = await supabase
    .from('health_incident_details')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createHealthIncident(incident: CreateHealthIncident): Promise<HealthIncident> {
  const { data, error } = await supabase
    .from('health_incidents')
    .insert(incident)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateHealthIncident(id: string, updates: UpdateHealthIncident): Promise<HealthIncident> {
  const { data, error } = await supabase
    .from('health_incidents')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteHealthIncident(id: string): Promise<void> {
  const { error } = await supabase
    .from('health_incidents')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function getIncidentPhotos(incidentId: string): Promise<HealthIncidentPhoto[]> {
  const { data, error } = await supabase
    .from('health_incident_photos')
    .select('*')
    .eq('incident_id', incidentId)
    .order('taken_at', { ascending: false });
  
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function addIncidentPhoto(photo: CreateHealthIncidentPhoto): Promise<HealthIncidentPhoto> {
  const { data, error } = await supabase
    .from('health_incident_photos')
    .insert(photo)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteIncidentPhoto(id: string): Promise<void> {
  const { error } = await supabase
    .from('health_incident_photos')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

// ============================================
// FEEDING PLANS
// ============================================

export async function getFeedingPlans(locationId?: string, currentOnly: boolean = true): Promise<FeedingPlanDetails[]> {
  let query = supabase
    .from('current_feeding_plans')
    .select('*')
    .order('livestock_name');
  
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getFeedingPlan(id: string): Promise<FeedingPlanDetails | null> {
  const { data, error } = await supabase
    .from('current_feeding_plans')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function getFeedingPlanByLivestock(livestockId: string): Promise<FeedingPlanDetails | null> {
  const { data, error } = await supabase
    .from('current_feeding_plans')
    .select('*')
    .eq('livestock_id', livestockId)
    .eq('is_current', true)
    .single();
  
  if (error && error.code !== 'PGRST116') throw new Error(handleSupabaseError(error));
  return data || null;
}

export async function createFeedingPlan(plan: CreateFeedingPlan): Promise<FeedingPlan> {
  // Deactivate any existing current plan for this horse
  if (plan.is_current) {
    await supabase
      .from('feeding_plans')
      .update({ is_current: false })
      .eq('livestock_id', plan.livestock_id)
      .eq('is_current', true);
  }
  
  const { data, error } = await supabase
    .from('feeding_plans')
    .insert(plan)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateFeedingPlan(id: string, updates: UpdateFeedingPlan): Promise<FeedingPlan> {
  const { data, error } = await supabase
    .from('feeding_plans')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteFeedingPlan(id: string): Promise<void> {
  const { error } = await supabase
    .from('feeding_plans')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

// ============================================
// BREEDING RECORDS
// ============================================

export async function getBreedingRecords(mareId?: string, locationId?: string): Promise<BreedingRecordDetails[]> {
  let query = supabase
    .from('breeding_record_details')
    .select('*')
    .order('covering_date', { ascending: false });
  
  if (mareId) {
    query = query.eq('mare_id', mareId);
  }
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getBreedingRecord(id: string): Promise<BreedingRecordDetails | null> {
  const { data, error } = await supabase
    .from('breeding_record_details')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createBreedingRecord(record: CreateBreedingRecord): Promise<BreedingRecord> {
  const { data, error } = await supabase
    .from('breeding_records')
    .insert(record)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function updateBreedingRecord(id: string, updates: UpdateBreedingRecord): Promise<BreedingRecord> {
  const { data, error } = await supabase
    .from('breeding_records')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteBreedingRecord(id: string): Promise<void> {
  const { error } = await supabase
    .from('breeding_records')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

export async function getPregnantMares(locationId?: string): Promise<BreedingRecordDetails[]> {
  let query = supabase
    .from('breeding_record_details')
    .select('*')
    .eq('pregnancy_confirmed', true)
    .or('outcome.is.null,outcome.eq.pending')
    .order('expected_foaling_date');
  
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

// ============================================
// FOALING RECORDS
// ============================================

export async function getFoalingRecords(mareId?: string, locationId?: string): Promise<FoalingRecordDetails[]> {
  let query = supabase
    .from('foaling_record_details')
    .select('*')
    .order('foaling_date', { ascending: false });
  
  if (mareId) {
    query = query.eq('mare_id', mareId);
  }
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getFoalingRecord(id: string): Promise<FoalingRecordDetails | null> {
  const { data, error } = await supabase
    .from('foaling_record_details')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function createFoalingRecord(record: CreateFoalingRecord): Promise<FoalingRecord> {
  const { data, error } = await supabase
    .from('foaling_records')
    .insert(record)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  
  // If linked to a breeding record, update its outcome
  if (record.breeding_record_id) {
    await supabase
      .from('breeding_records')
      .update({ outcome: 'foaled' })
      .eq('id', record.breeding_record_id);
  }
  
  return data;
}

export async function updateFoalingRecord(id: string, updates: UpdateFoalingRecord): Promise<FoalingRecord> {
  const { data, error } = await supabase
    .from('foaling_records')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw new Error(handleSupabaseError(error));
  return data;
}

export async function deleteFoalingRecord(id: string): Promise<void> {
  const { error } = await supabase
    .from('foaling_records')
    .delete()
    .eq('id', id);
  
  if (error) throw new Error(handleSupabaseError(error));
}

// ============================================
// CALENDAR EVENTS
// ============================================

export async function getCalendarEvents(
  startDate: string, 
  endDate: string, 
  locationId?: string,
  eventTypes?: CalendarEventType[]
): Promise<CalendarEvent[]> {
  let query = supabase
    .from('calendar_events')
    .select('*')
    .gte('event_date', startDate)
    .lte('event_date', endDate)
    .order('event_date');
  
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  if (eventTypes && eventTypes.length > 0) {
    query = query.in('event_type', eventTypes);
  }
  
  const { data, error } = await query;
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

// ============================================
// EXTENDED DASHBOARD STATS
// ============================================

export async function getExtendedDashboardStats(locationId?: string): Promise<ExtendedDashboardStats> {
  const baseStats = await getDashboardStats();
  
  // Get farrier due in next 14 days
  const farrierDue = await getFarrierDue(14, locationId);
  
  // Get worming due in next 14 days
  const wormingDue = await getWormingDue(14, locationId);
  
  // Get ongoing health issues
  const ongoingIssues = await getHealthIncidents(undefined, locationId, true);
  
  // Get upcoming vet follow-ups
  const vetFollowUps = await getUpcomingVetFollowUps(locationId);
  
  // Get pregnant mares
  const pregnantMares = await getPregnantMares(locationId);
  
  return {
    ...baseStats,
    farrierDueSoon: farrierDue.length,
    wormingDueSoon: wormingDue.length,
    ongoingHealthIssues: ongoingIssues.length,
    upcomingVetFollowUps: vetFollowUps.length,
    pregnantMares: pregnantMares.length,
  };
}

// ============================================
// MARES AND STALLIONS (for breeding)
// ============================================

export async function getMares(locationId?: string): Promise<LivestockDetails[]> {
  let query = supabase
    .from('livestock_details')
    .select('*')
    .eq('is_active', true)
    .in('sex', ['Mare', 'Filly']);
  
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  const { data, error } = await query.order('name');
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}

export async function getStallions(locationId?: string): Promise<LivestockDetails[]> {
  let query = supabase
    .from('livestock_details')
    .select('*')
    .eq('is_active', true)
    .in('sex', ['Stallion', 'Colt']);
  
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  
  const { data, error } = await query.order('name');
  if (error) throw new Error(handleSupabaseError(error));
  return data || [];
}
