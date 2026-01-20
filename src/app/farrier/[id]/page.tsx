'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Edit2, Trash2, Scissors } from 'lucide-react';
import { getFarrierVisit, updateFarrierVisit, deleteFarrierVisit } from '@/lib/api';
import type { FarrierVisitDetails, UpdateFarrierVisit } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { formatDate, toInputDate } from '@/lib/utils';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

const serviceTypeLabels: Record<string, string> = {
  trim: 'Trim',
  front_shoes: 'Front Shoes',
  full_set: 'Full Set',
  remedial: 'Remedial',
  removal: 'Shoe Removal',
  other: 'Other',
};

export default function FarrierVisitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { showToast } = useToast();
  const [visit, setVisit] = useState<FarrierVisitDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<UpdateFarrierVisit>({});

  useEffect(() => {
    loadVisit();
  }, [id]);

  async function loadVisit() {
    try {
      const data = await getFarrierVisit(id);
      if (data) {
        setVisit(data);
        setEditData({
          farrier_name: data.farrier_name,
          cost: data.cost,
          next_due_date: data.next_due_date,
          condition_notes: data.condition_notes,
          notes: data.notes,
        });
      } else {
        showToast('Visit not found', 'error');
        router.push('/farrier');
      }
    } catch (err) {
      showToast('Failed to load visit', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleSaveEdit = async () => {
    try {
      await updateFarrierVisit(id, editData);
      showToast('Visit updated', 'success');
      setEditing(false);
      loadVisit();
    } catch (err) {
      showToast('Failed to update visit', 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this farrier visit?')) return;
    
    try {
      await deleteFarrierVisit(id);
      showToast('Visit deleted', 'success');
      router.push('/farrier');
    } catch (err) {
      showToast('Failed to delete visit', 'error');
    }
  };

  if (loading || !visit) {
    return (
      <div className="space-y-6">
        <Breadcrumbs items={[
          { label: 'Farrier', href: '/farrier' },
          { label: 'Loading...' }
        ]} />
        <h1 className="page-title">Farrier Visit</h1>
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[
        { label: 'Farrier', href: '/farrier' },
        { label: visit.livestock_name }
      ]} />

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Farrier Visit</h1>
          <p className="page-description">
            <Link href={`/livestock/${visit.livestock_id}`} className="hover:underline">
              {visit.livestock_name}
            </Link>
            {' • '}{formatDate(visit.visit_date)}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setEditing(!editing)} className="btn btn-secondary">
            <Edit2 className="w-4 h-4" />
          </button>
          <button onClick={handleDelete} className="btn bg-red-100 text-red-700 hover:bg-red-200">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-amber-100">
          <Scissors className="w-5 h-5 text-amber-600" />
        </div>
        <span className="badge bg-amber-100 text-amber-700">
          {serviceTypeLabels[visit.service_type] || visit.service_type}
        </span>
        {visit.days_until_due !== null && (
          <span className={`badge ${
            visit.days_until_due <= 0 ? 'bg-red-100 text-red-700' :
            visit.days_until_due <= 7 ? 'bg-orange-100 text-orange-700' :
            'bg-green-100 text-green-700'
          }`}>
            {visit.days_until_due <= 0 ? 'Overdue' : `Due in ${visit.days_until_due} days`}
          </span>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Visit Details</h2>
          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="label">Farrier Name</label>
                <input
                  type="text"
                  value={editData.farrier_name || ''}
                  onChange={(e) => setEditData({ ...editData, farrier_name: e.target.value || null })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Cost (£)</label>
                <input
                  type="number"
                  value={editData.cost || ''}
                  onChange={(e) => setEditData({ ...editData, cost: e.target.value ? parseFloat(e.target.value) : null })}
                  className="input"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="label">Next Due Date</label>
                <input
                  type="date"
                  value={editData.next_due_date ? toInputDate(editData.next_due_date) : ''}
                  onChange={(e) => setEditData({ ...editData, next_due_date: e.target.value || null })}
                  className="input"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="btn btn-secondary">Cancel</button>
                <button onClick={handleSaveEdit} className="btn btn-primary">Save</button>
              </div>
            </div>
          ) : (
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-stone-500">Farrier</dt>
                <dd className="text-stone-800">{visit.farrier_name || 'Not recorded'}</dd>
              </div>
              <div>
                <dt className="text-sm text-stone-500">Cost</dt>
                <dd className="text-stone-800">{visit.cost ? `£${visit.cost.toFixed(2)}` : 'Not recorded'}</dd>
              </div>
              <div>
                <dt className="text-sm text-stone-500">Next Due</dt>
                <dd className="text-stone-800">{visit.next_due_date ? formatDate(visit.next_due_date) : 'Not set'}</dd>
              </div>
            </dl>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Notes</h2>
          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="label">Condition Notes</label>
                <textarea
                  value={editData.condition_notes || ''}
                  onChange={(e) => setEditData({ ...editData, condition_notes: e.target.value || null })}
                  className="input min-h-[80px]"
                  rows={3}
                  placeholder="Hoof condition observations"
                />
              </div>
              <div>
                <label className="label">General Notes</label>
                <textarea
                  value={editData.notes || ''}
                  onChange={(e) => setEditData({ ...editData, notes: e.target.value || null })}
                  className="input min-h-[80px]"
                  rows={3}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {visit.condition_notes && (
                <div>
                  <dt className="text-sm text-stone-500 mb-1">Hoof Condition</dt>
                  <dd className="text-stone-800 whitespace-pre-wrap">{visit.condition_notes}</dd>
                </div>
              )}
              {visit.notes && (
                <div>
                  <dt className="text-sm text-stone-500 mb-1">Notes</dt>
                  <dd className="text-stone-800 whitespace-pre-wrap">{visit.notes}</dd>
                </div>
              )}
              {!visit.condition_notes && !visit.notes && (
                <p className="text-stone-400 italic">No notes recorded</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
