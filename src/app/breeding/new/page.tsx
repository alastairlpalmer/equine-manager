'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getMares, getStallions, createBreedingRecord } from '@/lib/api';
import type { LivestockDetails, CreateBreedingRecord, CoveringType } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { toInputDate } from '@/lib/utils';

const coveringTypes: { value: CoveringType; label: string }[] = [
  { value: 'natural', label: 'Natural Cover' },
  { value: 'ai_fresh', label: 'AI - Fresh Semen' },
  { value: 'ai_chilled', label: 'AI - Chilled Semen' },
  { value: 'ai_frozen', label: 'AI - Frozen Semen' },
  { value: 'embryo_transfer', label: 'Embryo Transfer' },
];

function NewBreedingRecordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  
  const preselectedMareId = searchParams.get('mare');
  
  const [mares, setMares] = useState<LivestockDetails[]>([]);
  const [stallions, setStallions] = useState<LivestockDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [useExternalStallion, setUseExternalStallion] = useState(false);
  const [formData, setFormData] = useState<Partial<CreateBreedingRecord>>({
    mare_id: preselectedMareId || '',
    stallion_id: null,
    stallion_name: '',
    stallion_breed: '',
    stallion_reg_number: '',
    covering_date: toInputDate(new Date().toISOString()),
    covering_type: 'natural',
    stud_farm: '',
    stud_fee: null,
    vet_checked: false,
    first_scan_date: null,
    first_scan_result: null,
    second_scan_date: null,
    second_scan_result: null,
    pregnancy_confirmed: null,
    expected_foaling_date: null,
    outcome: null,
    notes: '',
    location_id: null,
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [maresData, stallionsData] = await Promise.all([
          getMares(),
          getStallions()
        ]);
        setMares(maresData);
        setStallions(stallionsData);
      } catch (err) {
        showToast('Failed to load data', 'error');
      }
    }
    loadData();
  }, []);

  // Auto-calculate expected foaling date (340 days gestation)
  useEffect(() => {
    if (formData.covering_date && !formData.expected_foaling_date) {
      const coverDate = new Date(formData.covering_date);
      coverDate.setDate(coverDate.getDate() + 340);
      setFormData(prev => ({
        ...prev,
        expected_foaling_date: toInputDate(coverDate.toISOString())
      }));
    }
  }, [formData.covering_date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.mare_id || !formData.covering_date) {
      showToast('Please fill in all required fields', 'error');
      return;
    }
    
    if (!useExternalStallion && !formData.stallion_id) {
      showToast('Please select a stallion or use external stallion', 'error');
      return;
    }
    
    if (useExternalStallion && !formData.stallion_name) {
      showToast('Please enter the stallion name', 'error');
      return;
    }
    
    setLoading(true);
    try {
      const recordData = {
        ...formData,
        stallion_id: useExternalStallion ? null : formData.stallion_id,
        stallion_name: useExternalStallion ? formData.stallion_name : null,
        stallion_breed: useExternalStallion ? formData.stallion_breed : null,
        stallion_reg_number: useExternalStallion ? formData.stallion_reg_number : null,
      } as CreateBreedingRecord;
      
      await createBreedingRecord(recordData);
      showToast('Breeding record created', 'success');
      router.push('/breeding');
    } catch (err) {
      showToast('Failed to create record', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/breeding" className="btn btn-secondary p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="page-title">Add Breeding Record</h1>
          <p className="page-description">Record a covering/service</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="card p-6 max-w-2xl">
        <div className="space-y-6">
          {/* Mare Selection */}
          <div>
            <label className="label">
              Mare <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.mare_id}
              onChange={(e) => setFormData({ ...formData, mare_id: e.target.value })}
              className="input"
              required
            >
              <option value="">Select a mare</option>
              {mares.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          {/* Stallion - Internal or External */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="external_stallion"
                checked={useExternalStallion}
                onChange={(e) => setUseExternalStallion(e.target.checked)}
                className="w-4 h-4 text-stone-600 rounded border-stone-300 focus:ring-stone-500"
              />
              <label htmlFor="external_stallion" className="text-sm text-stone-700">
                External stallion (not in system)
              </label>
            </div>

            {!useExternalStallion ? (
              <div>
                <label className="label">
                  Stallion <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.stallion_id || ''}
                  onChange={(e) => setFormData({ ...formData, stallion_id: e.target.value || null })}
                  className="input"
                  required={!useExternalStallion}
                >
                  <option value="">Select a stallion</option>
                  {stallions.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="space-y-4 pl-6 border-l-2 border-stone-200">
                <div>
                  <label className="label">
                    Stallion Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.stallion_name || ''}
                    onChange={(e) => setFormData({ ...formData, stallion_name: e.target.value })}
                    className="input"
                    placeholder="Stallion's name"
                    required={useExternalStallion}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Breed</label>
                    <input
                      type="text"
                      value={formData.stallion_breed || ''}
                      onChange={(e) => setFormData({ ...formData, stallion_breed: e.target.value || null })}
                      className="input"
                      placeholder="e.g., Thoroughbred"
                    />
                  </div>
                  <div>
                    <label className="label">Registration Number</label>
                    <input
                      type="text"
                      value={formData.stallion_reg_number || ''}
                      onChange={(e) => setFormData({ ...formData, stallion_reg_number: e.target.value || null })}
                      className="input"
                      placeholder="Registration #"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {/* Covering Date */}
            <div>
              <label className="label">
                Covering Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.covering_date}
                onChange={(e) => setFormData({ ...formData, covering_date: e.target.value })}
                className="input"
                required
              />
            </div>

            {/* Covering Type */}
            <div>
              <label className="label">Covering Type</label>
              <select
                value={formData.covering_type || 'natural'}
                onChange={(e) => setFormData({ ...formData, covering_type: e.target.value as CoveringType })}
                className="input"
              >
                {coveringTypes.map((type) => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Stud Details */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="label">Stud Farm</label>
              <input
                type="text"
                value={formData.stud_farm || ''}
                onChange={(e) => setFormData({ ...formData, stud_farm: e.target.value || null })}
                className="input"
                placeholder="Where the covering took place"
              />
            </div>
            <div>
              <label className="label">Stud Fee (£)</label>
              <input
                type="number"
                value={formData.stud_fee || ''}
                onChange={(e) => setFormData({ ...formData, stud_fee: e.target.value ? parseFloat(e.target.value) : null })}
                className="input"
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </div>
          </div>

          {/* Expected Foaling */}
          <div>
            <label className="label">Expected Foaling Date</label>
            <input
              type="date"
              value={formData.expected_foaling_date || ''}
              onChange={(e) => setFormData({ ...formData, expected_foaling_date: e.target.value || null })}
              className="input"
            />
            <p className="text-xs text-stone-500 mt-1">
              Auto-calculated as 340 days from covering date
            </p>
          </div>

          {/* Notes */}
          <div>
            <label className="label">Notes</label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value || null })}
              className="input min-h-[100px]"
              placeholder="Any additional notes about this covering"
              rows={4}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-8 pt-6 border-t border-stone-200">
          <Link href="/breeding" className="btn btn-secondary flex-1">
            Cancel
          </Link>
          <button type="submit" disabled={loading} className="btn btn-primary flex-1">
            {loading ? 'Saving...' : 'Create Record'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewBreedingRecordPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <NewBreedingRecordContent />
    </Suspense>
  );
}
