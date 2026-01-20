'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Edit2, Trash2, Heart, Baby, Calendar } from 'lucide-react';
import { getBreedingRecord, updateBreedingRecord, deleteBreedingRecord } from '@/lib/api';
import type { BreedingRecordDetails, UpdateBreedingRecord, ScanResult, BreedingOutcome } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { formatDate, toInputDate } from '@/lib/utils';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

const coveringTypeLabels: Record<string, string> = {
  natural: 'Natural Cover',
  ai_fresh: 'AI (Fresh)',
  ai_chilled: 'AI (Chilled)',
  ai_frozen: 'AI (Frozen)',
  embryo_transfer: 'Embryo Transfer',
};

const outcomeColors: Record<string, string> = {
  foaled: 'bg-green-100 text-green-700',
  pending: 'bg-blue-100 text-blue-700',
  pregnant: 'bg-pink-100 text-pink-700',
  reabsorbed: 'bg-orange-100 text-orange-700',
  aborted: 'bg-red-100 text-red-700',
  slipped: 'bg-red-100 text-red-700',
};

export default function BreedingRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { showToast } = useToast();
  const [record, setRecord] = useState<BreedingRecordDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<UpdateBreedingRecord>({});

  useEffect(() => {
    loadRecord();
  }, [id]);

  async function loadRecord() {
    try {
      const data = await getBreedingRecord(id);
      if (data) {
        setRecord(data);
        setEditData({
          first_scan_date: data.first_scan_date,
          first_scan_result: data.first_scan_result,
          second_scan_date: data.second_scan_date,
          second_scan_result: data.second_scan_result,
          pregnancy_confirmed: data.pregnancy_confirmed,
          expected_foaling_date: data.expected_foaling_date,
          outcome: data.outcome,
          notes: data.notes,
        });
      } else {
        showToast('Record not found', 'error');
        router.push('/breeding');
      }
    } catch (err) {
      showToast('Failed to load record', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleSaveEdit = async () => {
    try {
      await updateBreedingRecord(id, editData);
      showToast('Record updated', 'success');
      setEditing(false);
      loadRecord();
    } catch (err) {
      showToast('Failed to update record', 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this breeding record?')) return;
    
    try {
      await deleteBreedingRecord(id);
      showToast('Record deleted', 'success');
      router.push('/breeding');
    } catch (err) {
      showToast('Failed to delete record', 'error');
    }
  };

  const getDaysUntilFoaling = () => {
    if (!record?.expected_foaling_date) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(record.expected_foaling_date);
    due.setHours(0, 0, 0, 0);
    return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  if (loading || !record) {
    return (
      <div className="space-y-6">
        <Breadcrumbs items={[
          { label: 'Breeding', href: '/breeding' },
          { label: 'Loading...' }
        ]} />
        <h1 className="page-title">Breeding Record</h1>
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      </div>
    );
  }

  const daysUntil = getDaysUntilFoaling();

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[
        { label: 'Breeding', href: '/breeding' },
        { label: record.mare_name }
      ]} />

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Breeding Record</h1>
          <p className="page-description">
            <Link href={`/livestock/${record.mare_id}`} className="hover:underline">
              {record.mare_name}
            </Link>
            {' • Covered '}{formatDate(record.covering_date)}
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

      <div className="flex items-center gap-3 flex-wrap">
        <div className="p-2 rounded-lg bg-pink-100">
          <Heart className="w-5 h-5 text-pink-600" />
        </div>
        <span className={`badge ${outcomeColors[record.status] || 'bg-stone-100 text-stone-600'}`}>
          {record.status}
        </span>
        {record.covering_type && (
          <span className="badge bg-stone-100 text-stone-600">
            {coveringTypeLabels[record.covering_type] || record.covering_type}
          </span>
        )}
        {record.pregnancy_confirmed && daysUntil !== null && (
          <span className={`badge ${
            daysUntil <= 7 ? 'bg-red-100 text-red-700' :
            daysUntil <= 30 ? 'bg-orange-100 text-orange-700' :
            'bg-blue-100 text-blue-700'
          }`}>
            <Baby className="w-3 h-3 mr-1" />
            {daysUntil <= 0 ? 'Due now!' : `${daysUntil} days to foaling`}
          </span>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Mare & Stallion Info */}
        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Covering Details</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm text-stone-500">Mare</dt>
              <dd className="text-stone-800">
                <Link href={`/livestock/${record.mare_id}`} className="hover:underline">
                  {record.mare_name}
                </Link>
                {record.mare_breed && <span className="text-stone-500 ml-2">({record.mare_breed})</span>}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-stone-500">Stallion</dt>
              <dd className="text-stone-800">
                {record.stallion_id ? (
                  <Link href={`/livestock/${record.stallion_id}`} className="hover:underline">
                    {record.resolved_stallion_name}
                  </Link>
                ) : (
                  record.resolved_stallion_name || 'Unknown'
                )}
                {record.resolved_stallion_breed && <span className="text-stone-500 ml-2">({record.resolved_stallion_breed})</span>}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-stone-500">Covering Date</dt>
              <dd className="text-stone-800">{formatDate(record.covering_date)}</dd>
            </div>
            {record.stud_farm && (
              <div>
                <dt className="text-sm text-stone-500">Stud Farm</dt>
                <dd className="text-stone-800">{record.stud_farm}</dd>
              </div>
            )}
            {record.stud_fee && (
              <div>
                <dt className="text-sm text-stone-500">Stud Fee</dt>
                <dd className="text-stone-800">£{record.stud_fee.toFixed(2)}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Pregnancy Tracking */}
        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Pregnancy Tracking</h2>
          {editing ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">First Scan Date</label>
                  <input
                    type="date"
                    value={editData.first_scan_date ? toInputDate(editData.first_scan_date) : ''}
                    onChange={(e) => setEditData({ ...editData, first_scan_date: e.target.value || null })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Result</label>
                  <select
                    value={editData.first_scan_result || ''}
                    onChange={(e) => setEditData({ ...editData, first_scan_result: (e.target.value || null) as ScanResult | null })}
                    className="input"
                  >
                    <option value="">Select...</option>
                    <option value="positive">Positive</option>
                    <option value="negative">Negative</option>
                    <option value="inconclusive">Inconclusive</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Second Scan Date</label>
                  <input
                    type="date"
                    value={editData.second_scan_date ? toInputDate(editData.second_scan_date) : ''}
                    onChange={(e) => setEditData({ ...editData, second_scan_date: e.target.value || null })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Result</label>
                  <select
                    value={editData.second_scan_result || ''}
                    onChange={(e) => setEditData({ ...editData, second_scan_result: (e.target.value || null) as ScanResult | null })}
                    className="input"
                  >
                    <option value="">Select...</option>
                    <option value="positive">Positive</option>
                    <option value="negative">Negative</option>
                    <option value="inconclusive">Inconclusive</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="pregnancy_confirmed"
                  checked={editData.pregnancy_confirmed || false}
                  onChange={(e) => setEditData({ ...editData, pregnancy_confirmed: e.target.checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="pregnancy_confirmed">Pregnancy Confirmed</label>
              </div>
              <div>
                <label className="label">Expected Foaling Date</label>
                <input
                  type="date"
                  value={editData.expected_foaling_date ? toInputDate(editData.expected_foaling_date) : ''}
                  onChange={(e) => setEditData({ ...editData, expected_foaling_date: e.target.value || null })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Outcome</label>
                <select
                  value={editData.outcome || ''}
                  onChange={(e) => setEditData({ ...editData, outcome: (e.target.value || null) as BreedingOutcome | null })}
                  className="input"
                >
                  <option value="">Pending</option>
                  <option value="foaled">Foaled</option>
                  <option value="reabsorbed">Reabsorbed</option>
                  <option value="aborted">Aborted</option>
                  <option value="slipped">Slipped</option>
                </select>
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
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="btn btn-secondary">Cancel</button>
                <button onClick={handleSaveEdit} className="btn btn-primary">Save</button>
              </div>
            </div>
          ) : (
            <dl className="space-y-3">
              {record.first_scan_date && (
                <div>
                  <dt className="text-sm text-stone-500">First Scan</dt>
                  <dd className="text-stone-800">
                    {formatDate(record.first_scan_date)}
                    {record.first_scan_result && (
                      <span className={`ml-2 badge ${
                        record.first_scan_result === 'positive' ? 'bg-green-100 text-green-700' :
                        record.first_scan_result === 'negative' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {record.first_scan_result}
                      </span>
                    )}
                  </dd>
                </div>
              )}
              {record.second_scan_date && (
                <div>
                  <dt className="text-sm text-stone-500">Second Scan</dt>
                  <dd className="text-stone-800">
                    {formatDate(record.second_scan_date)}
                    {record.second_scan_result && (
                      <span className={`ml-2 badge ${
                        record.second_scan_result === 'positive' ? 'bg-green-100 text-green-700' :
                        record.second_scan_result === 'negative' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {record.second_scan_result}
                      </span>
                    )}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-sm text-stone-500">Pregnancy Confirmed</dt>
                <dd className="text-stone-800">{record.pregnancy_confirmed ? 'Yes' : 'No'}</dd>
              </div>
              {record.expected_foaling_date && (
                <div>
                  <dt className="text-sm text-stone-500">Expected Foaling</dt>
                  <dd className="text-stone-800">{formatDate(record.expected_foaling_date)}</dd>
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
