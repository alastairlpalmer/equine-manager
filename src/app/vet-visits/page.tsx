'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Stethoscope, Calendar, DollarSign, AlertCircle } from 'lucide-react';
import { getVetVisits, getVetVisitsWithFollowUp } from '@/lib/api';
import type { VetVisitDetails } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatCurrency } from '@/lib/utils';

export default function VetVisitsPage() {
  const { showToast } = useToast();
  const [visits, setVisits] = useState<VetVisitDetails[]>([]);
  const [followUps, setFollowUps] = useState<VetVisitDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'follow-ups'>('all');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [visitsData, followUpsData] = await Promise.all([
        getVetVisits(),
        getVetVisitsWithFollowUp(),
      ]);
      setVisits(visitsData);
      setFollowUps(followUpsData);
    } catch (err) {
      showToast('Failed to load vet visits', 'error');
    } finally {
      setLoading(false);
    }
  }

  const displayedVisits = filter === 'follow-ups' ? followUps : visits;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-stone-500">Loading vet visits...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Vet Visits</h1>
          <p className="page-description">Track veterinary visits and medical history</p>
        </div>
        <Link href="/vet-visits/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Record Visit
        </Link>
      </div>

      {/* Follow-up Alert */}
      {followUps.length > 0 && (
        <div className="card bg-purple-50 border-purple-200">
          <div className="card-body py-3">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-purple-600" />
              <span className="text-purple-800">
                <strong>{followUps.length}</strong> follow-up appointment{followUps.length !== 1 ? 's' : ''} scheduled
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'all'
              ? 'bg-stone-800 text-white'
              : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
          }`}
        >
          All Visits ({visits.length})
        </button>
        <button
          onClick={() => setFilter('follow-ups')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'follow-ups'
              ? 'bg-stone-800 text-white'
              : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
          }`}
        >
          Upcoming Follow-ups ({followUps.length})
        </button>
      </div>

      {/* Visits List */}
      {displayedVisits.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-12">
            <Stethoscope className="w-12 h-12 text-stone-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-stone-800 mb-2">No vet visits recorded</h3>
            <p className="text-stone-500 mb-4">
              {filter === 'follow-ups'
                ? 'No follow-up appointments scheduled'
                : 'Start by recording your first vet visit'}
            </p>
            {filter === 'all' && (
              <Link href="/vet-visits/new" className="btn btn-primary">
                Record Visit
              </Link>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {displayedVisits.map((visit) => (
              <Link
                key={visit.id}
                href={`/vet-visits/${visit.id}`}
                className="card p-4 block hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-stone-800">{visit.livestock_name}</div>
                    <div className="text-sm text-stone-500">{formatDate(visit.visit_date)}</div>
                    <div className="text-sm text-stone-600 mt-1">{visit.reason}</div>
                    {visit.vet_name && (
                      <div className="text-xs text-stone-500">Vet: {visit.vet_name}</div>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    {visit.cost && (
                      <div className="text-sm font-medium text-stone-800">{formatCurrency(visit.cost)}</div>
                    )}
                    {visit.follow_up_date && (
                      <span className={`badge text-xs mt-1 ${
                        new Date(visit.follow_up_date) < new Date()
                          ? 'bg-red-100 text-red-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}>
                        Follow-up {formatDate(visit.follow_up_date)}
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
                    <th className="text-left py-3 px-4 font-medium text-stone-600">Reason</th>
                    <th className="text-left py-3 px-4 font-medium text-stone-600 hidden lg:table-cell">Vet</th>
                    <th className="text-left py-3 px-4 font-medium text-stone-600 hidden lg:table-cell">Cost</th>
                    <th className="text-left py-3 px-4 font-medium text-stone-600">Follow-up</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {displayedVisits.map((visit) => (
                    <tr key={visit.id} className="hover:bg-stone-50 cursor-pointer" onClick={() => window.location.href = `/vet-visits/${visit.id}`}>
                      <td className="py-3 px-4 font-medium text-stone-800">
                        {formatDate(visit.visit_date)}
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/livestock/${visit.livestock_id}`}
                          className="text-stone-800 hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {visit.livestock_name}
                        </Link>
                        <div className="text-xs text-stone-500">{visit.animal_type}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-stone-800">{visit.reason}</div>
                        {visit.diagnosis && (
                          <div className="text-xs text-stone-500 truncate max-w-[200px]">
                            {visit.diagnosis}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-stone-600 hidden lg:table-cell">
                        {visit.vet_name || '-'}
                        {visit.vet_practice && (
                          <div className="text-xs text-stone-500">{visit.vet_practice}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-stone-600 hidden lg:table-cell">
                        {visit.cost ? formatCurrency(visit.cost) : '-'}
                      </td>
                      <td className="py-3 px-4">
                        {visit.follow_up_date ? (
                          <span className={`badge ${
                            new Date(visit.follow_up_date) < new Date()
                              ? 'bg-red-100 text-red-700'
                              : 'bg-purple-100 text-purple-700'
                          }`}>
                            {formatDate(visit.follow_up_date)}
                          </span>
                        ) : (
                          <span className="text-stone-400">-</span>
                        )}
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
