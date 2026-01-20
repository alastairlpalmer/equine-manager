'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, X } from 'lucide-react';
import { createHerd, getLivestock, addMultipleToHerd } from '@/lib/api';
import type { LivestockDetails } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';

export default function NewHerdPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [livestock, setLivestock] = useState<LivestockDetails[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    notes: '',
  });

  useEffect(() => {
    async function loadLivestock() {
      try {
        const data = await getLivestock(true);
        // Filter to only show animals not already in a herd
        setLivestock(data.filter(l => !l.herd_id));
      } catch (err) {
        console.error('Failed to load livestock:', err);
      }
    }
    loadLivestock();
  }, []);

  const toggleSelection = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('Herd name is required', 'error');
      return;
    }

    setLoading(true);
    try {
      const herd = await createHerd({
        name: formData.name,
        description: formData.description || null,
        notes: formData.notes || null,
        is_active: true,
      });

      // Add selected animals to herd
      if (selectedIds.length > 0) {
        await addMultipleToHerd(herd.id, selectedIds);
      }

      showToast('Herd created successfully', 'success');
      router.push(`/herds/${herd.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create herd', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/herds" className="btn btn-ghost p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="page-header mb-0">
          <h1 className="page-title">Create New Herd</h1>
          <p className="page-description">Group animals that graze together</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-stone-800">Herd Details</h2>
          </div>
          <div className="card-body space-y-4">
            <div>
              <label className="label">Herd Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                placeholder="e.g., Main Herd, Mares & Foals"
                required
              />
            </div>
            <div>
              <label className="label">Description</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input"
                placeholder="Brief description of this herd"
              />
            </div>
            <div>
              <label className="label">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="input min-h-[80px]"
                placeholder="Any additional notes..."
              />
            </div>
          </div>
        </div>

        {/* Select Animals */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-stone-800">Add Animals to Herd</h2>
              <p className="text-sm text-stone-500 mt-1">
                Select animals to include in this herd (you can add more later)
              </p>
            </div>
            {selectedIds.length > 0 && (
              <span className="badge bg-stone-800 text-white">
                {selectedIds.length} selected
              </span>
            )}
          </div>
          <div className="card-body">
            {livestock.length === 0 ? (
              <p className="text-stone-500 text-center py-4">
                All animals are already in herds, or no active animals found.
              </p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {livestock.map((animal) => {
                  const isSelected = selectedIds.includes(animal.id);
                  return (
                    <button
                      key={animal.id}
                      type="button"
                      onClick={() => toggleSelection(animal.id)}
                      className={`p-3 rounded-lg border-2 text-left transition-colors ${
                        isSelected
                          ? 'border-stone-800 bg-stone-50'
                          : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <div className="font-medium text-stone-800">{animal.name}</div>
                      <div className="text-xs text-stone-500">{animal.breed || animal.animal_type}</div>
                      <div className="text-xs text-stone-400 mt-1">{animal.owner_name || 'No owner'}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <Link href="/herds" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Creating...' : 'Create Herd'}
          </button>
        </div>
      </form>
    </div>
  );
}
