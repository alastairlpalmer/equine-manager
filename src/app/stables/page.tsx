'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Home } from 'lucide-react';
import { getStables, getLivestock } from '@/lib/api';
import type { Stable, LivestockDetails } from '@/lib/types';

interface StableWithOccupancy extends Stable {
  current_count: number;
  livestock_names: string[];
}

export default function StablesPage() {
  const [stables, setStables] = useState<StableWithOccupancy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [stablesData, allLivestock] = await Promise.all([
          getStables(),
          getLivestock(true),
        ]);
        
        // Calculate occupancy for each stable
        const stablesWithOccupancy = stablesData.map((stable) => {
          const inStable = allLivestock.filter((l) => l.current_stable_id === stable.id);
          return {
            ...stable,
            current_count: inStable.length,
            livestock_names: inStable.map((l) => l.name),
          };
        });
        
        setStables(stablesWithOccupancy);
      } catch (err) {
        console.error('Failed to load stables:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Stables</h1>
          <p className="page-description">{stables.length} stables registered</p>
        </div>
        <Link href="/stables/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Add Stable
        </Link>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      ) : stables.length === 0 ? (
        <div className="card empty-state">
          <Home className="empty-state-icon" />
          <h3 className="empty-state-title">No stables added</h3>
          <p className="empty-state-description">Add your first stable to start tracking</p>
          <Link href="/stables/new" className="btn btn-primary mt-4">
            <Plus className="w-4 h-4" />
            Add Stable
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stables.map((stable) => (
            <Link
              key={stable.id}
              href={`/stables/${stable.id}`}
              className="card p-5 hover:border-stone-300 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-stone-800">{stable.name}</h3>
                  {stable.farm_name && (
                    <p className="text-sm text-stone-500">{stable.farm_name}</p>
                  )}
                </div>
                <Home className="w-5 h-5 text-stone-400" />
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-500">Capacity</span>
                  <span className="text-stone-800">
                    {stable.current_count} / {stable.capacity}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Available</span>
                  <span
                    className={`font-medium ${
                      stable.capacity - stable.current_count > 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {stable.capacity - stable.current_count} spaces
                  </span>
                </div>
              </div>

              {stable.livestock_names.length > 0 && (
                <div className="mt-3 pt-3 border-t border-stone-100">
                  <p className="text-xs text-stone-500">
                    {stable.livestock_names.slice(0, 3).join(', ')}
                    {stable.livestock_names.length > 3 &&
                      ` +${stable.livestock_names.length - 3} more`}
                  </p>
                </div>
              )}

              {/* Capacity bar */}
              <div className="mt-3">
                <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      stable.current_count >= stable.capacity
                        ? 'bg-red-500'
                        : stable.current_count >= stable.capacity * 0.8
                        ? 'bg-yellow-500'
                        : 'bg-green-500'
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        (stable.current_count / stable.capacity) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
