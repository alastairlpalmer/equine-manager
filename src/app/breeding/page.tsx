'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Heart, Calendar, Baby, AlertCircle } from 'lucide-react';
import { getBreedingRecords, getPregnantMares } from '@/lib/api';
import type { BreedingRecordDetails } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/utils';

const coveringTypeLabels: Record<string, string> = {
  natural: 'Natural',
  ai_fresh: 'AI (Fresh)',
  ai_chilled: 'AI (Chilled)',
  ai_frozen: 'AI (Frozen)',
  embryo_transfer: 'Embryo Transfer',
};

const outcomeColors: Record<string, string> = {
  foaled: 'bg-green-100 text-green-700',
  pending: 'bg-blue-100 text-blue-700',
  reabsorbed: 'bg-orange-100 text-orange-700',
  aborted: 'bg-red-100 text-red-700',
  slipped: 'bg-red-100 text-red-700',
};

export default function BreedingPage() {
  const { showToast } = useToast();
  const [records, setRecords] = useState<BreedingRecordDetails[]>([]);
  const [pregnantMares, setPregnantMares] = useState<BreedingRecordDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pregnant' | 'history'>('all');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [allRecords, pregnant] = await Promise.all([
        getBreedingRecords(),
        getPregnantMares()
      ]);
      setRecords(allRecords);
      setPregnantMares(pregnant);
    } catch (err) {
      showToast('Failed to load breeding records', 'error');
    } finally {
      setLoading(false);
    }
  }

  const filteredRecords = filter === 'pregnant' 
    ? pregnantMares 
    : filter === 'history'
    ? records.filter(r => r.outcome && r.outcome !== 'pending')
    : records;

  // Calculate days until foaling for pregnant mares
  const getDaysUntilFoaling = (expectedDate: string | null) => {
    if (!expectedDate) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(expectedDate);
    due.setHours(0, 0, 0, 0);
    return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="page-title">Breeding</h1>
          <p className="page-description">Track breeding records and pregnancies</p>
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
          <h1 className="page-title">Breeding</h1>
          <p className="page-description">
            {pregnantMares.length > 0 ? (
              <span className="text-pink-600 font-medium">{pregnantMares.length} mare{pregnantMares.length !== 1 ? 's' : ''} currently pregnant</span>
            ) : (
              'Track breeding records and pregnancies'
            )}
          </p>
        </div>
        <Link href="/breeding/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Add Breeding Record
        </Link>
      </div>

      {/* Pregnant Mares Alert */}
      {pregnantMares.length > 0 && (
        <div className="bg-pink-50 border border-pink-200 rounded-lg p-4">
          <h3 className="flex items-center gap-2 font-medium text-pink-800 mb-3">
            <Baby className="w-5 h-5" />
            Mares Due to Foal
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pregnantMares.map((record) => {
              const daysUntil = getDaysUntilFoaling(record.expected_foaling_date);
              return (
                <Link
                  key={record.id}
                  href={`/breeding/${record.id}`}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border border-pink-100 hover:border-pink-300 transition-colors"
                >
                  <div>
                    <p className="font-medium text-stone-800">{record.mare_name}</p>
                    {record.expected_foaling_date && (
                      <p className="text-sm text-stone-500">
                        Due: {formatDate(record.expected_foaling_date)}
                      </p>
                    )}
                  </div>
                  {daysUntil !== null && (
                    <span className={`badge ${
                      daysUntil <= 7 ? 'bg-red-100 text-red-700' :
                      daysUntil <= 30 ? 'bg-orange-100 text-orange-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {daysUntil <= 0 ? 'Due now!' : `${daysUntil} days`}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'all'
              ? 'bg-stone-800 text-white'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
          }`}
        >
          All ({records.length})
        </button>
        <button
          onClick={() => setFilter('pregnant')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'pregnant'
              ? 'bg-pink-600 text-white'
              : 'bg-pink-100 text-pink-700 hover:bg-pink-200'
          }`}
        >
          Pregnant ({pregnantMares.length})
        </button>
        <button
          onClick={() => setFilter('history')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'history'
              ? 'bg-stone-600 text-white'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
          }`}
        >
          History
        </button>
      </div>

      {/* Records List */}
      {filteredRecords.length === 0 ? (
        <div className="card p-8 text-center">
          <Heart className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-stone-800 mb-2">
            {filter === 'all' ? 'No breeding records' : `No ${filter} records`}
          </h3>
          <p className="text-stone-500 mb-4">
            {filter === 'all' 
              ? 'Add breeding records to track coverings and pregnancies'
              : `No ${filter === 'pregnant' ? 'pregnant mares' : 'historical records'} to display`
            }
          </p>
          {filter === 'all' && (
            <Link href="/breeding/new" className="btn btn-primary">
              <Plus className="w-4 h-4" />
              Add First Record
            </Link>
          )}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200">
                  <th className="text-left px-4 py-3 text-sm font-medium text-stone-600">Mare</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-stone-600">Stallion</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-stone-600">Covering Date</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-stone-600">Type</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-stone-600">Status</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-stone-600">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredRecords.map((record) => {
                  const daysUntil = getDaysUntilFoaling(record.expected_foaling_date);
                  return (
                    <tr key={record.id} className="hover:bg-stone-50">
                      <td className="px-4 py-3">
                        <Link
                          href={`/livestock/${record.mare_id}`}
                          className="font-medium text-stone-800 hover:underline"
                        >
                          {record.mare_name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {record.resolved_stallion_name || '-'}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {formatDate(record.covering_date)}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {record.covering_type ? coveringTypeLabels[record.covering_type] || record.covering_type : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${
                          record.outcome 
                            ? outcomeColors[record.outcome] || 'bg-stone-100 text-stone-600'
                            : record.pregnancy_confirmed 
                            ? 'bg-pink-100 text-pink-700'
                            : 'bg-stone-100 text-stone-600'
                        }`}>
                          {record.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {record.expected_foaling_date ? (
                          <div className="flex items-center gap-2">
                            <span className="text-stone-600">{formatDate(record.expected_foaling_date)}</span>
                            {daysUntil !== null && daysUntil <= 30 && (
                              <span className={`badge text-xs ${
                                daysUntil <= 7 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                              }`}>
                                {daysUntil <= 0 ? 'Due!' : `${daysUntil}d`}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-stone-400">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
