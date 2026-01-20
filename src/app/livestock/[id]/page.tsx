'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Edit,
  Trash2,
  MapPin,
  Calendar,
  Syringe,
  FileText,
  Plus,
  Upload,
  User,
} from 'lucide-react';
import {
  getLivestockById,
  getLocationHistory,
  getVaccinationsForLivestock,
  getDocumentsForLivestock,
  getVaccinationTypes,
  deleteLivestock,
  createVaccination,
  deleteVaccination,
  uploadDocument,
  deleteDocument,
  getDocumentUrl,
} from '@/lib/api';
import type {
  LivestockDetails,
  LocationHistoryWithDetails,
  VaccinationWithDetails,
  VaccinationType,
  Document,
  DocumentType,
} from '@/lib/types';
import { formatDate, formatCurrency, calculateAge, daysBetween, toInputDate } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export default function LivestockDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [livestock, setLivestock] = useState<LivestockDetails | null>(null);
  const [locationHistory, setLocationHistory] = useState<LocationHistoryWithDetails[]>([]);
  const [vaccinations, setVaccinations] = useState<VaccinationWithDetails[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [vaccinationTypes, setVaccinationTypes] = useState<VaccinationType[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'history' | 'vaccinations' | 'documents'>(
    'details'
  );

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showVaxModal, setShowVaxModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Vaccination form state
  const [vaxForm, setVaxForm] = useState({
    vaccination_type_id: '',
    date_given: toInputDate(new Date().toISOString()),
    next_due_date: '',
    administered_by: '',
    batch_number: '',
    notes: '',
  });

  // Upload form state
  const [uploadForm, setUploadForm] = useState({
    file: null as File | null,
    document_type: 'photo' as DocumentType,
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, [id]);

  async function loadData() {
    try {
      const [animal, history, vax, docs, vaxTypes] = await Promise.all([
        getLivestockById(id),
        getLocationHistory(id),
        getVaccinationsForLivestock(id),
        getDocumentsForLivestock(id),
        getVaccinationTypes(),
      ]);
      setLivestock(animal);
      setLocationHistory(history);
      setVaccinations(vax);
      setDocuments(docs);
      setVaccinationTypes(vaxTypes);
    } catch (err) {
      showToast('Failed to load animal details', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteLivestock(id);
      showToast('Animal deleted', 'success');
      router.push('/livestock');
    } catch (err) {
      showToast('Failed to delete animal', 'error');
      setDeleting(false);
    }
  };

  const handleAddVaccination = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vaxForm.vaccination_type_id) {
      showToast('Select a vaccination type', 'error');
      return;
    }
    try {
      await createVaccination({
        livestock_id: id,
        vaccination_type_id: vaxForm.vaccination_type_id,
        date_given: vaxForm.date_given,
        next_due_date: vaxForm.next_due_date || null,
        administered_by: vaxForm.administered_by || null,
        batch_number: vaxForm.batch_number || null,
        notes: vaxForm.notes || null,
      });
      showToast('Vaccination recorded', 'success');
      setShowVaxModal(false);
      setVaxForm({
        vaccination_type_id: '',
        date_given: toInputDate(new Date().toISOString()),
        next_due_date: '',
        administered_by: '',
        batch_number: '',
        notes: '',
      });
      const vax = await getVaccinationsForLivestock(id);
      setVaccinations(vax);
    } catch (err) {
      showToast('Failed to record vaccination', 'error');
    }
  };

  const handleDeleteVaccination = async (vaxId: string) => {
    try {
      await deleteVaccination(vaxId);
      setVaccinations((prev) => prev.filter((v) => v.id !== vaxId));
      showToast('Vaccination deleted', 'success');
    } catch (err) {
      showToast('Failed to delete vaccination', 'error');
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.file) {
      showToast('Select a file', 'error');
      return;
    }
    try {
      await uploadDocument(id, uploadForm.file, uploadForm.document_type, uploadForm.notes);
      showToast('Document uploaded', 'success');
      setShowUploadModal(false);
      setUploadForm({ file: null, document_type: 'photo', notes: '' });
      const docs = await getDocumentsForLivestock(id);
      setDocuments(docs);
    } catch (err) {
      showToast('Failed to upload document', 'error');
    }
  };

  const handleDeleteDocument = async (doc: Document) => {
    try {
      await deleteDocument(doc.id, doc.file_path);
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      showToast('Document deleted', 'success');
    } catch (err) {
      showToast('Failed to delete document', 'error');
    }
  };

  const handleVaxTypeChange = (typeId: string) => {
    const vaxType = vaccinationTypes.find((t) => t.id === typeId);
    let nextDue = '';
    if (vaxType?.default_interval_days && vaxForm.date_given) {
      const given = new Date(vaxForm.date_given);
      given.setDate(given.getDate() + vaxType.default_interval_days);
      nextDue = toInputDate(given.toISOString());
    }
    setVaxForm({ ...vaxForm, vaccination_type_id: typeId, next_due_date: nextDue });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-stone-500">Loading...</div>
      </div>
    );
  }

  if (!livestock) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-lg font-semibold text-stone-800">Animal not found</h2>
        <Link href="/livestock" className="btn btn-primary mt-4">
          Back to Livestock
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <Breadcrumbs items={[
        { label: 'Livestock', href: '/livestock' },
        { label: livestock.name }
      ]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="page-title">{livestock.name}</h1>
            {!livestock.is_active && (
              <span className="badge bg-stone-100 text-stone-500">Inactive</span>
            )}
          </div>
          <p className="page-description">
            {livestock.animal_type} {livestock.breed ? `• ${livestock.breed}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/livestock/${id}/edit`} className="btn btn-secondary">
            <Edit className="w-4 h-4" />
            <span className="hidden sm:inline">Edit</span>
          </Link>
          <button onClick={() => setShowDeleteConfirm(true)} className="btn btn-ghost text-red-600">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {(['details', 'history', 'vaccinations', 'documents'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`tab capitalize ${activeTab === tab ? 'tab-active' : ''}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Details Tab */}
      {activeTab === 'details' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card">
            <div className="card-header">
              <h2 className="font-semibold text-stone-800">Animal Details</h2>
            </div>
            <div className="card-body space-y-3">
              <div className="flex justify-between">
                <span className="text-stone-500">Type</span>
                <span className="text-stone-800">{livestock.animal_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Breed</span>
                <span className="text-stone-800">{livestock.breed || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Sex</span>
                <span className="text-stone-800">{livestock.sex || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Age</span>
                <span className="text-stone-800">{calculateAge(livestock.date_of_birth)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Date of Birth</span>
                <span className="text-stone-800">{formatDate(livestock.date_of_birth)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Color</span>
                <span className="text-stone-800">{livestock.color || '-'}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="font-semibold text-stone-800">Identification</h2>
            </div>
            <div className="card-body space-y-3">
              <div className="flex justify-between">
                <span className="text-stone-500">Passport Number</span>
                <span className="text-stone-800 font-mono">
                  {livestock.passport_number || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Microchip</span>
                <span className="text-stone-800 font-mono">
                  {livestock.microchip_number || '-'}
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header flex items-center gap-2">
              <User className="w-4 h-4 text-stone-400" />
              <h2 className="font-semibold text-stone-800">Owner</h2>
            </div>
            <div className="card-body">
              {livestock.owner_id ? (
                <Link
                  href={`/owners/${livestock.owner_id}`}
                  className="flex items-center justify-between group"
                >
                  <div>
                    <div className="font-medium text-stone-800 group-hover:underline">
                      {livestock.owner_name}
                    </div>
                    {livestock.owner_email && (
                      <div className="text-sm text-stone-500">{livestock.owner_email}</div>
                    )}
                  </div>
                </Link>
              ) : (
                <div className="text-stone-500">No owner assigned</div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header flex items-center gap-2">
              <MapPin className="w-4 h-4 text-stone-400" />
              <h2 className="font-semibold text-stone-800">Current Location</h2>
            </div>
            <div className="card-body">
              <div className="text-lg font-medium text-stone-800">{livestock.current_location}</div>
            </div>
          </div>

          <div className="card md:col-span-2">
            <div className="card-header">
              <h2 className="font-semibold text-stone-800">Pricing</h2>
            </div>
            <div className="card-body">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <div className="text-sm text-stone-500">Field (Weekly)</div>
                  <div className="text-lg font-medium text-stone-800">
                    {formatCurrency(livestock.field_rate_weekly)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-stone-500">Field (Daily)</div>
                  <div className="text-lg font-medium text-stone-800">
                    {formatCurrency(livestock.field_rate_daily)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-stone-500">Stable (Weekly)</div>
                  <div className="text-lg font-medium text-stone-800">
                    {formatCurrency(livestock.stable_rate_weekly)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-stone-500">Stable (Daily)</div>
                  <div className="text-lg font-medium text-stone-800">
                    {formatCurrency(livestock.stable_rate_daily)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {(livestock.feed_requirements || livestock.special_instructions || livestock.notes) && (
            <div className="card md:col-span-2">
              <div className="card-header">
                <h2 className="font-semibold text-stone-800">Care & Notes</h2>
              </div>
              <div className="card-body space-y-4">
                {livestock.feed_requirements && (
                  <div>
                    <div className="text-sm font-medium text-stone-500 mb-1">Feed Requirements</div>
                    <div className="text-stone-800 whitespace-pre-wrap">
                      {livestock.feed_requirements}
                    </div>
                  </div>
                )}
                {livestock.special_instructions && (
                  <div>
                    <div className="text-sm font-medium text-stone-500 mb-1">
                      Special Instructions
                    </div>
                    <div className="text-stone-800 whitespace-pre-wrap">
                      {livestock.special_instructions}
                    </div>
                  </div>
                )}
                {livestock.notes && (
                  <div>
                    <div className="text-sm font-medium text-stone-500 mb-1">Notes</div>
                    <div className="text-stone-800 whitespace-pre-wrap">{livestock.notes}</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Location History Tab */}
      {activeTab === 'history' && (
        <div className="card">
          <div className="card-header flex items-center gap-2">
            <Calendar className="w-4 h-4 text-stone-400" />
            <h2 className="font-semibold text-stone-800">Location History</h2>
          </div>
          {locationHistory.length === 0 ? (
            <div className="card-body text-center text-stone-500">No location history recorded</div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Location</th>
                    <th>Arrival</th>
                    <th>Departure</th>
                    <th>Duration</th>
                    <th>Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {locationHistory.map((loc) => (
                    <tr key={loc.id}>
                      <td>
                        <div className="font-medium text-stone-800">
                          {loc.location_type === 'field'
                            ? `Field: ${loc.field_name}`
                            : loc.location_type === 'stable'
                            ? `Stable: ${loc.stable_name}`
                            : 'Off-site'}
                        </div>
                      </td>
                      <td>{formatDate(loc.arrival_date)}</td>
                      <td>{loc.departure_date ? formatDate(loc.departure_date) : 'Current'}</td>
                      <td>{daysBetween(loc.arrival_date, loc.departure_date)} days</td>
                      <td>
                        {loc.rate_amount
                          ? `${formatCurrency(loc.rate_amount)}/${loc.rate_type}`
                          : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Vaccinations Tab */}
      {activeTab === 'vaccinations' && (
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Syringe className="w-4 h-4 text-stone-400" />
              <h2 className="font-semibold text-stone-800">Vaccinations</h2>
            </div>
            <button onClick={() => setShowVaxModal(true)} className="btn btn-primary btn-sm">
              <Plus className="w-4 h-4" />
              Add Vaccination
            </button>
          </div>
          {vaccinations.length === 0 ? (
            <div className="card-body text-center text-stone-500">No vaccinations recorded</div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Vaccination</th>
                    <th>Date Given</th>
                    <th>Next Due</th>
                    <th>Administered By</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {vaccinations.map((vax) => (
                    <tr key={vax.id}>
                      <td className="font-medium text-stone-800">{vax.vaccination_name}</td>
                      <td>{formatDate(vax.date_given)}</td>
                      <td>{vax.next_due_date ? formatDate(vax.next_due_date) : '-'}</td>
                      <td>{vax.administered_by || '-'}</td>
                      <td className="text-right">
                        <button
                          onClick={() => handleDeleteVaccination(vax.id)}
                          className="btn btn-ghost btn-sm text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Documents Tab */}
      {activeTab === 'documents' && (
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-stone-400" />
              <h2 className="font-semibold text-stone-800">Documents & Photos</h2>
            </div>
            <button onClick={() => setShowUploadModal(true)} className="btn btn-primary btn-sm">
              <Upload className="w-4 h-4" />
              Upload
            </button>
          </div>
          {documents.length === 0 ? (
            <div className="card-body text-center text-stone-500">No documents uploaded</div>
          ) : (
            <div className="card-body">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {documents.map((doc) => (
                  <div key={doc.id} className="border border-stone-200 rounded-lg p-3">
                    <div className="text-sm font-medium text-stone-800 truncate">{doc.file_name}</div>
                    <div className="text-xs text-stone-500 capitalize">{doc.document_type}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <a
                        href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/documents/${doc.file_path}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-sm"
                      >
                        View
                      </a>
                      <button
                        onClick={() => handleDeleteDocument(doc)}
                        className="btn btn-ghost btn-sm text-red-600"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Animal"
        message={`Are you sure you want to delete ${livestock.name}? This will also delete all location history, vaccinations, and documents.`}
        confirmText="Delete"
        isDestructive
        isLoading={deleting}
      />

      {/* Add Vaccination Modal */}
      <Modal
        isOpen={showVaxModal}
        onClose={() => setShowVaxModal(false)}
        title="Record Vaccination"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowVaxModal(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleAddVaccination}>
              Save
            </button>
          </>
        }
      >
        <form onSubmit={handleAddVaccination} className="space-y-4">
          <div>
            <label className="label">Vaccination Type *</label>
            <select
              value={vaxForm.vaccination_type_id}
              onChange={(e) => handleVaxTypeChange(e.target.value)}
              className="input"
              required
            >
              <option value="">Select type...</option>
              {vaccinationTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Date Given *</label>
              <input
                type="date"
                value={vaxForm.date_given}
                onChange={(e) => setVaxForm({ ...vaxForm, date_given: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">Next Due Date</label>
              <input
                type="date"
                value={vaxForm.next_due_date}
                onChange={(e) => setVaxForm({ ...vaxForm, next_due_date: e.target.value })}
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label">Administered By</label>
            <input
              type="text"
              value={vaxForm.administered_by}
              onChange={(e) => setVaxForm({ ...vaxForm, administered_by: e.target.value })}
              className="input"
              placeholder="e.g., Vet name"
            />
          </div>
          <div>
            <label className="label">Batch Number</label>
            <input
              type="text"
              value={vaxForm.batch_number}
              onChange={(e) => setVaxForm({ ...vaxForm, batch_number: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              value={vaxForm.notes}
              onChange={(e) => setVaxForm({ ...vaxForm, notes: e.target.value })}
              className="input min-h-[60px]"
            />
          </div>
        </form>
      </Modal>

      {/* Upload Modal */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Upload Document"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowUploadModal(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleUpload}>
              Upload
            </button>
          </>
        }
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="label">File *</label>
            <input
              type="file"
              onChange={(e) =>
                setUploadForm({ ...uploadForm, file: e.target.files?.[0] || null })
              }
              className="input"
              accept="image/*,.pdf"
              required
            />
          </div>
          <div>
            <label className="label">Document Type</label>
            <select
              value={uploadForm.document_type}
              onChange={(e) =>
                setUploadForm({ ...uploadForm, document_type: e.target.value as DocumentType })
              }
              className="input"
            >
              <option value="passport">Passport</option>
              <option value="photo">Photo</option>
              <option value="vet_report">Vet Report</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              value={uploadForm.notes}
              onChange={(e) => setUploadForm({ ...uploadForm, notes: e.target.value })}
              className="input min-h-[60px]"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
