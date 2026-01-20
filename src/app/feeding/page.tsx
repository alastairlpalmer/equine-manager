'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Utensils, Plus, Edit2, Sun, Moon, Coffee } from 'lucide-react';
import { getFeedingPlans, getLivestock } from '@/lib/api';
import type { FeedingPlanDetails, LivestockDetails } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';

export default function FeedingChartPage() {
  const { showToast } = useToast();
  const [feedingPlans, setFeedingPlans] = useState<FeedingPlanDetails[]>([]);
  const [allLivestock, setAllLivestock] = useState<LivestockDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [plans, livestock] = await Promise.all([
        getFeedingPlans(),
        getLivestock()
      ]);
      setFeedingPlans(plans);
      setAllLivestock(livestock.filter(l => l.is_active));
    } catch (err) {
      showToast('Failed to load feeding data', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Find livestock without feeding plans
  const livestockWithPlans = new Set(feedingPlans.map(p => p.livestock_id));
  const livestockWithoutPlans = allLivestock.filter(l => !livestockWithPlans.has(l.id));

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="page-title">Feeding Chart</h1>
          <p className="page-description">Daily feeding requirements for all horses</p>
        </div>
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Feeding Chart</h1>
          <p className="page-description">
            Daily feeding requirements ({feedingPlans.length} horses with plans)
          </p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-lg border border-stone-200 overflow-hidden">
            <button
              onClick={() => setView('grid')}
              className={`px-3 py-1.5 text-sm ${view === 'grid' ? 'bg-stone-100 text-stone-800' : 'text-stone-500'}`}
            >
              Grid
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-3 py-1.5 text-sm ${view === 'list' ? 'bg-stone-100 text-stone-800' : 'text-stone-500'}`}
            >
              List
            </button>
          </div>
        </div>
      </div>

      {/* Warning for horses without plans */}
      {livestockWithoutPlans.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-medium text-yellow-800 mb-2">
            {livestockWithoutPlans.length} horse{livestockWithoutPlans.length !== 1 ? 's' : ''} without feeding plans
          </h3>
          <div className="flex flex-wrap gap-2">
            {livestockWithoutPlans.map(l => (
              <Link
                key={l.id}
                href={`/feeding/new?livestock=${l.id}`}
                className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm hover:bg-yellow-200"
              >
                <Plus className="w-3 h-3" />
                {l.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Feeding Plans */}
      {feedingPlans.length === 0 ? (
        <div className="card p-8 text-center">
          <Utensils className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-stone-800 mb-2">No feeding plans yet</h3>
          <p className="text-stone-500 mb-4">
            Create feeding plans to track daily feed requirements
          </p>
          {allLivestock.length > 0 && (
            <Link href={`/feeding/new?livestock=${allLivestock[0].id}`} className="btn btn-primary">
              <Plus className="w-4 h-4" />
              Create First Plan
            </Link>
          )}
        </div>
      ) : view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {feedingPlans.map((plan) => (
            <div key={plan.id} className="card">
              <div className="p-4 border-b border-stone-100">
                <div className="flex items-center justify-between">
                  <Link
                    href={`/livestock/${plan.livestock_id}`}
                    className="font-semibold text-stone-800 hover:underline"
                  >
                    {plan.livestock_name}
                  </Link>
                  <Link
                    href={`/feeding/${plan.id}/edit`}
                    className="p-1.5 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Link>
                </div>
                {(plan.field_name || plan.stable_name) && (
                  <p className="text-sm text-stone-500">
                    {plan.stable_name || plan.field_name}
                  </p>
                )}
              </div>
              
              <div className="p-4 space-y-4">
                {/* Morning */}
                {(plan.morning_hay || plan.morning_hard_feed || plan.morning_supplements) && (
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-stone-700 mb-2">
                      <Sun className="w-4 h-4 text-yellow-500" />
                      Morning
                    </div>
                    <div className="text-sm text-stone-600 space-y-1 pl-6">
                      {plan.morning_hay && (
                        <p>Hay: {plan.morning_hay} {plan.morning_hay_amount && `(${plan.morning_hay_amount})`}</p>
                      )}
                      {plan.morning_hard_feed && (
                        <p>Feed: {plan.morning_hard_feed} {plan.morning_hard_feed_amount && `(${plan.morning_hard_feed_amount})`}</p>
                      )}
                      {plan.morning_supplements && (
                        <p>Supps: {plan.morning_supplements}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Lunch */}
                {(plan.lunch_hay || plan.lunch_hard_feed || plan.lunch_supplements) && (
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-stone-700 mb-2">
                      <Coffee className="w-4 h-4 text-orange-500" />
                      Lunch
                    </div>
                    <div className="text-sm text-stone-600 space-y-1 pl-6">
                      {plan.lunch_hay && (
                        <p>Hay: {plan.lunch_hay} {plan.lunch_hay_amount && `(${plan.lunch_hay_amount})`}</p>
                      )}
                      {plan.lunch_hard_feed && (
                        <p>Feed: {plan.lunch_hard_feed} {plan.lunch_hard_feed_amount && `(${plan.lunch_hard_feed_amount})`}</p>
                      )}
                      {plan.lunch_supplements && (
                        <p>Supps: {plan.lunch_supplements}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Evening */}
                {(plan.evening_hay || plan.evening_hard_feed || plan.evening_supplements) && (
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-stone-700 mb-2">
                      <Moon className="w-4 h-4 text-indigo-500" />
                      Evening
                    </div>
                    <div className="text-sm text-stone-600 space-y-1 pl-6">
                      {plan.evening_hay && (
                        <p>Hay: {plan.evening_hay} {plan.evening_hay_amount && `(${plan.evening_hay_amount})`}</p>
                      )}
                      {plan.evening_hard_feed && (
                        <p>Feed: {plan.evening_hard_feed} {plan.evening_hard_feed_amount && `(${plan.evening_hard_feed_amount})`}</p>
                      )}
                      {plan.evening_supplements && (
                        <p>Supps: {plan.evening_supplements}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Special instructions */}
                {plan.special_instructions && (
                  <div className="pt-3 border-t border-stone-100">
                    <p className="text-sm text-stone-600">
                      <span className="font-medium">Special:</span> {plan.special_instructions}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200">
                  <th className="text-left px-4 py-3 text-sm font-medium text-stone-600">Horse</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-stone-600">Location</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-stone-600">Morning</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-stone-600">Evening</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-stone-600">Special</th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {feedingPlans.map((plan) => (
                  <tr key={plan.id} className="hover:bg-stone-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/livestock/${plan.livestock_id}`}
                        className="font-medium text-stone-800 hover:underline"
                      >
                        {plan.livestock_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm text-stone-600">
                      {plan.stable_name || plan.field_name || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-stone-600">
                      {[plan.morning_hard_feed, plan.morning_hay].filter(Boolean).join(', ') || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-stone-600">
                      {[plan.evening_hard_feed, plan.evening_hay].filter(Boolean).join(', ') || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-stone-600 max-w-[200px] truncate">
                      {plan.special_instructions || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/feeding/${plan.id}/edit`}
                        className="p-1.5 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded inline-block"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
