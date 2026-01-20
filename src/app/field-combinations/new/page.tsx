'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Link2 } from 'lucide-react';
import { getFields, createFieldCombination } from '@/lib/api';
import type { Field } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';

export default function NewFieldCombinationPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fields, setFields] = useState<Field[]>([]);
  const [selectedFieldIds, setSelectedFieldIds] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  useEffect(() => {
    async function loadFields() {
      try {
        const data = await getFields();
        setFields(data);
      } catch (err) {
        console.error('Failed to load fields:', err);
      }
    }
    loadFields();
  }, []);

  const toggleField = (id: string) => {
    setSelectedFieldIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // Auto-generate name from selected fields
  useEffect(() => {
    if (selectedFieldIds.length >= 2 && !formData.name) {
      const selectedNames = fields
        .filter(f => selectedFieldIds.includes(f.id))
        .map(f => f.name);
      setFormData(prev => ({
        ...prev,
        name: selectedNames.join(' + '),
      }));
    }
  }, [selectedFieldIds, fields]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedFieldIds.length < 2) {
      showToast('Select at least 2 fields to combine', 'error');
      return;
    }

    if (!formData.name.trim()) {
      showToast('Name is required', 'error');
      return;
    }

    setLoading(true);
    try {
      // Create the combination with fields in one call
      const combo = await createFieldCombination(
        {
          name: formData.name,
          description: formData.description || null,
          is_active: true,
        },
        selectedFieldIds
      );

      showToast('Fields linked successfully', 'success');
      router.push(`/field-combinations/${combo.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create combination', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals for selected fields
  const selectedFields = fields.filter(f => selectedFieldIds.includes(f.id));
  const totalAcres = selectedFields.reduce((sum, f) => sum + (f.size_acres || 0), 0);
  const totalCapacity = selectedFields.reduce((sum, f) => sum + f.max_capacity, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/field-combinations" className="btn btn-ghost p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="page-header mb-0">
          <h1 className="page-title">Link Fields Together</h1>
          <p className="page-description">Combine fields when gates are open between them</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Select Fields */}
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-stone-800">Select Fields to Link</h2>
            <p className="text-sm text-stone-500 mt-1">Choose at least 2 fields that share open gates</p>
          </div>
          <div className="card-body">
            {fields.length === 0 ? (
              <p className="text-stone-500 text-center py-4">
                No fields available. <Link href="/fields/new" className="text-stone-800 underline">Create fields first</Link>.
              </p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {fields.map((field) => {
                  const isSelected = selectedFieldIds.includes(field.id);
                  return (
                    <button
                      key={field.id}
                      type="button"
                      onClick={() => toggleField(field.id)}
                      className={`p-4 rounded-lg border-2 text-left transition-colors ${
                        isSelected
                          ? 'border-stone-800 bg-stone-50'
                          : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <div className="font-medium text-stone-800">{field.name}</div>
                      <div className="text-xs text-stone-500 mt-1">
                        {field.size_acres ? `${field.size_acres} acres • ` : ''}
                        Capacity: {field.max_capacity}
                      </div>
                      {field.field_score && (
                        <div className="text-xs text-stone-400 mt-1">
                          Score: {field.field_score}/10
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {selectedFieldIds.length >= 2 && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 text-green-800 font-medium">
                  <Link2 className="w-4 h-4" />
                  {selectedFieldIds.length} fields selected
                </div>
                <div className="text-sm text-green-700 mt-1">
                  Combined: {totalAcres} acres, capacity for {totalCapacity} animals
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Combination Details */}
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-stone-800">Combination Details</h2>
          </div>
          <div className="card-body space-y-4">
            <div>
              <label className="label">Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                placeholder="e.g., North Grazing Area"
                required
              />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input min-h-[80px]"
                placeholder="Notes about this combination..."
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <Link href="/field-combinations" className="btn btn-secondary">
            Cancel
          </Link>
          <button 
            type="submit" 
            disabled={loading || selectedFieldIds.length < 2} 
            className="btn btn-primary"
          >
            {loading ? 'Linking...' : 'Link Fields'}
          </button>
        </div>
      </form>
    </div>
  );
}
