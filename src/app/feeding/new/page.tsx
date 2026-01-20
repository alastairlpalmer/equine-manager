'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Sun, Coffee, Moon } from 'lucide-react';
import { getLivestock, createFeedingPlan, getFeedingPlanByLivestock } from '@/lib/api';
import type { LivestockDetails, CreateFeedingPlan } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { toInputDate } from '@/lib/utils';

function NewFeedingPlanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  
  const preselectedLivestockId = searchParams.get('livestock');
  
  const [livestock, setLivestock] = useState<LivestockDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [existingPlan, setExistingPlan] = useState(false);
  const [formData, setFormData] = useState<Partial<CreateFeedingPlan>>({
    livestock_id: preselectedLivestockId || '',
    // Morning
    morning_hay: '',
    morning_hay_amount: '',
    morning_hard_feed: '',
    morning_hard_feed_amount: '',
    morning_supplements: '',
    // Lunch
    lunch_hay: '',
    lunch_hay_amount: '',
    lunch_hard_feed: '',
    lunch_hard_feed_amount: '',
    lunch_supplements: '',
    // Evening
    evening_hay: '',
    evening_hay_amount: '',
    evening_hard_feed: '',
    evening_hard_feed_amount: '',
    evening_supplements: '',
    // Additional
    water_notes: '',
    special_instructions: '',
    dietary_restrictions: '',
    feeding_notes: '',
    is_current: true,
    effective_from: toInputDate(new Date().toISOString()),
    effective_until: null,
    location_id: null,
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

  // Check if selected horse already has a plan
  useEffect(() => {
    async function checkExistingPlan() {
      if (!formData.livestock_id) {
        setExistingPlan(false);
        return;
      }
      try {
        const plan = await getFeedingPlanByLivestock(formData.livestock_id);
        setExistingPlan(!!plan);
      } catch {
        setExistingPlan(false);
      }
    }
    checkExistingPlan();
  }, [formData.livestock_id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.livestock_id) {
      showToast('Please select a horse', 'error');
      return;
    }
    
    setLoading(true);
    try {
      // Clean up empty strings to nulls
      const cleanedData = Object.fromEntries(
        Object.entries(formData).map(([key, value]) => [
          key,
          value === '' ? null : value
        ])
      ) as CreateFeedingPlan;
      
      await createFeedingPlan(cleanedData);
      showToast('Feeding plan created', 'success');
      router.push('/feeding');
    } catch (err) {
      showToast('Failed to create feeding plan', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/feeding" className="btn btn-secondary p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="page-title">Create Feeding Plan</h1>
          <p className="page-description">Set up daily feed requirements for a horse</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
        {/* Horse Selection */}
        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Select Horse</h2>
          <div>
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
            {existingPlan && (
              <p className="text-sm text-orange-600 mt-2">
                This horse already has a feeding plan. Creating a new one will replace it.
              </p>
            )}
          </div>
        </div>

        {/* Morning Feed */}
        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4 flex items-center gap-2">
            <Sun className="w-5 h-5 text-yellow-500" />
            Morning Feed
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Hay Type</label>
              <input
                type="text"
                value={formData.morning_hay || ''}
                onChange={(e) => setFormData({ ...formData, morning_hay: e.target.value })}
                className="input"
                placeholder="e.g., Meadow hay, Haylage"
              />
            </div>
            <div>
              <label className="label">Hay Amount</label>
              <input
                type="text"
                value={formData.morning_hay_amount || ''}
                onChange={(e) => setFormData({ ...formData, morning_hay_amount: e.target.value })}
                className="input"
                placeholder="e.g., 1 section, 2kg"
              />
            </div>
            <div>
              <label className="label">Hard Feed</label>
              <input
                type="text"
                value={formData.morning_hard_feed || ''}
                onChange={(e) => setFormData({ ...formData, morning_hard_feed: e.target.value })}
                className="input"
                placeholder="e.g., Mix A, Conditioning Cubes"
              />
            </div>
            <div>
              <label className="label">Feed Amount</label>
              <input
                type="text"
                value={formData.morning_hard_feed_amount || ''}
                onChange={(e) => setFormData({ ...formData, morning_hard_feed_amount: e.target.value })}
                className="input"
                placeholder="e.g., 2 scoops, 1.5kg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Morning Supplements</label>
              <input
                type="text"
                value={formData.morning_supplements || ''}
                onChange={(e) => setFormData({ ...formData, morning_supplements: e.target.value })}
                className="input"
                placeholder="e.g., Joint supplement, Salt"
              />
            </div>
          </div>
        </div>

        {/* Lunch Feed (Optional) */}
        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4 flex items-center gap-2">
            <Coffee className="w-5 h-5 text-orange-500" />
            Lunch Feed (Optional)
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Hay Type</label>
              <input
                type="text"
                value={formData.lunch_hay || ''}
                onChange={(e) => setFormData({ ...formData, lunch_hay: e.target.value })}
                className="input"
                placeholder="Leave blank if no lunch hay"
              />
            </div>
            <div>
              <label className="label">Hay Amount</label>
              <input
                type="text"
                value={formData.lunch_hay_amount || ''}
                onChange={(e) => setFormData({ ...formData, lunch_hay_amount: e.target.value })}
                className="input"
                placeholder="Amount"
              />
            </div>
            <div>
              <label className="label">Hard Feed</label>
              <input
                type="text"
                value={formData.lunch_hard_feed || ''}
                onChange={(e) => setFormData({ ...formData, lunch_hard_feed: e.target.value })}
                className="input"
                placeholder="Leave blank if no lunch feed"
              />
            </div>
            <div>
              <label className="label">Feed Amount</label>
              <input
                type="text"
                value={formData.lunch_hard_feed_amount || ''}
                onChange={(e) => setFormData({ ...formData, lunch_hard_feed_amount: e.target.value })}
                className="input"
                placeholder="Amount"
              />
            </div>
          </div>
        </div>

        {/* Evening Feed */}
        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4 flex items-center gap-2">
            <Moon className="w-5 h-5 text-indigo-500" />
            Evening Feed
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Hay Type</label>
              <input
                type="text"
                value={formData.evening_hay || ''}
                onChange={(e) => setFormData({ ...formData, evening_hay: e.target.value })}
                className="input"
                placeholder="e.g., Meadow hay, Haylage"
              />
            </div>
            <div>
              <label className="label">Hay Amount</label>
              <input
                type="text"
                value={formData.evening_hay_amount || ''}
                onChange={(e) => setFormData({ ...formData, evening_hay_amount: e.target.value })}
                className="input"
                placeholder="e.g., 2 sections, 3kg"
              />
            </div>
            <div>
              <label className="label">Hard Feed</label>
              <input
                type="text"
                value={formData.evening_hard_feed || ''}
                onChange={(e) => setFormData({ ...formData, evening_hard_feed: e.target.value })}
                className="input"
                placeholder="e.g., Mix A, Conditioning Cubes"
              />
            </div>
            <div>
              <label className="label">Feed Amount</label>
              <input
                type="text"
                value={formData.evening_hard_feed_amount || ''}
                onChange={(e) => setFormData({ ...formData, evening_hard_feed_amount: e.target.value })}
                className="input"
                placeholder="e.g., 2 scoops, 1.5kg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Evening Supplements</label>
              <input
                type="text"
                value={formData.evening_supplements || ''}
                onChange={(e) => setFormData({ ...formData, evening_supplements: e.target.value })}
                className="input"
                placeholder="e.g., Calmer, Biotin"
              />
            </div>
          </div>
        </div>

        {/* Special Instructions */}
        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Special Instructions</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Dietary Restrictions</label>
              <input
                type="text"
                value={formData.dietary_restrictions || ''}
                onChange={(e) => setFormData({ ...formData, dietary_restrictions: e.target.value })}
                className="input"
                placeholder="e.g., No sugar, Low starch"
              />
            </div>
            <div>
              <label className="label">Water Notes</label>
              <input
                type="text"
                value={formData.water_notes || ''}
                onChange={(e) => setFormData({ ...formData, water_notes: e.target.value })}
                className="input"
                placeholder="e.g., Add electrolytes in summer"
              />
            </div>
            <div>
              <label className="label">Special Instructions</label>
              <textarea
                value={formData.special_instructions || ''}
                onChange={(e) => setFormData({ ...formData, special_instructions: e.target.value })}
                className="input min-h-[80px]"
                placeholder="Any special feeding instructions"
                rows={3}
              />
            </div>
            <div>
              <label className="label">Additional Notes</label>
              <textarea
                value={formData.feeding_notes || ''}
                onChange={(e) => setFormData({ ...formData, feeding_notes: e.target.value })}
                className="input min-h-[80px]"
                placeholder="Any other notes about this horse's feeding"
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Link href="/feeding" className="btn btn-secondary flex-1">
            Cancel
          </Link>
          <button type="submit" disabled={loading} className="btn btn-primary flex-1">
            {loading ? 'Saving...' : 'Create Plan'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewFeedingPlanPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <NewFeedingPlanContent />
    </Suspense>
  );
}
