'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Edit,
  Trash2,
  HopOff,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import {
  getField,
  getLivestockByField,
  getFieldHistory,
  deleteField,
  updateField,
  addFieldHistory,
} from '@/lib/api';
import type { Field, LivestockDetails, FieldHistory } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import { FieldForm } from '@/components/fields/FieldForm';

function getScoreColor(score: number | null): string {
  if (score === null) return 'bg-stone-100 text-stone-400';
  if (score >= 8) return 'bg-green-100 text-green-700';
  if (score >= 5) return 'bg-yellow-100 text-yellow-700';
  return 'bg-red-100 text-red-700';
}

export default function FieldDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [field, setField] = useState<Field | null>(null);
  const [livestock, setLivestock] = useState<LivestockDetails[]>([]);
  const [history, setHistory] = useState<FieldHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [historyForm, setHistoryForm] = useState({
    year: new Date().getFullYear(),
    crop_type: '',
    field_score: '',
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, [id]);

  async function loadData() {
    try {
      const [fieldData, livestockData, historyData] = await Promise.all([
        getField(id),
        getLivestockByField(id),
        getFieldHistory(id),
      ]);
      setField(fieldData);
      setLivestock(livestockData);
      setHistory(historyData);
    } catch (err) {
      showToast('Failed to load field details', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteField(id);
      showToast('Field deleted', 'success');
      router.push('/fields');
    } catch (err) {
      showToast('Failed to delete field', 'error');
      setDeleting(false);
    }
  };

  const handleAddHistory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addFieldHistory({
        field_id: id,
        year: historyForm.year,
        crop_type: historyForm.crop_type || null,
        field_score: historyForm.field_score ? parseInt(historyForm.field_score) : null,
        notes: historyForm.notes || null,
      });
      showToast('History entry added', 'success');
      setShowHistoryModal(false);
      setHistoryForm({
        year: new Date().getFullYear(),
        crop_type: '',
        field_score: '',
        notes: '',
      });
      const historyData = await getFieldHistory(id);
      setHistory(historyData);
    } catch (err) {
      showToast('Failed to add history entry', 'error');
    }
  };

  const handleUpdateScore = async (score: number) => {
    try {
      await updateField(id, { field_score: score });
      setField((prev) => (prev ? { ...prev, field_score: score } : prev));
      showToast('Field score updated', 'success');
    } catch (err) {
      showToast('Failed to update score', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-stone-500">Loading...</div>
      </div>
    );
  }

  if (!field) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-lg font-semibold text-stone-800">Field not found</h2>
        <Link href="/fields" className="btn btn-primary mt-4">
          Back to Fields
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Link href="/fields" className="btn btn-ghost p-2">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="page-title">{field.name}</h1>
              <span
                className={`w-10 h-10 flex items-center justify-center text-lg font-bold rounded-full ${getScoreColor(
                  field.field_score
                )}`}
              >
                {field.field_score ?? '-'}
              </span>
            </div>
            {field.farm_name && <p className="page-description">{field.farm_name}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowEditModal(true)} className="btn btn-secondary">
            <Edit className="w-4 h-4" />
            Edit
          </button>
          <button onClick={() => setShowDeleteConfirm(true)} className="btn btn-ghost text-red-600">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="stat-value">{field.size_acres || '-'}</div>
          <div className="stat-label">Acres</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{livestock.length}</div>
          <div className="stat-label">Current Livestock</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{field.max_capacity}</div>
          <div className="stat-label">Max Capacity</div>
        </div>
        <div className="stat-card">
          <div
            className={`stat-value ${
              field.max_capacity - livestock.length > 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {field.max_capacity - livestock.length}
          </div>
          <div className="stat-label">Available Spaces</div>
        </div>
      </div>

      {/* Quick Score Update */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Update Field Score</h2>
          <p className="text-sm text-stone-500">Quick update for grass quality</p>
        </div>
        <div className="card-body">
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
              <button
                key={score}
                onClick={() => handleUpdateScore(score)}
                className={`w-10 h-10 rounded-lg font-bold transition-colors ${
                  field.field_score === score
                    ? 'bg-stone-800 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {score}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Field Details */}
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-stone-800">Details</h2>
          </div>
          <div className="card-body space-y-3">
            <div className="flex justify-between">
              <span className="text-stone-500">Current Crop/Usage</span>
              <span className="text-stone-800">{field.current_crop || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Field Score</span>
              <span className="text-stone-800">{field.field_score || 'Not rated'}/10</span>
            </div>
            {field.notes && (
              <div className="pt-3 border-t border-stone-100">
                <div className="text-sm text-stone-500 mb-1">Notes</div>
                <div className="text-stone-800 whitespace-pre-wrap">{field.notes}</div>
              </div>
            )}
          </div>
        </div>

        {/* Livestock in Field */}
        <div className="card">
          <div className="card-header flex items-center gap-2">
            <HopOff className="w-4 h-4 text-stone-400" />
            <h2 className="font-semibold text-stone-800">Current Livestock</h2>
          </div>
          {livestock.length === 0 ? (
            <div className="card-body text-center text-stone-500">No livestock in this field</div>
          ) : (
            <div className="card-body p-0">
              <ul className="divide-y divide-stone-100">
                {livestock.map((animal) => (
                  <li key={animal.id} className="px-5 py-3">
                    <Link
                      href={`/livestock/${animal.id}`}
                      className="flex items-center justify-between hover:text-stone-600"
                    >
                      <div>
                        <div className="font-medium text-stone-800">{animal.name}</div>
                        <div className="text-sm text-stone-500">{animal.owner_name || 'No owner'}</div>
                      </div>
                      <span className="text-sm text-stone-500">{animal.animal_type}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Field History */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-stone-400" />
            <h2 className="font-semibold text-stone-800">Field History</h2>
          </div>
          <button onClick={() => setShowHistoryModal(true)} className="btn btn-ghost btn-sm">
            <TrendingUp className="w-4 h-4" />
            Add Entry
          </button>
        </div>
        {history.length === 0 ? (
          <div className="card-body text-center text-stone-500">No history recorded</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Crop/Usage</th>
                  <th>Score</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry) => (
                  <tr key={entry.id}>
                    <td className="font-medium text-stone-800">{entry.year}</td>
                    <td className="text-stone-600">{entry.crop_type || '-'}</td>
                    <td>
                      <span
                        className={`badge ${getScoreColor(entry.field_score)}`}
                      >
                        {entry.field_score ?? '-'}
                      </span>
                    </td>
                    <td className="text-stone-600 max-w-xs truncate">{entry.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Field"
        message={`Are you sure you want to delete ${field.name}? Livestock currently in this field will be marked as off-site.`}
        confirmText="Delete"
        isDestructive
        isLoading={deleting}
      />

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Field"
        size="lg"
      >
        <FieldForm field={field} />
      </Modal>

      {/* Add History Modal */}
      <Modal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        title="Add History Entry"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowHistoryModal(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleAddHistory}>
              Add Entry
            </button>
          </>
        }
      >
        <form onSubmit={handleAddHistory} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Year *</label>
              <input
                type="number"
                value={historyForm.year}
                onChange={(e) =>
                  setHistoryForm({ ...historyForm, year: parseInt(e.target.value) })
                }
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">Field Score</label>
              <select
                value={historyForm.field_score}
                onChange={(e) => setHistoryForm({ ...historyForm, field_score: e.target.value })}
                className="input"
              >
                <option value="">Not rated</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Crop/Usage</label>
            <input
              type="text"
              value={historyForm.crop_type}
              onChange={(e) => setHistoryForm({ ...historyForm, crop_type: e.target.value })}
              className="input"
              placeholder="e.g., Hay, Grazing, Silage"
            />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              value={historyForm.notes}
              onChange={(e) => setHistoryForm({ ...historyForm, notes: e.target.value })}
              className="input min-h-[60px]"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
