'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createField, updateField } from '@/lib/api';
import type { Field, CreateField } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';

interface FieldFormProps {
  field?: Field;
}

export function FieldForm({ field }: FieldFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<Partial<CreateField>>({
    name: field?.name || '',
    farm_name: field?.farm_name || '',
    size_acres: field?.size_acres || null,
    max_capacity: field?.max_capacity || 10,
    field_score: field?.field_score || null,
    current_crop: field?.current_crop || '',
    notes: field?.notes || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      showToast('Name is required', 'error');
      return;
    }

    setLoading(true);
    try {
      if (field) {
        await updateField(field.id, formData);
        showToast('Field updated successfully', 'success');
        router.push(`/fields/${field.id}`);
      } else {
        const created = await createField(formData as CreateField);
        showToast('Field added successfully', 'success');
        router.push(`/fields/${created.id}`);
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
          <h2 className="font-semibold text-stone-800">Field Details</h2>
        </div>
        <div className="card-body space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Field Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                placeholder="e.g., North Paddock"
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Size (acres)</label>
              <input
                type="number"
                step="0.01"
                value={formData.size_acres || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    size_acres: e.target.value ? parseFloat(e.target.value) : null,
                  })
                }
                className="input"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="label">Max Capacity</label>
              <input
                type="number"
                value={formData.max_capacity || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    max_capacity: e.target.value ? parseInt(e.target.value) : 10,
                  })
                }
                className="input"
                placeholder="10"
              />
            </div>
            <div>
              <label className="label">Field Score (1-10)</label>
              <select
                value={formData.field_score || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    field_score: e.target.value ? parseInt(e.target.value) : null,
                  })
                }
                className="input"
              >
                <option value="">Not rated</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <option key={n} value={n}>
                    {n} - {n <= 3 ? 'Poor' : n <= 6 ? 'Fair' : n <= 8 ? 'Good' : 'Excellent'}
                  </option>
                ))}
              </select>
              <p className="text-xs text-stone-500 mt-1">Grass quality rating</p>
            </div>
          </div>
          <div>
            <label className="label">Current Crop / Usage</label>
            <input
              type="text"
              value={formData.current_crop || ''}
              onChange={(e) => setFormData({ ...formData, current_crop: e.target.value })}
              className="input"
              placeholder="e.g., Grazing, Hay, Silage, Resting"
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
            placeholder="Any additional notes about this field..."
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="btn btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Saving...' : field ? 'Save Changes' : 'Add Field'}
        </button>
      </div>
    </form>
  );
}
