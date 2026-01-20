'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Link2, TreeDeciduous, ArrowRight } from 'lucide-react';
import { getFieldCombinations } from '@/lib/api';
import type { FieldCombinationDetails } from '@/lib/types';

export default function FieldCombinationsPage() {
  const [combinations, setCombinations] = useState<FieldCombinationDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getFieldCombinations(false); // Get all, including inactive
        setCombinations(data);
      } catch (err) {
        console.error('Failed to load field combinations:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const activeCombinations = combinations.filter(c => c.is_active);
  const inactiveCombinations = combinations.filter(c => !c.is_active);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Combined Fields</h1>
          <p className="page-description">Link fields together when gates are open between them</p>
        </div>
        <Link href="/field-combinations/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Link Fields
        </Link>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      ) : combinations.length === 0 ? (
        <div className="card empty-state">
          <Link2 className="empty-state-icon" />
          <h3 className="empty-state-title">No field combinations</h3>
          <p className="empty-state-description">
            When you open gates between fields, link them here so they act as one grazing area.
          </p>
          <Link href="/field-combinations/new" className="btn btn-primary mt-4">
            <Plus className="w-4 h-4" />
            Link Fields Together
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Combinations */}
          {activeCombinations.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">
                Active (Gates Open)
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {activeCombinations.map((combo) => (
                  <Link
                    key={combo.id}
                    href={`/field-combinations/${combo.id}`}
                    className="card hover:border-stone-300 transition-colors border-green-200 bg-green-50/30"
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <Link2 className="w-4 h-4 text-green-600" />
                            <h3 className="font-semibold text-stone-800">{combo.name}</h3>
                          </div>
                          {combo.description && (
                            <p className="text-sm text-stone-500 mt-1">{combo.description}</p>
                          )}
                        </div>
                        <span className="badge bg-green-100 text-green-700">Active</span>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {combo.field_names?.map((name, i) => (
                          <span key={i} className="px-2 py-1 text-xs font-medium rounded bg-stone-100 text-stone-700">
                            {name}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 pt-4 border-t border-stone-100 grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <div className="text-stone-500">Fields</div>
                          <div className="font-medium text-stone-800">{combo.field_count}</div>
                        </div>
                        <div>
                          <div className="text-stone-500">Total Acres</div>
                          <div className="font-medium text-stone-800">{combo.total_acres}</div>
                        </div>
                        <div>
                          <div className="text-stone-500">Livestock</div>
                          <div className="font-medium text-stone-800">{combo.current_livestock_count}</div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Inactive Combinations */}
          {inactiveCombinations.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">
                Inactive (Gates Closed)
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {inactiveCombinations.map((combo) => (
                  <Link
                    key={combo.id}
                    href={`/field-combinations/${combo.id}`}
                    className="card hover:border-stone-300 transition-colors opacity-75"
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-stone-800">{combo.name}</h3>
                          {combo.description && (
                            <p className="text-sm text-stone-500 mt-1">{combo.description}</p>
                          )}
                        </div>
                        <span className="badge bg-stone-100 text-stone-500">Inactive</span>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {combo.field_names?.map((name, i) => (
                          <span key={i} className="px-2 py-1 text-xs font-medium rounded bg-stone-100 text-stone-500">
                            {name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
