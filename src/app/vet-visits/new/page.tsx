'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getLivestock, createVetVisit } from '@/lib/api';
import type { LivestockDetails, CreateVetVisit } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { toInputDate } from '@/lib/utils';

function NewVetVisitContent() {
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
    vet_name: '',
    vet_practice: '',
    reason: '',
    diagnosis: '',
    treatment: '',
    medications: '',
    cost: null as number | null,
    follow_up_date: null as string | null,
    follow_up_completed: false,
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.livestock_id || !formData.reason) {
      showToast('Please select an animal and enter a reason', 'error');
      return;
    }

    setLoading(true);
    try {
      const submitData: CreateVetVisit = {
        livestock_id: formData.livestock_id,
        location_id: formData.location_id,
        visit_date: formData.visit_date,
        vet_name: formData.vet_name || null,
        vet_practice: formData.vet_practice || null,
        reason: formData.reason,
        diagnosis: formData.diagnosis || null,
        treatment: formData.treatment || null,
        medications: formData.medications || null,
        cost: formData.cost,
        follow_up_date: formData.follow_up_date,
        follow_up_completed: formData.follow_up_completed,
        notes: formData.notes || null,
      };
      
      await createVetVisit(submitData);
      showToast('Vet visit recorded', 'success');
      router.push('/vet-visits');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/vet-visits" className="btn btn-secondary p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="page-title">Record Vet Visit</h1>
          <p className="page-description">Log a veterinary examination or treatment</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 max-w-2xl">
        <div className="space-y-6">
          {/* Basic Info */}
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

          {/* Vet Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Veterinarian</label>
              <input
                type="text"
                value={formData.vet_name}
                onChange={(e) => setFormData({ ...formData, vet_name: e.target.value })}
                className="input"
                placeholder="e.g., Dr. Smith"
              />
            </div>
            <div>
              <label className="label">Practice</label>
              <input
                type="text"
                value={formData.vet_practice}
                onChange={(e) => setFormData({ ...formData, vet_practice: e.target.value })}
                className="input"
                placeholder="e.g., County Equine Vets"
              />
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="label">Reason for Visit <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="input"
              placeholder="e.g., Lameness examination, Vaccination, Annual check-up"
              required
            />
          </div>

          {/* Diagnosis & Treatment */}
          <div>
            <label className="label">Diagnosis</label>
            <textarea
              value={formData.diagnosis}
              onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              className="input min-h-[80px]"
              rows={3}
              placeholder="Vet's findings and diagnosis"
            />
          </div>

          <div>
            <label className="label">Treatment Given</label>
            <textarea
              value={formData.treatment}
              onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
              className="input min-h-[80px]"
              rows={3}
              placeholder="Treatment administered or recommended"
            />
          </div>

          <div>
            <label className="label">Medications</label>
            <textarea
              value={formData.medications}
              onChange={(e) => setFormData({ ...formData, medications: e.target.value })}
              className="input min-h-[60px]"
              rows={2}
              placeholder="Any medications prescribed or administered"
            />
          </div>

          {/* Cost & Follow-up */}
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
              <label className="label">Follow-up Date</label>
              <input
                type="date"
                value={formData.follow_up_date || ''}
                onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value || null })}
                className="input"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="label">Additional Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input min-h-[80px]"
              rows={3}
              placeholder="Any other notes about the visit"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-stone-200">
          <Link href="/vet-visits" className="btn btn-secondary">Cancel</Link>
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Saving...' : 'Save Visit'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewVetVisitPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <NewVetVisitContent />
    </Suspense>
  );
}
