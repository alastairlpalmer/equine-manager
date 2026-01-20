'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Pill, AlertCircle } from 'lucide-react';
import { getWormingRecords, getWormingDue } from '@/lib/api';
import type { WormingRecordDetails } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/utils';

export default function WormingPage() {
  const { showToast } = useToast();
  const [records, setRecords] = useState<WormingRecordDetails[]>([]);
  const [dueRecords, setDueRecords] = useState<WormingRecordDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'due'>('all');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [recordsData, dueData] = await Promise.all([
        getWormingRecords(),
        getWormingDue(30),
      ]);
      setRecords(recordsData);
      setDueRecords(dueData);
    } catch (err) {
      showToast('Failed to load worming records', 'error');
    } finally {
      setLoading(false);
    }
  }

  const displayedRecords = filter === 'due' ? dueRecords : records;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-stone-500">Loading worming records...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Worming Records</h1>
          <p className="page-description">Track worming schedules and products used</p>
        </div>
        <Link href="/worming/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Record Worming
        </Link>
      </div>

      {dueRecords.length > 0 && (
        <div className="card bg-green-50 border-green-200">
          <div className="card-body py-3">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-green-600" />
              <span className="text-green-800">
                <strong>{dueRecords.length}</strong> horse{dueRecords.length !== 1 ? 's' : ''} due for worming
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
          All Records ({records.length})
        </button>
        <button
          onClick={() => setFilter('due')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'due'
              ? 'bg-stone-800 text-white'
              : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
          }`}
        >
          Due Soon ({dueRecords.length})
        </button>
      </div>

      {displayedRecords.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-12">
            <Pill className="w-12 h-12 text-stone-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-stone-800 mb-2">No worming records</h3>
            <p className="text-stone-500 mb-4">Start by recording a worming treatment</p>
            <Link href="/worming/new" className="btn btn-primary">
              Record Worming
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {displayedRecords.map((record) => (
              <Link
                key={record.id}
                href={`/worming/${record.id}`}
                className="card p-4 block hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-stone-800">{record.livestock_name}</div>
                    <div className="text-sm text-stone-500">{formatDate(record.date_given)}</div>
                    <div className="text-sm text-stone-600 mt-1">{record.product_name}</div>
                    {record.active_ingredient && (
                      <div className="text-xs text-stone-500">{record.active_ingredient}</div>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    {record.next_due_date && (
                      <span className={`badge text-xs ${
                        new Date(record.next_due_date) < new Date()
                          ? 'bg-red-100 text-red-700'
                          : new Date(record.next_due_date) < new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-green-100 text-green-700'
                      }`}>
                        Due {formatDate(record.next_due_date)}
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
                    <th className="text-left py-3 px-4 font-medium text-stone-600">Product</th>
                    <th className="text-left py-3 px-4 font-medium text-stone-600 hidden lg:table-cell">Active Ingredient</th>
                    <th className="text-left py-3 px-4 font-medium text-stone-600 hidden lg:table-cell">Weight</th>
                    <th className="text-left py-3 px-4 font-medium text-stone-600">Next Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {displayedRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-stone-50 cursor-pointer" onClick={() => window.location.href = `/worming/${record.id}`}>
                      <td className="py-3 px-4 font-medium text-stone-800">
                        {formatDate(record.date_given)}
                      </td>
                      <td className="py-3 px-4">
                        <Link href={`/livestock/${record.livestock_id}`} className="text-stone-800 hover:underline" onClick={(e) => e.stopPropagation()}>
                          {record.livestock_name}
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-stone-600">{record.product_name}</td>
                      <td className="py-3 px-4 text-stone-600 hidden lg:table-cell">{record.active_ingredient || '-'}</td>
                      <td className="py-3 px-4 text-stone-600 hidden lg:table-cell">
                        {record.weight_at_dosing || '-'}
                      </td>
                      <td className="py-3 px-4">
                        {record.next_due_date ? (
                          <span className={`badge ${
                            new Date(record.next_due_date) < new Date()
                              ? 'bg-red-100 text-red-700'
                              : new Date(record.next_due_date) < new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {formatDate(record.next_due_date)}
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
