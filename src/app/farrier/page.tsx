'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Hammer, AlertCircle } from 'lucide-react';
import { getFarrierVisits, getFarrierDue } from '@/lib/api';
import type { FarrierVisitDetails } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatCurrency } from '@/lib/utils';

export default function FarrierPage() {
  const { showToast } = useToast();
  const [visits, setVisits] = useState<FarrierVisitDetails[]>([]);
  const [dueVisits, setDueVisits] = useState<FarrierVisitDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'due'>('all');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [visitsData, dueData] = await Promise.all([
        getFarrierVisits(),
        getFarrierDue(30),
      ]);
      setVisits(visitsData);
      setDueVisits(dueData);
    } catch (err) {
      showToast('Failed to load farrier visits', 'error');
    } finally {
      setLoading(false);
    }
  }

  const displayedVisits = filter === 'due' ? dueVisits : visits;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-stone-500">Loading farrier records...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Farrier Records</h1>
          <p className="page-description">Track shoeing and trimming schedules</p>
        </div>
        <Link href="/farrier/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Record Visit
        </Link>
      </div>

      {dueVisits.length > 0 && (
        <div className="card bg-orange-50 border-orange-200">
          <div className="card-body py-3">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              <span className="text-orange-800">
                <strong>{dueVisits.length}</strong> horse{dueVisits.length !== 1 ? 's' : ''} due for farrier
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'all'
              ? 'bg-stone-800 text-white'
              : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
          }`}
        >
          All Records ({visits.length})
        </button>
        <button
          onClick={() => setFilter('due')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'due'
              ? 'bg-stone-800 text-white'
              : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
          }`}
        >
          Due Soon ({dueVisits.length})
        </button>
      </div>

      {displayedVisits.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-12">
            <Hammer className="w-12 h-12 text-stone-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-stone-800 mb-2">No farrier records</h3>
            <p className="text-stone-500 mb-4">Start by recording a farrier visit</p>
            <Link href="/farrier/new" className="btn btn-primary">
              Record Visit
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {displayedVisits.map((visit) => (
              <Link
                key={visit.id}
                href={`/farrier/${visit.id}`}
                className="card p-4 block hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-stone-800">{visit.livestock_name}</div>
                    <div className="text-sm text-stone-500">{formatDate(visit.visit_date)}</div>
                    <div className="text-sm text-stone-600 mt-1">{visit.service_type || visit.work_type}</div>
                    {visit.farrier_name && (
                      <div className="text-sm text-stone-500">by {visit.farrier_name}</div>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    {visit.cost && (
                      <div className="text-sm font-medium text-stone-800">{formatCurrency(visit.cost)}</div>
                    )}
                    {(visit.next_due_date || visit.next_visit_date) && (
                      <span className={`badge text-xs mt-1 ${
                        new Date(visit.next_due_date || visit.next_visit_date!) < new Date()
                          ? 'bg-red-100 text-red-700'
                          : new Date(visit.next_due_date || visit.next_visit_date!) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-green-100 text-green-700'
                      }`}>
                        Due {formatDate(visit.next_due_date || visit.next_visit_date!)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block card">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className="text-left py-3 px-4 font-medium text-stone-600">Date</th>
                    <th className="text-left py-3 px-4 font-medium text-stone-600">Animal</th>
                    <th className="text-left py-3 px-4 font-medium text-stone-600">Work Done</th>
                    <th className="text-left py-3 px-4 font-medium text-stone-600 hidden lg:table-cell">Farrier</th>
                    <th className="text-left py-3 px-4 font-medium text-stone-600 hidden lg:table-cell">Cost</th>
                    <th className="text-left py-3 px-4 font-medium text-stone-600">Next Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {displayedVisits.map((visit) => (
                    <tr key={visit.id} className="hover:bg-stone-50 cursor-pointer" onClick={() => window.location.href = `/farrier/${visit.id}`}>
                      <td className="py-3 px-4 font-medium text-stone-800">
                        {formatDate(visit.visit_date)}
                      </td>
                      <td className="py-3 px-4">
                        <Link href={`/livestock/${visit.livestock_id}`} className="text-stone-800 hover:underline" onClick={(e) => e.stopPropagation()}>
                          {visit.livestock_name}
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-stone-600">{visit.service_type || visit.work_type}</td>
                      <td className="py-3 px-4 text-stone-600 hidden lg:table-cell">{visit.farrier_name || '-'}</td>
                      <td className="py-3 px-4 text-stone-600 hidden lg:table-cell">
                        {visit.cost ? formatCurrency(visit.cost) : '-'}
                      </td>
                      <td className="py-3 px-4">
                        {(visit.next_due_date || visit.next_visit_date) ? (
                          <span className={`badge ${
                            new Date(visit.next_due_date || visit.next_visit_date!) < new Date()
                              ? 'bg-red-100 text-red-700'
                              : new Date(visit.next_due_date || visit.next_visit_date!) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {formatDate(visit.next_due_date || visit.next_visit_date!)}
                          </span>
                        ) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
