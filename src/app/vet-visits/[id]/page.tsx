'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Edit2, Trash2, Stethoscope, Calendar, CheckCircle, Clock } from 'lucide-react';
import { getVetVisit, updateVetVisit, deleteVetVisit } from '@/lib/api';
import type { VetVisitDetails, UpdateVetVisit } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatCurrency, toInputDate } from '@/lib/utils';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export default function VetVisitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { showToast } = useToast();
  const [visit, setVisit] = useState<VetVisitDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<UpdateVetVisit>({});

  useEffect(() => {
    loadVisit();
  }, [id]);

  async function loadVisit() {
    try {
      const data = await getVetVisit(id);
      if (data) {
        setVisit(data);
        setEditData({
          diagnosis: data.diagnosis,
          treatment: data.treatment,
          medications: data.medications,
          follow_up_date: data.follow_up_date,
          follow_up_completed: data.follow_up_completed,
          notes: data.notes,
        });
      } else {
        showToast('Visit not found', 'error');
        router.push('/vet-visits');
      }
    } catch (err) {
      showToast('Failed to load visit', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleMarkFollowUpComplete = async () => {
    try {
      await updateVetVisit(id, { follow_up_completed: true });
      showToast('Follow-up marked complete', 'success');
      loadVisit();
    } catch (err) {
      showToast('Failed to update', 'error');
    }
  };

  const handleSaveEdit = async () => {
    try {
      await updateVetVisit(id, editData);
      showToast('Visit updated', 'success');
      setEditing(false);
      loadVisit();
    } catch (err) {
      showToast('Failed to update visit', 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this vet visit record?')) return;
    
    try {
      await deleteVetVisit(id);
      showToast('Visit deleted', 'success');
      router.push('/vet-visits');
    } catch (err) {
      showToast('Failed to delete visit', 'error');
    }
  };

  if (loading || !visit) {
    return (
      <div className="space-y-6">
        <Breadcrumbs items={[
          { label: 'Vet Visits', href: '/vet-visits' },
          { label: 'Loading...' }
        ]} />
        <h1 className="page-title">Vet Visit</h1>
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      </div>
    );
  }

  const hasFollowUp = visit.follow_up_date && !visit.follow_up_completed;

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <Breadcrumbs items={[
        { label: 'Vet Visits', href: '/vet-visits' },
        { label: visit.livestock_name }
      ]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Vet Visit</h1>
          <p className="page-description">
            <Link href={`/livestock/${visit.livestock_id}`} className="hover:underline">
              {visit.livestock_name}
            </Link>
            {' • '}{formatDate(visit.visit_date)}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {hasFollowUp && (
            <button onClick={handleMarkFollowUpComplete} className="btn btn-primary">
              <CheckCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Complete Follow-up</span>
            </button>
          )}
          <button onClick={() => setEditing(!editing)} className="btn btn-secondary">
            <Edit2 className="w-4 h-4" />
          </button>
          <button onClick={handleDelete} className="btn bg-red-100 text-red-700 hover:bg-red-200">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Status badges */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="p-2 rounded-lg bg-blue-100">
          <Stethoscope className="w-5 h-5 text-blue-600" />
        </div>
        <span className="badge bg-blue-100 text-blue-700">{visit.reason}</span>
        {visit.vet_name && (
          <span className="badge bg-stone-100 text-stone-600">{visit.vet_name}</span>
        )}
        {hasFollowUp && (
          <span className="badge bg-orange-100 text-orange-700">
            <Clock className="w-3 h-3 mr-1" />
            Follow-up: {formatDate(visit.follow_up_date!)}
          </span>
        )}
        {visit.follow_up_completed && (
          <span className="badge bg-green-100 text-green-700">
            <CheckCircle className="w-3 h-3 mr-1" />
            Follow-up complete
          </span>
        )}
      </div>

      {/* Details */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Visit Details</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm text-stone-500">Reason for Visit</dt>
              <dd className="text-stone-800">{visit.reason}</dd>
            </div>
            {visit.vet_name && (
              <div>
                <dt className="text-sm text-stone-500">Veterinarian</dt>
                <dd className="text-stone-800">
                  {visit.vet_name}
                  {visit.vet_practice && <span className="text-stone-500"> ({visit.vet_practice})</span>}
                </dd>
              </div>
            )}
            {visit.cost && (
              <div>
                <dt className="text-sm text-stone-500">Cost</dt>
                <dd className="text-stone-800">{formatCurrency(visit.cost)}</dd>
              </div>
            )}
            {visit.location_name && (
              <div>
                <dt className="text-sm text-stone-500">Location</dt>
                <dd className="text-stone-800">{visit.location_name}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Diagnosis & Treatment</h2>
          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="label">Diagnosis</label>
                <textarea
                  value={editData.diagnosis || ''}
                  onChange={(e) => setEditData({ ...editData, diagnosis: e.target.value || null })}
                  className="input min-h-[80px]"
                  rows={3}
                />
              </div>
              <div>
                <label className="label">Treatment</label>
                <textarea
                  value={editData.treatment || ''}
                  onChange={(e) => setEditData({ ...editData, treatment: e.target.value || null })}
                  className="input min-h-[80px]"
                  rows={3}
                />
              </div>
              <div>
                <label className="label">Medications</label>
                <textarea
                  value={editData.medications || ''}
                  onChange={(e) => setEditData({ ...editData, medications: e.target.value || null })}
                  className="input min-h-[60px]"
                  rows={2}
                />
              </div>
              <div>
                <label className="label">Follow-up Date</label>
                <input
                  type="date"
                  value={editData.follow_up_date ? toInputDate(editData.follow_up_date) : ''}
                  onChange={(e) => setEditData({ ...editData, follow_up_date: e.target.value || null })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea
                  value={editData.notes || ''}
                  onChange={(e) => setEditData({ ...editData, notes: e.target.value || null })}
                  className="input min-h-[60px]"
                  rows={2}
                />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="btn btn-secondary">Cancel</button>
                <button onClick={handleSaveEdit} className="btn btn-primary">Save</button>
              </div>
            </div>
          ) : (
            <dl className="space-y-3">
              {visit.diagnosis && (
                <div>
                  <dt className="text-sm text-stone-500">Diagnosis</dt>
                  <dd className="text-stone-800 whitespace-pre-wrap">{visit.diagnosis}</dd>
                </div>
              )}
              {visit.treatment && (
                <div>
                  <dt className="text-sm text-stone-500">Treatment</dt>
                  <dd className="text-stone-800 whitespace-pre-wrap">{visit.treatment}</dd>
                </div>
              )}
              {visit.medications && (
                <div>
                  <dt className="text-sm text-stone-500">Medications</dt>
                  <dd className="text-stone-800 whitespace-pre-wrap">{visit.medications}</dd>
                </div>
              )}
              {visit.notes && (
                <div className="pt-3 border-t border-stone-100">
                  <dt className="text-sm text-stone-500 mb-1">Notes</dt>
                  <dd className="text-stone-800 whitespace-pre-wrap">{visit.notes}</dd>
                </div>
              )}
              {!visit.diagnosis && !visit.treatment && !visit.medications && !visit.notes && (
                <p className="text-stone-400 italic">No diagnosis or treatment recorded</p>
              )}
            </dl>
          )}
        </div>
      </div>
    </div>
  );
}
