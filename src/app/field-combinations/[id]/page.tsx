'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Link2,
  Unlink,
  Plus,
  TreeDeciduous,
} from 'lucide-react';
import {
  getFieldCombination,
  getFieldsInCombination,
  updateFieldCombination,
  deleteFieldCombination,
  addFieldToCombination,
  removeFieldFromCombination,
  getFields,
} from '@/lib/api';
import type { FieldCombinationDetails, Field } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export default function FieldCombinationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [combination, setCombination] = useState<FieldCombinationDetails | null>(null);
  const [linkedFields, setLinkedFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);

  // For adding fields
  const [availableFields, setAvailableFields] = useState<Field[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([]);

  // For editing
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', description: '', is_active: true });

  // For deleting
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  async function loadData() {
    try {
      const [comboData, fieldsData] = await Promise.all([
        getFieldCombination(id),
        getFieldsInCombination(id),
      ]);
      setCombination(comboData);
      setLinkedFields(fieldsData);

      if (comboData) {
        setEditForm({
          name: comboData.name,
          description: comboData.description || '',
          is_active: comboData.is_active,
        });
      }
    } catch (err) {
      showToast('Failed to load combination', 'error');
    } finally {
      setLoading(false);
    }
  }

  const loadAvailableFields = async () => {
    try {
      const allFields = await getFields();
      const linkedIds = new Set(linkedFields.map(f => f.id));
      setAvailableFields(allFields.filter(f => !linkedIds.has(f.id)));
      setShowAddModal(true);
    } catch (err) {
      showToast('Failed to load fields', 'error');
    }
  };

  const handleAddFields = async () => {
    if (selectedToAdd.length === 0) return;
    try {
      for (const fieldId of selectedToAdd) {
        await addFieldToCombination(id, fieldId);
      }
      showToast(`Added ${selectedToAdd.length} field(s)`, 'success');
      setShowAddModal(false);
      setSelectedToAdd([]);
      loadData();
    } catch (err) {
      showToast('Failed to add fields', 'error');
    }
  };

  const handleRemoveField = async (fieldId: string, fieldName: string) => {
    if (linkedFields.length <= 2) {
      showToast('A combination must have at least 2 fields', 'error');
      return;
    }
    try {
      await removeFieldFromCombination(id, fieldId);
      setLinkedFields(prev => prev.filter(f => f.id !== fieldId));
      showToast(`${fieldName} removed`, 'success');
    } catch (err) {
      showToast('Failed to remove field', 'error');
    }
  };

  const handleToggleActive = async () => {
    try {
      await updateFieldCombination(id, { is_active: !combination?.is_active });
      showToast(combination?.is_active ? 'Gates closed' : 'Gates opened', 'success');
      loadData();
    } catch (err) {
      showToast('Failed to update', 'error');
    }
  };

  const handleUpdateCombination = async () => {
    if (!editForm.name.trim()) {
      showToast('Name is required', 'error');
      return;
    }
    try {
      await updateFieldCombination(id, {
        name: editForm.name,
        description: editForm.description || null,
      });
      showToast('Updated successfully', 'success');
      setShowEditModal(false);
      loadData();
    } catch (err) {
      showToast('Failed to update', 'error');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteFieldCombination(id);
      showToast('Combination deleted', 'success');
      router.push('/field-combinations');
    } catch (err) {
      showToast('Failed to delete', 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-stone-500">Loading...</div>
      </div>
    );
  }

  if (!combination) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-lg font-semibold text-stone-800">Combination not found</h2>
        <Link href="/field-combinations" className="btn btn-primary mt-4">
          Back to Combinations
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Link href="/field-combinations" className="btn btn-ghost p-2">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="page-title">{combination.name}</h1>
              <span className={`badge ${
                combination.is_active 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-stone-100 text-stone-500'
              }`}>
                {combination.is_active ? 'Gates Open' : 'Gates Closed'}
              </span>
            </div>
            <p className="page-description">
              {combination.field_count} fields • {combination.total_acres} acres • {combination.current_livestock_count} animals
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleActive}
            className={`btn ${combination.is_active ? 'btn-secondary' : 'btn-primary'}`}
          >
            {combination.is_active ? (
              <>
                <Unlink className="w-4 h-4" />
                Close Gates
              </>
            ) : (
              <>
                <Link2 className="w-4 h-4" />
                Open Gates
              </>
            )}
          </button>
          <button onClick={() => setShowEditModal(true)} className="btn btn-secondary">
            <Edit className="w-4 h-4" />
          </button>
          <button onClick={() => setShowDeleteConfirm(true)} className="btn btn-ghost text-red-600">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Description */}
      {combination.description && (
        <div className="card">
          <div className="card-body">
            <p className="text-stone-700">{combination.description}</p>
          </div>
        </div>
      )}

      {/* Linked Fields */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TreeDeciduous className="w-5 h-5 text-stone-600" />
            <h2 className="font-semibold text-stone-800">Linked Fields</h2>
          </div>
          <button onClick={loadAvailableFields} className="btn btn-primary btn-sm">
            <Plus className="w-4 h-4" />
            Add Field
          </button>
        </div>
        <div className="card-body p-0">
          <div className="divide-y divide-stone-100">
            {linkedFields.map((field) => (
              <div key={field.id} className="px-5 py-4 flex items-center justify-between">
                <div>
                  <Link
                    href={`/fields/${field.id}`}
                    className="font-medium text-stone-800 hover:underline"
                  >
                    {field.name}
                  </Link>
                  <div className="text-sm text-stone-500">
                    {field.size_acres ? `${field.size_acres} acres • ` : ''}
                    Capacity: {field.max_capacity}
                    {field.field_score && ` • Score: ${field.field_score}/10`}
                  </div>
                </div>
                <button
                  onClick={() => handleRemoveField(field.id, field.name)}
                  className="btn btn-ghost btn-sm text-red-600"
                  title="Remove from combination"
                  disabled={linkedFields.length <= 2}
                >
                  <Unlink className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Fields Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => { setShowAddModal(false); setSelectedToAdd([]); }}
        title="Add Fields to Combination"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleAddFields}
              disabled={selectedToAdd.length === 0}
            >
              Add {selectedToAdd.length || ''} Field{selectedToAdd.length !== 1 ? 's' : ''}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {availableFields.length === 0 ? (
            <p className="text-center text-stone-500 py-4">
              All fields are already in this combination
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 max-h-[400px] overflow-y-auto">
              {availableFields.map((field) => {
                const isSelected = selectedToAdd.includes(field.id);
                return (
                  <button
                    key={field.id}
                    type="button"
                    onClick={() =>
                      setSelectedToAdd(prev =>
                        prev.includes(field.id)
                          ? prev.filter(i => i !== field.id)
                          : [...prev, field.id]
                      )
                    }
                    className={`p-3 rounded-lg border-2 text-left transition-colors ${
                      isSelected
                        ? 'border-stone-800 bg-stone-50'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="font-medium text-stone-800">{field.name}</div>
                    <div className="text-xs text-stone-500">
                      {field.size_acres ? `${field.size_acres} acres • ` : ''}
                      Cap: {field.max_capacity}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Combination"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleUpdateCombination}>
              Save Changes
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="label">Name *</label>
            <input
              type="text"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              className="input min-h-[80px]"
            />
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Combination"
        message={`Are you sure you want to delete "${combination.name}"? The individual fields will remain.`}
        confirmText="Delete"
        isDestructive
        isLoading={deleting}
      />
    </div>
  );
}
