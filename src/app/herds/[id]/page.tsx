'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Plus,
  MapPin,
  X,
  MoveRight,
  Users,
} from 'lucide-react';
import {
  getHerd,
  getHerdMembers,
  updateHerd,
  deleteHerd,
  getLivestock,
  addToHerd,
  removeFromHerd,
  moveHerd,
  getFields,
  getFieldCombinations,
} from '@/lib/api';
import type { HerdDetails, LivestockDetails, Field, FieldCombinationDetails } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export default function HerdDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [herd, setHerd] = useState<HerdDetails | null>(null);
  const [members, setMembers] = useState<LivestockDetails[]>([]);
  const [loading, setLoading] = useState(true);

  // For adding members
  const [availableLivestock, setAvailableLivestock] = useState<LivestockDetails[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([]);

  // For moving herd
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [fields, setFields] = useState<Field[]>([]);
  const [combinations, setCombinations] = useState<FieldCombinationDetails[]>([]);
  const [moveTarget, setMoveTarget] = useState<{ type: 'field' | 'combination'; id: string } | null>(null);
  const [moving, setMoving] = useState(false);

  // For editing
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', description: '', notes: '' });

  // For deleting
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  async function loadData() {
    try {
      const [herdData, membersData] = await Promise.all([
        getHerd(id),
        getHerdMembers(id),
      ]);
      setHerd(herdData);
      setMembers(membersData);

      if (herdData) {
        setEditForm({
          name: herdData.name,
          description: herdData.description || '',
          notes: herdData.notes || '',
        });
      }
    } catch (err) {
      showToast('Failed to load herd', 'error');
    } finally {
      setLoading(false);
    }
  }

  const loadAvailableLivestock = async () => {
    const all = await getLivestock(true);
    // Filter to animals not in any herd
    setAvailableLivestock(all.filter(l => !l.herd_id));
    setShowAddModal(true);
  };

  const loadMoveOptions = async () => {
    const [fieldsData, combosData] = await Promise.all([
      getFields(),
      getFieldCombinations(),
    ]);
    setFields(fieldsData);
    setCombinations(combosData);
    setShowMoveModal(true);
  };

  const handleAddMembers = async () => {
    if (selectedToAdd.length === 0) return;
    try {
      for (const livestockId of selectedToAdd) {
        await addToHerd(id, livestockId);
      }
      showToast(`Added ${selectedToAdd.length} animal(s) to herd`, 'success');
      setShowAddModal(false);
      setSelectedToAdd([]);
      loadData();
    } catch (err) {
      showToast('Failed to add animals', 'error');
    }
  };

  const handleRemoveMember = async (livestockId: string, name: string) => {
    try {
      await removeFromHerd(livestockId);
      setMembers(prev => prev.filter(m => m.id !== livestockId));
      showToast(`${name} removed from herd`, 'success');
    } catch (err) {
      showToast('Failed to remove animal', 'error');
    }
  };

  const handleMoveHerd = async () => {
    if (!moveTarget) {
      showToast('Select a destination', 'error');
      return;
    }
    setMoving(true);
    try {
      const count = await moveHerd(
        id,
        moveTarget.type === 'field' ? moveTarget.id : null,
        moveTarget.type === 'combination' ? moveTarget.id : null
      );
      showToast(`Moved ${count} animal(s) successfully`, 'success');
      setShowMoveModal(false);
      setMoveTarget(null);
      loadData();
    } catch (err) {
      showToast('Failed to move herd', 'error');
    } finally {
      setMoving(false);
    }
  };

  const handleUpdateHerd = async () => {
    if (!editForm.name.trim()) {
      showToast('Name is required', 'error');
      return;
    }
    try {
      await updateHerd(id, {
        name: editForm.name,
        description: editForm.description || null,
        notes: editForm.notes || null,
      });
      showToast('Herd updated', 'success');
      setShowEditModal(false);
      loadData();
    } catch (err) {
      showToast('Failed to update herd', 'error');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteHerd(id);
      showToast('Herd deleted', 'success');
      router.push('/herds');
    } catch (err) {
      showToast('Failed to delete herd', 'error');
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

  if (!herd) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-lg font-semibold text-stone-800">Herd not found</h2>
        <Link href="/herds" className="btn btn-primary mt-4">
          Back to Herds
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Link href="/herds" className="btn btn-ghost p-2">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="page-title">{herd.name}</h1>
            <p className="page-description">
              {herd.member_count} animal{herd.member_count !== 1 ? 's' : ''}
              {herd.current_fields && herd.current_fields.length > 0 && (
                <> • {herd.current_fields.join(', ')}</>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={loadMoveOptions} className="btn btn-primary" disabled={members.length === 0}>
            <MoveRight className="w-4 h-4" />
            Move Herd
          </button>
          <button onClick={() => setShowEditModal(true)} className="btn btn-secondary">
            <Edit className="w-4 h-4" />
          </button>
          <button onClick={() => setShowDeleteConfirm(true)} className="btn btn-ghost text-red-600">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Description/Notes */}
      {(herd.description || herd.notes) && (
        <div className="card">
          <div className="card-body">
            {herd.description && (
              <p className="text-stone-700">{herd.description}</p>
            )}
            {herd.notes && (
              <p className="text-sm text-stone-500 mt-2">{herd.notes}</p>
            )}
          </div>
        </div>
      )}

      {/* Members */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-stone-600" />
            <h2 className="font-semibold text-stone-800">Herd Members</h2>
          </div>
          <button onClick={loadAvailableLivestock} className="btn btn-primary btn-sm">
            <Plus className="w-4 h-4" />
            Add Animals
          </button>
        </div>
        {members.length === 0 ? (
          <div className="card-body text-center text-stone-500 py-8">
            No animals in this herd yet. Add some to get started.
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type / Breed</th>
                  <th>Owner</th>
                  <th>Current Location</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {members.map((animal) => (
                  <tr key={animal.id}>
                    <td>
                      <Link
                        href={`/livestock/${animal.id}`}
                        className="font-medium text-stone-800 hover:underline"
                      >
                        {animal.name}
                      </Link>
                    </td>
                    <td>
                      <div className="text-stone-800">{animal.animal_type}</div>
                      {animal.breed && (
                        <div className="text-xs text-stone-500">{animal.breed}</div>
                      )}
                    </td>
                    <td className="text-stone-600">{animal.owner_name || '-'}</td>
                    <td className="text-stone-600">{animal.current_location}</td>
                    <td className="text-right">
                      <button
                        onClick={() => handleRemoveMember(animal.id, animal.name)}
                        className="btn btn-ghost btn-sm text-red-600"
                        title="Remove from herd"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Members Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => { setShowAddModal(false); setSelectedToAdd([]); }}
        title="Add Animals to Herd"
        size="lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleAddMembers}
              disabled={selectedToAdd.length === 0}
            >
              Add {selectedToAdd.length || ''} Animal{selectedToAdd.length !== 1 ? 's' : ''}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-stone-500">
            Select animals to add to this herd. Only animals not currently in a herd are shown.
          </p>
          {availableLivestock.length === 0 ? (
            <p className="text-center text-stone-500 py-4">No available animals to add</p>
          ) : (
            <div className="grid grid-cols-2 gap-2 max-h-[400px] overflow-y-auto">
              {availableLivestock.map((animal) => {
                const isSelected = selectedToAdd.includes(animal.id);
                return (
                  <button
                    key={animal.id}
                    type="button"
                    onClick={() =>
                      setSelectedToAdd(prev =>
                        prev.includes(animal.id)
                          ? prev.filter(i => i !== animal.id)
                          : [...prev, animal.id]
                      )
                    }
                    className={`p-3 rounded-lg border-2 text-left transition-colors ${
                      isSelected
                        ? 'border-stone-800 bg-stone-50'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="font-medium text-stone-800">{animal.name}</div>
                    <div className="text-xs text-stone-500">
                      {animal.breed || animal.animal_type}
                    </div>
                    <div className="text-xs text-stone-400 mt-1">{animal.owner_name || 'No owner'}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </Modal>

      {/* Move Herd Modal */}
      <Modal
        isOpen={showMoveModal}
        onClose={() => { setShowMoveModal(false); setMoveTarget(null); }}
        title="Move Herd"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowMoveModal(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleMoveHerd}
              disabled={!moveTarget || moving}
            >
              {moving ? 'Moving...' : 'Move Herd'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-stone-500">
            All {members.length} animal(s) in this herd will be moved to the selected location.
          </p>

          {combinations.length > 0 && (
            <div>
              <label className="label">Combined Fields (Linked)</label>
              <div className="space-y-2">
                {combinations.map((combo) => (
                  <button
                    key={combo.id}
                    type="button"
                    onClick={() => setMoveTarget({ type: 'combination', id: combo.id })}
                    className={`w-full p-3 rounded-lg border-2 text-left transition-colors ${
                      moveTarget?.type === 'combination' && moveTarget.id === combo.id
                        ? 'border-stone-800 bg-stone-50'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="font-medium text-stone-800">{combo.name}</div>
                    <div className="text-xs text-stone-500">
                      {combo.field_names?.join(' + ')} • {combo.total_acres} acres total
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="label">Individual Fields</label>
            <div className="space-y-2 max-h-[250px] overflow-y-auto">
              {fields.map((field) => (
                <button
                  key={field.id}
                  type="button"
                  onClick={() => setMoveTarget({ type: 'field', id: field.id })}
                  className={`w-full p-3 rounded-lg border-2 text-left transition-colors ${
                    moveTarget?.type === 'field' && moveTarget.id === field.id
                      ? 'border-stone-800 bg-stone-50'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="font-medium text-stone-800">{field.name}</div>
                  <div className="text-xs text-stone-500">
                    {field.size_acres ? `${field.size_acres} acres • ` : ''}Capacity: {field.max_capacity}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Herd"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleUpdateHerd}>
              Save Changes
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="label">Herd Name *</label>
            <input
              type="text"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <input
              type="text"
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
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
        title="Delete Herd"
        message={`Are you sure you want to delete "${herd.name}"? Animals will remain but won't be grouped anymore.`}
        confirmText="Delete"
        isDestructive
        isLoading={deleting}
      />
    </div>
  );
}
