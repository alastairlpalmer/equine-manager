'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getLivestock, createFarrierVisit } from '@/lib/api';
import type { LivestockDetails, CreateFarrierVisit, FarrierServiceType } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { toInputDate } from '@/lib/utils';

const serviceTypes: { value: FarrierServiceType; label: string }[] = [
  { value: 'trim', label: 'Trim Only' },
  { value: 'front_shoes', label: 'Front Shoes' },
  { value: 'full_set', label: 'Full Set (4 Shoes)' },
  { value: 'remedial', label: 'Remedial Work' },
  { value: 'removal', label: 'Shoe Removal' },
  { value: 'other', label: 'Other' },
];

function NewFarrierVisitContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  
  const preselectedLivestockId = searchParams.get('livestock');
  
  const [livestock, setLivestock] = useState<LivestockDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    livestock_id: preselectedLivestockId || '',
    location_id: null as string | null,
    visit_date: toInputDate(new Date().toISOString()),
    farrier_name: '',
    service_type: 'trim' as FarrierServiceType,
    cost: null as number | null,
    next_due_date: null as string | null,
    condition_notes: '',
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

  // Auto-calculate next visit date (6 weeks)
  useEffect(() => {
    if (formData.visit_date && !formData.next_due_date) {
      const nextDate = new Date(formData.visit_date);
      nextDate.setDate(nextDate.getDate() + 42); // 6 weeks
      setFormData(prev => ({ ...prev, next_due_date: toInputDate(nextDate.toISOString()) }));
    }
  }, [formData.visit_date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.livestock_id || !formData.service_type) {
      showToast('Please select an animal and service type', 'error');
      return;
    }

    setLoading(true);
    try {
      const submitData: CreateFarrierVisit = {
        livestock_id: formData.livestock_id,
        location_id: formData.location_id,
        visit_date: formData.visit_date,
        farrier_name: formData.farrier_name || null,
        service_type: formData.service_type,
        cost: formData.cost,
        next_due_date: formData.next_due_date,
        condition_notes: formData.condition_notes || null,
        notes: formData.notes || null,
      };
      
      await createFarrierVisit(submitData);
      showToast('Farrier visit recorded', 'success');
      router.push('/farrier');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/farrier" className="btn btn-secondary p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="page-title">Record Farrier Visit</h1>
          <p className="page-description">Log shoeing or trimming work</p>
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
              <label className="label">Visit Date <span className="text-red-500">*</span></label>
              <input
                type="date"
                value={formData.visit_date || ''}
                onChange={(e) => setFormData({ ...formData, visit_date: e.target.value })}
                className="input"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Service Type <span className="text-red-500">*</span></label>
              <select
                value={formData.service_type}
                onChange={(e) => setFormData({ ...formData, service_type: e.target.value as FarrierServiceType })}
                className="input"
                required
              >
                {serviceTypes.map((type) => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Farrier Name</label>
              <input
                type="text"
                value={formData.farrier_name || ''}
                onChange={(e) => setFormData({ ...formData, farrier_name: e.target.value })}
                className="input"
                placeholder="e.g., John Smith"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Cost (£)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.cost ?? ''}
                onChange={(e) => setFormData({ ...formData, cost: e.target.value ? parseFloat(e.target.value) : null })}
                className="input"
                placeholder="0.00"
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
              <p className="text-xs text-stone-500 mt-1">Auto-set to 6 weeks from visit</p>
            </div>
          </div>

          <div>
            <label className="label">Hoof Condition Notes</label>
            <textarea
              value={formData.condition_notes || ''}
              onChange={(e) => setFormData({ ...formData, condition_notes: e.target.value })}
              className="input min-h-[80px]"
              rows={3}
              placeholder="Note any issues with hoof condition, wall quality, etc."
            />
          </div>

          <div>
            <label className="label">Additional Notes</label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input min-h-[60px]"
              rows={2}
              placeholder="Any other notes about the visit"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-stone-200">
          <Link href="/farrier" className="btn btn-secondary">Cancel</Link>
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Saving...' : 'Save Visit'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewFarrierVisitPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <NewFarrierVisitContent />
    </Suspense>
  );
}
