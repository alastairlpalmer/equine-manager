'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Edit, Trash2, HopOff } from 'lucide-react';
import { getStable, getLivestock, deleteStable } from '@/lib/api';
import type { Stable, LivestockDetails } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import { StableForm } from '@/components/stables/StableForm';

export default function StableDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [stable, setStable] = useState<Stable | null>(null);
  const [livestock, setLivestock] = useState<LivestockDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  async function loadData() {
    try {
      const [stableData, allLivestock] = await Promise.all([
        getStable(id),
        getLivestock(true),
      ]);
      setStable(stableData);
      setLivestock(allLivestock.filter((l) => l.current_stable_id === id));
    } catch (err) {
      showToast('Failed to load stable details', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteStable(id);
      showToast('Stable deleted', 'success');
      router.push('/stables');
    } catch (err) {
      showToast('Failed to delete stable', 'error');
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

  if (!stable) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-lg font-semibold text-stone-800">Stable not found</h2>
        <Link href="/stables" className="btn btn-primary mt-4">
          Back to Stables
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Link href="/stables" className="btn btn-ghost p-2">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="page-title">{stable.name}</h1>
            {stable.farm_name && <p className="page-description">{stable.farm_name}</p>}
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
      <div className="grid grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="stat-value">{livestock.length}</div>
          <div className="stat-label">Current Livestock</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stable.capacity}</div>
          <div className="stat-label">Capacity</div>
        </div>
        <div className="stat-card">
          <div
            className={`stat-value ${
              stable.capacity - livestock.length > 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {stable.capacity - livestock.length}
          </div>
          <div className="stat-label">Available</div>
        </div>
      </div>

      {/* Livestock in Stable */}
      <div className="card">
        <div className="card-header flex items-center gap-2">
          <HopOff className="w-4 h-4 text-stone-400" />
          <h2 className="font-semibold text-stone-800">Current Livestock</h2>
        </div>
        {livestock.length === 0 ? (
          <div className="card-body text-center text-stone-500">No livestock in this stable</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Owner</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {livestock.map((animal) => (
                  <tr key={animal.id}>
                    <td>
                      <Link
                        href={`/livestock/${animal.id}`}
                        className="font-medium text-stone-800 hover:underline"
                      >
                        {animal.name}
                      </Link>
                    </td>
                    <td className="text-stone-600">{animal.animal_type}</td>
                    <td className="text-stone-600">{animal.owner_name || 'No owner'}</td>
                    <td className="text-right">
                      <Link href={`/livestock/${animal.id}`} className="btn btn-ghost btn-sm">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Notes */}
      {stable.notes && (
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-stone-800">Notes</h2>
          </div>
          <div className="card-body">
            <p className="text-stone-600 whitespace-pre-wrap">{stable.notes}</p>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Stable"
        message={`Are you sure you want to delete ${stable.name}? Livestock currently in this stable will be marked as off-site.`}
        confirmText="Delete"
        isDestructive
        isLoading={deleting}
      />

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Stable"
        size="lg"
      >
        <StableForm stable={stable} />
      </Modal>
    </div>
  );
}
