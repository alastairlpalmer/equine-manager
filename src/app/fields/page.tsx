'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, TreeDeciduous } from 'lucide-react';
import { getFieldsWithOccupancy } from '@/lib/api';
import type { FieldWithOccupancy } from '@/lib/types';

function getScoreColor(score: number | null): string {
  if (score === null) return 'bg-stone-100 text-stone-400';
  if (score >= 8) return 'bg-green-100 text-green-700';
  if (score >= 5) return 'bg-yellow-100 text-yellow-700';
  return 'bg-red-100 text-red-700';
}

export default function FieldsPage() {
  const [fields, setFields] = useState<FieldWithOccupancy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getFieldsWithOccupancy();
        setFields(data);
      } catch (err) {
        console.error('Failed to load fields:', err);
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
          <h1 className="page-title">Fields</h1>
          <p className="page-description">{fields.length} fields registered</p>
        </div>
        <Link href="/fields/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Add Field
        </Link>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      ) : fields.length === 0 ? (
        <div className="card empty-state">
          <TreeDeciduous className="empty-state-icon" />
          <h3 className="empty-state-title">No fields added</h3>
          <p className="empty-state-description">Add your first field to start tracking grazing</p>
          <Link href="/fields/new" className="btn btn-primary mt-4">
            <Plus className="w-4 h-4" />
            Add Field
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {fields.map((field) => (
            <Link
              key={field.id}
              href={`/fields/${field.id}`}
              className="card p-5 hover:border-stone-300 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-stone-800">{field.name}</h3>
                  {field.farm_name && (
                    <p className="text-sm text-stone-500">{field.farm_name}</p>
                  )}
                </div>
                <span
                  className={`w-8 h-8 flex items-center justify-center text-sm font-bold rounded-full ${getScoreColor(
                    field.field_score
                  )}`}
                >
                  {field.field_score ?? '-'}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                {field.size_acres && (
                  <div className="flex justify-between">
                    <span className="text-stone-500">Size</span>
                    <span className="text-stone-800">{field.size_acres} acres</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-stone-500">Capacity</span>
                  <span className="text-stone-800">
                    {field.current_count} / {field.max_capacity}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Available</span>
                  <span
                    className={`font-medium ${
                      field.available_spaces > 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {field.available_spaces} spaces
                  </span>
                </div>
              </div>

              {field.livestock_names && field.livestock_names.length > 0 && (
                <div className="mt-3 pt-3 border-t border-stone-100">
                  <p className="text-xs text-stone-500">
                    {field.livestock_names.slice(0, 3).join(', ')}
                    {field.livestock_names.length > 3 &&
                      ` +${field.livestock_names.length - 3} more`}
                  </p>
                </div>
              )}

              {/* Capacity bar */}
              <div className="mt-3">
                <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      field.current_count >= field.max_capacity
                        ? 'bg-red-500'
                        : field.current_count >= field.max_capacity * 0.8
                        ? 'bg-yellow-500'
                        : 'bg-green-500'
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        (field.current_count / field.max_capacity) * 100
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
