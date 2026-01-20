'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createStable, updateStable } from '@/lib/api';
import type { Stable, CreateStable } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';

interface StableFormProps {
  stable?: Stable;
}

export function StableForm({ stable }: StableFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<Partial<CreateStable>>({
    name: stable?.name || '',
    farm_name: stable?.farm_name || '',
    capacity: stable?.capacity || 1,
    notes: stable?.notes || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      showToast('Name is required', 'error');
      return;
    }

    setLoading(true);
    try {
      if (stable) {
        await updateStable(stable.id, formData);
        showToast('Stable updated successfully', 'success');
        router.push(`/stables/${stable.id}`);
      } else {
        const created = await createStable(formData as CreateStable);
        showToast('Stable added successfully', 'success');
        router.push(`/stables/${created.id}`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Stable Details</h2>
        </div>
        <div className="card-body space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Stable Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                placeholder="e.g., Stable Block A"
                required
              />
            </div>
            <div>
              <label className="label">Farm Name</label>
              <input
                type="text"
                value={formData.farm_name || ''}
                onChange={(e) => setFormData({ ...formData, farm_name: e.target.value })}
                className="input"
                placeholder="e.g., Main Farm"
              />
            </div>
          </div>
          <div className="max-w-xs">
            <label className="label">Capacity</label>
            <input
              type="number"
              min="1"
              value={formData.capacity || 1}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  capacity: e.target.value ? parseInt(e.target.value) : 1,
                })
              }
              className="input"
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Notes</h2>
        </div>
        <div className="card-body">
          <textarea
            value={formData.notes || ''}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="input min-h-[100px]"
            placeholder="Any additional notes about this stable..."
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="btn btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Saving...' : stable ? 'Save Changes' : 'Add Stable'}
        </button>
      </div>
    </form>
  );
}
