'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getOwners, getFields, getStables, getHerds, createLivestock, updateLivestock, addToHerd, removeFromHerd } from '@/lib/api';
import type { LivestockDetails, Owner, Field, Stable, HerdDetails, CreateLivestock, Sex } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { toInputDate } from '@/lib/utils';

interface LivestockFormProps {
  livestock?: LivestockDetails;
}

const sexOptions: Sex[] = ['Mare', 'Stallion', 'Gelding', 'Colt', 'Filly', 'Unknown'];
const animalTypes = ['Horse', 'Pony', 'Donkey', 'Mule', 'Other'];

export function LivestockForm({ livestock }: LivestockFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [stables, setStables] = useState<Stable[]>([]);
  const [herds, setHerds] = useState<HerdDetails[]>([]);
  const [selectedHerdId, setSelectedHerdId] = useState<string | null>(livestock?.herd_id || null);

  const [formData, setFormData] = useState<Partial<CreateLivestock>>({
    name: livestock?.name || '',
    animal_type: livestock?.animal_type || 'Horse',
    breed: livestock?.breed || '',
    date_of_birth: livestock?.date_of_birth || '',
    sex: livestock?.sex || 'Unknown',
    color: livestock?.color || '',
    microchip_number: livestock?.microchip_number || '',
    passport_number: livestock?.passport_number || '',
    owner_id: livestock?.owner_id || null,
    current_field_id: livestock?.current_field_id || null,
    current_stable_id: livestock?.current_stable_id || null,
    field_rate_weekly: livestock?.field_rate_weekly || null,
    stable_rate_weekly: livestock?.stable_rate_weekly || null,
    field_rate_daily: livestock?.field_rate_daily || null,
    stable_rate_daily: livestock?.stable_rate_daily || null,
    feed_requirements: livestock?.feed_requirements || '',
    special_instructions: livestock?.special_instructions || '',
    notes: livestock?.notes || '',
    is_active: livestock?.is_active ?? true,
  });

  const [locationType, setLocationType] = useState<'field' | 'stable' | 'none'>(
    livestock?.current_field_id ? 'field' : livestock?.current_stable_id ? 'stable' : 'none'
  );

  useEffect(() => {
    async function loadOptions() {
      const [ownersData, fieldsData, stablesData, herdsData] = await Promise.all([
        getOwners(),
        getFields(),
        getStables(),
        getHerds(),
      ]);
      setOwners(ownersData);
      setFields(fieldsData);
      setStables(stablesData);
      setHerds(herdsData);
    }
    loadOptions();
  }, []);

  const handleLocationTypeChange = (type: 'field' | 'stable' | 'none') => {
    setLocationType(type);
    if (type === 'field') {
      setFormData((prev) => ({ ...prev, current_stable_id: null }));
    } else if (type === 'stable') {
      setFormData((prev) => ({ ...prev, current_field_id: null }));
    } else {
      setFormData((prev) => ({ ...prev, current_field_id: null, current_stable_id: null }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      showToast('Name is required', 'error');
      return;
    }

    setLoading(true);
    try {
      let animalId: string;
      
      if (livestock) {
        await updateLivestock(livestock.id, formData);
        animalId = livestock.id;
        
        // Handle herd change
        if (selectedHerdId !== livestock.herd_id) {
          if (selectedHerdId) {
            await addToHerd(selectedHerdId, animalId);
          } else if (livestock.herd_id) {
            await removeFromHerd(animalId);
          }
        }
        
        showToast('Animal updated successfully', 'success');
      } else {
        const created = await createLivestock(formData as CreateLivestock);
        animalId = created.id;
        
        // Add to herd if selected
        if (selectedHerdId) {
          await addToHerd(selectedHerdId, animalId);
        }
        
        showToast('Animal added successfully', 'success');
        router.push(`/livestock/${animalId}`);
        return;
      }
      router.push(`/livestock/${livestock.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Basic Information</h2>
        </div>
        <div className="card-body space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">Animal Type</label>
              <select
                value={formData.animal_type}
                onChange={(e) => setFormData({ ...formData, animal_type: e.target.value })}
                className="input"
              >
                {animalTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Breed</label>
              <input
                type="text"
                value={formData.breed || ''}
                onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                className="input"
                placeholder="e.g., Thoroughbred"
              />
            </div>
            <div>
              <label className="label">Sex</label>
              <select
                value={formData.sex || 'Unknown'}
                onChange={(e) => setFormData({ ...formData, sex: e.target.value as Sex })}
                className="input"
              >
                {sexOptions.map((sex) => (
                  <option key={sex} value={sex}>
                    {sex}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Date of Birth</label>
              <input
                type="date"
                value={toInputDate(formData.date_of_birth || null)}
                onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Color</label>
              <input
                type="text"
                value={formData.color || ''}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="input"
                placeholder="e.g., Bay"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Identification */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Identification</h2>
        </div>
        <div className="card-body space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Passport Number</label>
              <input
                type="text"
                value={formData.passport_number || ''}
                onChange={(e) => setFormData({ ...formData, passport_number: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Microchip Number</label>
              <input
                type="text"
                value={formData.microchip_number || ''}
                onChange={(e) => setFormData({ ...formData, microchip_number: e.target.value })}
                className="input"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Owner */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Owner</h2>
        </div>
        <div className="card-body">
          <div>
            <label className="label">Owner</label>
            <select
              value={formData.owner_id || ''}
              onChange={(e) =>
                setFormData({ ...formData, owner_id: e.target.value || null })
              }
              className="input"
            >
              <option value="">No owner assigned</option>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Herd */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Herd</h2>
          <p className="text-sm text-stone-500 mt-1">Assign to a herd for group management</p>
        </div>
        <div className="card-body">
          <div>
            <label className="label">Herd</label>
            <select
              value={selectedHerdId || ''}
              onChange={(e) => setSelectedHerdId(e.target.value || null)}
              className="input"
            >
              <option value="">No herd (individual)</option>
              {herds.map((herd) => (
                <option key={herd.id} value={herd.id}>
                  {herd.name} ({herd.member_count} animals)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Current Location</h2>
        </div>
        <div className="card-body space-y-4">
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={locationType === 'field'}
                onChange={() => handleLocationTypeChange('field')}
                className="w-4 h-4 text-stone-800"
              />
              <span>Field</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={locationType === 'stable'}
                onChange={() => handleLocationTypeChange('stable')}
                className="w-4 h-4 text-stone-800"
              />
              <span>Stable</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={locationType === 'none'}
                onChange={() => handleLocationTypeChange('none')}
                className="w-4 h-4 text-stone-800"
              />
              <span>Off-site</span>
            </label>
          </div>

          {locationType === 'field' && (
            <div>
              <label className="label">Select Field</label>
              <select
                value={formData.current_field_id || ''}
                onChange={(e) =>
                  setFormData({ ...formData, current_field_id: e.target.value || null })
                }
                className="input"
              >
                <option value="">Select a field...</option>
                {fields.map((field) => (
                  <option key={field.id} value={field.id}>
                    {field.name} {field.farm_name ? `(${field.farm_name})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {locationType === 'stable' && (
            <div>
              <label className="label">Select Stable</label>
              <select
                value={formData.current_stable_id || ''}
                onChange={(e) =>
                  setFormData({ ...formData, current_stable_id: e.target.value || null })
                }
                className="input"
              >
                <option value="">Select a stable...</option>
                {stables.map((stable) => (
                  <option key={stable.id} value={stable.id}>
                    {stable.name} {stable.farm_name ? `(${stable.farm_name})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Pricing */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Pricing</h2>
          <p className="text-sm text-stone-500">Client-specific rates for this animal</p>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="label">Field Rate (Weekly)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">£</span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.field_rate_weekly || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      field_rate_weekly: e.target.value ? parseFloat(e.target.value) : null,
                    })
                  }
                  className="input pl-7"
                  placeholder="0.00"
                />
              </div>
            </div>
            <div>
              <label className="label">Field Rate (Daily)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">£</span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.field_rate_daily || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      field_rate_daily: e.target.value ? parseFloat(e.target.value) : null,
                    })
                  }
                  className="input pl-7"
                  placeholder="0.00"
                />
              </div>
            </div>
            <div>
              <label className="label">Stable Rate (Weekly)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">£</span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.stable_rate_weekly || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      stable_rate_weekly: e.target.value ? parseFloat(e.target.value) : null,
                    })
                  }
                  className="input pl-7"
                  placeholder="0.00"
                />
              </div>
            </div>
            <div>
              <label className="label">Stable Rate (Daily)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">£</span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.stable_rate_daily || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      stable_rate_daily: e.target.value ? parseFloat(e.target.value) : null,
                    })
                  }
                  className="input pl-7"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Care Details */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Care Details</h2>
        </div>
        <div className="card-body space-y-4">
          <div>
            <label className="label">Feed Requirements</label>
            <textarea
              value={formData.feed_requirements || ''}
              onChange={(e) => setFormData({ ...formData, feed_requirements: e.target.value })}
              className="input min-h-[80px]"
              placeholder="e.g., 2kg hay twice daily, supplements..."
            />
          </div>
          <div>
            <label className="label">Special Instructions</label>
            <textarea
              value={formData.special_instructions || ''}
              onChange={(e) => setFormData({ ...formData, special_instructions: e.target.value })}
              className="input min-h-[80px]"
              placeholder="Any special care instructions..."
            />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input min-h-[80px]"
              placeholder="General notes..."
            />
          </div>
        </div>
      </div>

      {/* Status */}
      {livestock && (
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-stone-800">Status</h2>
          </div>
          <div className="card-body">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-4 h-4 rounded border-stone-300"
              />
              <span className="text-stone-700">Active (currently on premises)</span>
            </label>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="btn btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Saving...' : livestock ? 'Save Changes' : 'Add Animal'}
        </button>
      </div>
    </form>
  );
}
