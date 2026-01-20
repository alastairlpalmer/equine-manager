'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getLivestock, createHealthIncident } from '@/lib/api';
import type { LivestockDetails, CreateHealthIncident, IncidentType, IncidentSeverity } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { toInputDate } from '@/lib/utils';

const incidentTypes: { value: IncidentType; label: string }[] = [
  { value: 'injury', label: 'Injury' },
  { value: 'illness', label: 'Illness' },
  { value: 'lameness', label: 'Lameness' },
  { value: 'colic', label: 'Colic' },
  { value: 'respiratory', label: 'Respiratory' },
  { value: 'skin_condition', label: 'Skin Condition' },
  { value: 'eye_issue', label: 'Eye Issue' },
  { value: 'dental', label: 'Dental' },
  { value: 'behavioral', label: 'Behavioral' },
  { value: 'other', label: 'Other' },
];

const severityOptions: { value: IncidentSeverity; label: string; color: string }[] = [
  { value: 'minor', label: 'Minor', color: 'bg-green-100 text-green-700' },
  { value: 'moderate', label: 'Moderate', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'severe', label: 'Severe', color: 'bg-orange-100 text-orange-700' },
  { value: 'emergency', label: 'Emergency', color: 'bg-red-100 text-red-700' },
];

function NewHealthIncidentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  
  const preselectedLivestockId = searchParams.get('livestock');
  
  const [livestock, setLivestock] = useState<LivestockDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<CreateHealthIncident>>({
    livestock_id: preselectedLivestockId || '',
    incident_date: toInputDate(new Date().toISOString()),
    incident_type: 'injury',
    title: '',
    description: '',
    severity: null,
    body_location: '',
    treatment: '',
    vet_called: false,
    notes: '',
    location_id: null,
    resolved_date: null,
    outcome: null,
    vet_visit_id: null,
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
    
    if (!formData.livestock_id || !formData.title) {
      showToast('Please fill in all required fields', 'error');
      return;
    }
    
    setLoading(true);
    try {
      await createHealthIncident(formData as CreateHealthIncident);
      showToast('Health incident logged', 'success');
      router.push('/health');
    } catch (err) {
      showToast('Failed to log incident', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/health" className="btn btn-secondary p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="page-title">Log Health Incident</h1>
          <p className="page-description">Record an injury, illness, or health issue</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="card p-6 max-w-2xl">
        <div className="space-y-6">
          {/* Horse Selection */}
          <div>
            <label className="label">
              Horse <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.livestock_id}
              onChange={(e) => setFormData({ ...formData, livestock_id: e.target.value })}
              className="input"
              required
            >
              <option value="">Select a horse</option>
              {livestock.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {/* Date */}
            <div>
              <label className="label">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.incident_date}
                onChange={(e) => setFormData({ ...formData, incident_date: e.target.value })}
                className="input"
                required
              />
            </div>

            {/* Type */}
            <div>
              <label className="label">
                Type <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.incident_type}
                onChange={(e) => setFormData({ ...formData, incident_type: e.target.value as IncidentType })}
                className="input"
                required
              >
                {incidentTypes.map((type) => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="label">
              Title/Summary <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="input"
              placeholder="e.g., Cut on left foreleg, Mild colic episode"
              required
            />
          </div>

          {/* Severity */}
          <div>
            <label className="label">Severity</label>
            <div className="flex flex-wrap gap-2">
              {severityOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFormData({ 
                    ...formData, 
                    severity: formData.severity === option.value ? null : option.value 
                  })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    formData.severity === option.value
                      ? option.color + ' ring-2 ring-offset-1 ring-stone-400'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Body Location */}
          <div>
            <label className="label">Body Location</label>
            <input
              type="text"
              value={formData.body_location || ''}
              onChange={(e) => setFormData({ ...formData, body_location: e.target.value || null })}
              className="input"
              placeholder="e.g., Left front leg, Right eye, Abdomen"
            />
          </div>

          {/* Description */}
          <div>
            <label className="label">Description</label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value || null })}
              className="input min-h-[100px]"
              placeholder="Describe what happened and how you found it"
              rows={4}
            />
          </div>

          {/* Treatment */}
          <div>
            <label className="label">Treatment Applied</label>
            <textarea
              value={formData.treatment || ''}
              onChange={(e) => setFormData({ ...formData, treatment: e.target.value || null })}
              className="input min-h-[80px]"
              placeholder="What treatment was given?"
              rows={3}
            />
          </div>

          {/* Vet Called */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="vet_called"
              checked={formData.vet_called}
              onChange={(e) => setFormData({ ...formData, vet_called: e.target.checked })}
              className="w-4 h-4 text-stone-600 rounded border-stone-300 focus:ring-stone-500"
            />
            <label htmlFor="vet_called" className="text-sm text-stone-700">
              Vet was called / will be called
            </label>
          </div>

          {/* Notes */}
          <div>
            <label className="label">Additional Notes</label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value || null })}
              className="input min-h-[80px]"
              placeholder="Any other relevant information"
              rows={3}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-8 pt-6 border-t border-stone-200">
          <Link href="/health" className="btn btn-secondary flex-1">
            Cancel
          </Link>
          <button type="submit" disabled={loading} className="btn btn-primary flex-1">
            {loading ? 'Saving...' : 'Log Incident'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewHealthIncidentPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <NewHealthIncidentContent />
    </Suspense>
  );
}
