'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getLivestock, createWormingRecord } from '@/lib/api';
import type { LivestockDetails, CreateWormingRecord, WormingIngredient } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { toInputDate } from '@/lib/utils';

const activeIngredients: { value: WormingIngredient; label: string }[] = [
  { value: 'ivermectin', label: 'Ivermectin' },
  { value: 'moxidectin', label: 'Moxidectin' },
  { value: 'fenbendazole', label: 'Fenbendazole' },
  { value: 'pyrantel', label: 'Pyrantel' },
  { value: 'praziquantel', label: 'Praziquantel' },
  { value: 'ivermectin_praziquantel', label: 'Ivermectin + Praziquantel' },
  { value: 'moxidectin_praziquantel', label: 'Moxidectin + Praziquantel' },
  { value: 'other', label: 'Other' },
];

const commonProducts = [
  'Equest', 'Equest Pramox', 'Eqvalan', 'Eqvalan Duo', 'Strongid P', 'Panacur',
  'Panacur Guard', 'Telmin', 'Pyratape P', 'Furexel'
];

function NewWormingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  
  const preselectedLivestockId = searchParams.get('livestock');
  
  const [livestock, setLivestock] = useState<LivestockDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    livestock_id: preselectedLivestockId || '',
    location_id: null as string | null,
    date_given: toInputDate(new Date().toISOString()),
    product_name: '',
    active_ingredient: null as WormingIngredient | null,
    dose: '',
    weight_at_dosing: '',
    batch_number: '',
    next_due_date: null as string | null,
    fec_before: null as number | null,
    fec_after: null as number | null,
    notes: '',
  });

  useEffect(() => {
    async function loadLivestock() {
      try {
        const data = await getLivestock();
        setLivestock(data.filter(l => l.is_active));
      } catch (err) {
        showToast('Failed to load livestock', 'error');
      }
    }
    loadLivestock();
  }, []);

  // Auto-calculate next due date (8-13 weeks depending on product)
  useEffect(() => {
    if (formData.date_given && formData.active_ingredient && !formData.next_due_date) {
      const nextDate = new Date(formData.date_given);
      // Moxidectin lasts longer (13 weeks), others 8-10 weeks
      const weeks = formData.active_ingredient === 'moxidectin' || formData.active_ingredient === 'moxidectin_praziquantel' ? 13 : 10;
      nextDate.setDate(nextDate.getDate() + (weeks * 7));
      setFormData(prev => ({ ...prev, next_due_date: toInputDate(nextDate.toISOString()) }));
    }
  }, [formData.date_given, formData.active_ingredient]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.livestock_id || !formData.product_name) {
      showToast('Please select an animal and enter a product', 'error');
      return;
    }

    setLoading(true);
    try {
      const submitData: CreateWormingRecord = {
        livestock_id: formData.livestock_id,
        location_id: formData.location_id,
        date_given: formData.date_given,
        product_name: formData.product_name,
        active_ingredient: formData.active_ingredient,
        dose: formData.dose || null,
        weight_at_dosing: formData.weight_at_dosing || null,
        batch_number: formData.batch_number || null,
        next_due_date: formData.next_due_date,
        fec_before: formData.fec_before,
        fec_after: formData.fec_after,
        notes: formData.notes || null,
      };
      
      await createWormingRecord(submitData);
      showToast('Worming recorded', 'success');
      router.push('/worming');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/worming" className="btn btn-secondary p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="page-title">Record Worming</h1>
          <p className="page-description">Log wormer administration</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 max-w-2xl">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Animal <span className="text-red-500">*</span></label>
              <select
                value={formData.livestock_id}
                onChange={(e) => setFormData({ ...formData, livestock_id: e.target.value })}
                className="input"
                required
              >
                <option value="">Select animal...</option>
                {livestock.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.animal_type})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Date Given <span className="text-red-500">*</span></label>
              <input
                type="date"
                value={formData.date_given || ''}
                onChange={(e) => setFormData({ ...formData, date_given: e.target.value })}
                className="input"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Product Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={formData.product_name}
                onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                className="input"
                placeholder="e.g., Equest Pramox"
                list="product-suggestions"
                required
              />
              <datalist id="product-suggestions">
                {commonProducts.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="label">Active Ingredient</label>
              <select
                value={formData.active_ingredient || ''}
                onChange={(e) => setFormData({ ...formData, active_ingredient: (e.target.value || null) as WormingIngredient | null })}
                className="input"
              >
                <option value="">Select...</option>
                {activeIngredients.map((ing) => (
                  <option key={ing.value} value={ing.value}>{ing.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Dose Given</label>
              <input
                type="text"
                value={formData.dose}
                onChange={(e) => setFormData({ ...formData, dose: e.target.value })}
                className="input"
                placeholder="e.g., 1 syringe, 500ml"
              />
            </div>
            <div>
              <label className="label">Weight at Dosing</label>
              <input
                type="text"
                value={formData.weight_at_dosing}
                onChange={(e) => setFormData({ ...formData, weight_at_dosing: e.target.value })}
                className="input"
                placeholder="e.g., 550kg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Batch Number</label>
              <input
                type="text"
                value={formData.batch_number}
                onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                className="input"
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="label">Next Due Date</label>
              <input
                type="date"
                value={formData.next_due_date || ''}
                onChange={(e) => setFormData({ ...formData, next_due_date: e.target.value || null })}
                className="input"
              />
              <p className="text-xs text-stone-500 mt-1">Auto-calculated based on wormer type</p>
            </div>
          </div>

          <div className="border-t border-stone-200 pt-4">
            <h3 className="text-sm font-medium text-stone-700 mb-3">Faecal Egg Count (FEC)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">FEC Before (epg)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.fec_before ?? ''}
                  onChange={(e) => setFormData({ ...formData, fec_before: e.target.value ? parseInt(e.target.value) : null })}
                  className="input"
                  placeholder="Eggs per gram"
                />
              </div>
              <div>
                <label className="label">FEC After (epg)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.fec_after ?? ''}
                  onChange={(e) => setFormData({ ...formData, fec_after: e.target.value ? parseInt(e.target.value) : null })}
                  className="input"
                  placeholder="Post-treatment count"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input min-h-[80px]"
              rows={3}
              placeholder="Any additional notes"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-stone-200">
          <Link href="/worming" className="btn btn-secondary">Cancel</Link>
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Saving...' : 'Save Record'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewWormingPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <NewWormingContent />
    </Suspense>
  );
}
