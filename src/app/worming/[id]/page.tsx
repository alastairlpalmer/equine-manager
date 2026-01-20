'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Edit2, Trash2, Pill } from 'lucide-react';
import { getWormingRecord, updateWormingRecord, deleteWormingRecord } from '@/lib/api';
import type { WormingRecordDetails, UpdateWormingRecord, WormingIngredient } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { formatDate, toInputDate } from '@/lib/utils';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export default function WormingRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { showToast } = useToast();
  const [record, setRecord] = useState<WormingRecordDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<UpdateWormingRecord>({});

  useEffect(() => {
    loadRecord();
  }, [id]);

  async function loadRecord() {
    try {
      const data = await getWormingRecord(id);
      if (data) {
        setRecord(data);
        setEditData({
          product_name: data.product_name,
          active_ingredient: data.active_ingredient,
          dose: data.dose,
          next_due_date: data.next_due_date,
          fec_before: data.fec_before,
          fec_after: data.fec_after,
          notes: data.notes,
        });
      } else {
        showToast('Record not found', 'error');
        router.push('/worming');
      }
    } catch (err) {
      showToast('Failed to load record', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleSaveEdit = async () => {
    try {
      await updateWormingRecord(id, editData);
      showToast('Record updated', 'success');
      setEditing(false);
      loadRecord();
    } catch (err) {
      showToast('Failed to update record', 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this worming record?')) return;
    
    try {
      await deleteWormingRecord(id);
      showToast('Record deleted', 'success');
      router.push('/worming');
    } catch (err) {
      showToast('Failed to delete record', 'error');
    }
  };

  if (loading || !record) {
    return (
      <div className="space-y-6">
        <Breadcrumbs items={[
          { label: 'Worming', href: '/worming' },
          { label: 'Loading...' }
        ]} />
        <h1 className="page-title">Worming Record</h1>
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[
        { label: 'Worming', href: '/worming' },
        { label: record.livestock_name }
      ]} />

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="page-title">{record.product_name}</h1>
          <p className="page-description">
            <Link href={`/livestock/${record.livestock_id}`} className="hover:underline">
              {record.livestock_name}
            </Link>
            {' • '}{formatDate(record.date_given)}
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
        <div className="p-2 rounded-lg bg-purple-100">
          <Pill className="w-5 h-5 text-purple-600" />
        </div>
        {record.active_ingredient && (
          <span className="badge bg-purple-100 text-purple-700">
            {record.active_ingredient}
          </span>
        )}
        {record.days_until_due !== null && (
          <span className={`badge ${
            record.days_until_due <= 0 ? 'bg-red-100 text-red-700' :
            record.days_until_due <= 14 ? 'bg-orange-100 text-orange-700' :
            'bg-green-100 text-green-700'
          }`}>
            {record.days_until_due <= 0 ? 'Overdue' : `Due in ${record.days_until_due} days`}
          </span>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Product Details</h2>
          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="label">Product Name</label>
                <input
                  type="text"
                  value={editData.product_name || ''}
                  onChange={(e) => setEditData({ ...editData, product_name: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Active Ingredient</label>
                <input
                  type="text"
                  value={editData.active_ingredient as string || ''}
                  onChange={(e) => setEditData({ ...editData, active_ingredient: (e.target.value || null) as WormingIngredient | null })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Dose</label>
                <input
                  type="text"
                  value={editData.dose || ''}
                  onChange={(e) => setEditData({ ...editData, dose: e.target.value || null })}
                  className="input"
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
                <dt className="text-sm text-stone-500">Product</dt>
                <dd className="text-stone-800">{record.product_name}</dd>
              </div>
              {record.active_ingredient && (
                <div>
                  <dt className="text-sm text-stone-500">Active Ingredient</dt>
                  <dd className="text-stone-800">{record.active_ingredient}</dd>
                </div>
              )}
              {record.dose && (
                <div>
                  <dt className="text-sm text-stone-500">Dose</dt>
                  <dd className="text-stone-800">{record.dose}</dd>
                </div>
              )}
              {record.weight_at_dosing && (
                <div>
                  <dt className="text-sm text-stone-500">Weight at Dosing</dt>
                  <dd className="text-stone-800">{record.weight_at_dosing}</dd>
                </div>
              )}
              {record.batch_number && (
                <div>
                  <dt className="text-sm text-stone-500">Batch Number</dt>
                  <dd className="text-stone-800">{record.batch_number}</dd>
                </div>
              )}
              <div>
                <dt className="text-sm text-stone-500">Next Due</dt>
                <dd className="text-stone-800">{record.next_due_date ? formatDate(record.next_due_date) : 'Not set'}</dd>
              </div>
            </dl>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4">FEC Results</h2>
          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="label">FEC Before (epg)</label>
                <input
                  type="number"
                  value={editData.fec_before || ''}
                  onChange={(e) => setEditData({ ...editData, fec_before: e.target.value ? parseInt(e.target.value) : null })}
                  className="input"
                  min="0"
                />
              </div>
              <div>
                <label className="label">FEC After (epg)</label>
                <input
                  type="number"
                  value={editData.fec_after || ''}
                  onChange={(e) => setEditData({ ...editData, fec_after: e.target.value ? parseInt(e.target.value) : null })}
                  className="input"
                  min="0"
                />
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea
                  value={editData.notes || ''}
                  onChange={(e) => setEditData({ ...editData, notes: e.target.value || null })}
                  className="input min-h-[80px]"
                  rows={3}
                />
              </div>
            </div>
          ) : (
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-stone-500">FEC Before Treatment</dt>
                <dd className="text-stone-800">{record.fec_before !== null ? `${record.fec_before} epg` : 'Not tested'}</dd>
              </div>
              <div>
                <dt className="text-sm text-stone-500">FEC After Treatment</dt>
                <dd className="text-stone-800">{record.fec_after !== null ? `${record.fec_after} epg` : 'Not tested'}</dd>
              </div>
              {record.fec_before !== null && record.fec_after !== null && (
                <div>
                  <dt className="text-sm text-stone-500">Reduction</dt>
                  <dd className={`font-medium ${
                    record.fec_after < record.fec_before * 0.1 ? 'text-green-600' : 'text-orange-600'
                  }`}>
                    {Math.round((1 - record.fec_after / record.fec_before) * 100)}%
                  </dd>
                </div>
              )}
              {record.notes && (
                <div className="pt-3 border-t border-stone-100">
                  <dt className="text-sm text-stone-500 mb-1">Notes</dt>
                  <dd className="text-stone-800 whitespace-pre-wrap">{record.notes}</dd>
                </div>
              )}
            </dl>
          )}
        </div>
      </div>
    </div>
  );
}
