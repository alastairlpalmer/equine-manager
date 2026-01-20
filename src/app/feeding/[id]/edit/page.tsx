'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Sun, Coffee, Moon, Trash2 } from 'lucide-react';
import { getFeedingPlan, updateFeedingPlan, deleteFeedingPlan } from '@/lib/api';
import type { FeedingPlanDetails, UpdateFeedingPlan } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';

export default function EditFeedingPlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { showToast } = useToast();
  const [plan, setPlan] = useState<FeedingPlanDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<UpdateFeedingPlan>({});

  useEffect(() => {
    loadPlan();
  }, [id]);

  async function loadPlan() {
    try {
      const data = await getFeedingPlan(id);
      if (data) {
        setPlan(data);
        setFormData({
          morning_hay: data.morning_hay,
          morning_hay_amount: data.morning_hay_amount,
          morning_hard_feed: data.morning_hard_feed,
          morning_hard_feed_amount: data.morning_hard_feed_amount,
          morning_supplements: data.morning_supplements,
          lunch_hay: data.lunch_hay,
          lunch_hay_amount: data.lunch_hay_amount,
          lunch_hard_feed: data.lunch_hard_feed,
          lunch_hard_feed_amount: data.lunch_hard_feed_amount,
          lunch_supplements: data.lunch_supplements,
          evening_hay: data.evening_hay,
          evening_hay_amount: data.evening_hay_amount,
          evening_hard_feed: data.evening_hard_feed,
          evening_hard_feed_amount: data.evening_hard_feed_amount,
          evening_supplements: data.evening_supplements,
          water_notes: data.water_notes,
          special_instructions: data.special_instructions,
          dietary_restrictions: data.dietary_restrictions,
          feeding_notes: data.feeding_notes,
        });
      } else {
        showToast('Feeding plan not found', 'error');
        router.push('/feeding');
      }
    } catch (err) {
      showToast('Failed to load feeding plan', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanedData = Object.fromEntries(
        Object.entries(formData).map(([key, value]) => [
          key,
          value === '' ? null : value
        ])
      ) as UpdateFeedingPlan;
      
      await updateFeedingPlan(id, cleanedData);
      showToast('Feeding plan updated', 'success');
      router.push('/feeding');
    } catch (err) {
      showToast('Failed to update feeding plan', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this feeding plan?')) return;
    
    try {
      await deleteFeedingPlan(id);
      showToast('Feeding plan deleted', 'success');
      router.push('/feeding');
    } catch (err) {
      showToast('Failed to delete feeding plan', 'error');
    }
  };

  if (loading || !plan) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/feeding" className="btn btn-secondary p-2">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="page-title">Edit Feeding Plan</h1>
        </div>
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/feeding" className="btn btn-secondary p-2">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="page-title">Edit Feeding Plan</h1>
            <p className="page-description">
              <Link href={`/livestock/${plan.livestock_id}`} className="hover:underline">
                {plan.livestock_name}
              </Link>
            </p>
          </div>
        </div>
        <button onClick={handleDelete} className="btn bg-red-100 text-red-700 hover:bg-red-200">
          <Trash2 className="w-4 h-4" />
          Delete Plan
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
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
                placeholder="e.g., Meadow hay"
              />
            </div>
            <div>
              <label className="label">Hay Amount</label>
              <input
                type="text"
                value={formData.morning_hay_amount || ''}
                onChange={(e) => setFormData({ ...formData, morning_hay_amount: e.target.value })}
                className="input"
                placeholder="e.g., 1 section"
              />
            </div>
            <div>
              <label className="label">Hard Feed</label>
              <input
                type="text"
                value={formData.morning_hard_feed || ''}
                onChange={(e) => setFormData({ ...formData, morning_hard_feed: e.target.value })}
                className="input"
                placeholder="e.g., Mix A"
              />
            </div>
            <div>
              <label className="label">Feed Amount</label>
              <input
                type="text"
                value={formData.morning_hard_feed_amount || ''}
                onChange={(e) => setFormData({ ...formData, morning_hard_feed_amount: e.target.value })}
                className="input"
                placeholder="e.g., 2 scoops"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Morning Supplements</label>
              <input
                type="text"
                value={formData.morning_supplements || ''}
                onChange={(e) => setFormData({ ...formData, morning_supplements: e.target.value })}
                className="input"
                placeholder="e.g., Joint supplement"
              />
            </div>
          </div>
        </div>

        {/* Lunch Feed */}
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
              />
            </div>
            <div>
              <label className="label">Hay Amount</label>
              <input
                type="text"
                value={formData.lunch_hay_amount || ''}
                onChange={(e) => setFormData({ ...formData, lunch_hay_amount: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Hard Feed</label>
              <input
                type="text"
                value={formData.lunch_hard_feed || ''}
                onChange={(e) => setFormData({ ...formData, lunch_hard_feed: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Feed Amount</label>
              <input
                type="text"
                value={formData.lunch_hard_feed_amount || ''}
                onChange={(e) => setFormData({ ...formData, lunch_hard_feed_amount: e.target.value })}
                className="input"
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
              />
            </div>
            <div>
              <label className="label">Hay Amount</label>
              <input
                type="text"
                value={formData.evening_hay_amount || ''}
                onChange={(e) => setFormData({ ...formData, evening_hay_amount: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Hard Feed</label>
              <input
                type="text"
                value={formData.evening_hard_feed || ''}
                onChange={(e) => setFormData({ ...formData, evening_hard_feed: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Feed Amount</label>
              <input
                type="text"
                value={formData.evening_hard_feed_amount || ''}
                onChange={(e) => setFormData({ ...formData, evening_hard_feed_amount: e.target.value })}
                className="input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Evening Supplements</label>
              <input
                type="text"
                value={formData.evening_supplements || ''}
                onChange={(e) => setFormData({ ...formData, evening_supplements: e.target.value })}
                className="input"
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
              />
            </div>
            <div>
              <label className="label">Special Instructions</label>
              <textarea
                value={formData.special_instructions || ''}
                onChange={(e) => setFormData({ ...formData, special_instructions: e.target.value })}
                className="input min-h-[80px]"
                rows={3}
              />
            </div>
            <div>
              <label className="label">Additional Notes</label>
              <textarea
                value={formData.feeding_notes || ''}
                onChange={(e) => setFormData({ ...formData, feeding_notes: e.target.value })}
                className="input min-h-[80px]"
                rows={3}
              />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Link href="/feeding" className="btn btn-secondary flex-1">
            Cancel
          </Link>
          <button type="submit" disabled={saving} className="btn btn-primary flex-1">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
