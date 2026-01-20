'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Syringe, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { getVaccinationsDue, getLivestock } from '@/lib/api';
import type { VaccinationDue, LivestockDetails } from '@/lib/types';
import { formatDate, getVaccinationUrgency } from '@/lib/utils';

export default function VaccinationsPage() {
  const [vaccinationsDue, setVaccinationsDue] = useState<VaccinationDue[]>([]);
  const [allLivestock, setAllLivestock] = useState<LivestockDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'overdue' | 'week' | 'month'>('all');

  useEffect(() => {
    async function loadData() {
      try {
        const [vaccinations, livestock] = await Promise.all([
          getVaccinationsDue(),
          getLivestock(true),
        ]);
        setVaccinationsDue(vaccinations);
        setAllLivestock(livestock);
      } catch (err) {
        console.error('Failed to load vaccinations:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredVaccinations = vaccinationsDue.filter((vax) => {
    if (filter === 'overdue') return vax.days_until_due < 0;
    if (filter === 'week') return vax.days_until_due <= 7;
    if (filter === 'month') return vax.days_until_due <= 30;
    return true;
  });

  const overdueCount = vaccinationsDue.filter((v) => v.days_until_due < 0).length;
  const dueThisWeek = vaccinationsDue.filter((v) => v.days_until_due >= 0 && v.days_until_due <= 7).length;
  const dueThisMonth = vaccinationsDue.filter((v) => v.days_until_due >= 0 && v.days_until_due <= 30).length;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Vaccinations</h1>
        <p className="page-description">Track and manage vaccination schedules</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <button
          onClick={() => setFilter('overdue')}
          className={`stat-card text-left transition-colors ${
            filter === 'overdue' ? 'ring-2 ring-red-500' : 'hover:border-stone-300'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-100">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <div className="stat-value text-red-600">{overdueCount}</div>
              <div className="stat-label">Overdue</div>
            </div>
          </div>
        </button>

        <button
          onClick={() => setFilter('week')}
          className={`stat-card text-left transition-colors ${
            filter === 'week' ? 'ring-2 ring-orange-500' : 'hover:border-stone-300'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-100">
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <div className="stat-value text-orange-600">{dueThisWeek}</div>
              <div className="stat-label">Due This Week</div>
            </div>
          </div>
        </button>

        <button
          onClick={() => setFilter('month')}
          className={`stat-card text-left transition-colors ${
            filter === 'month' ? 'ring-2 ring-yellow-500' : 'hover:border-stone-300'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-yellow-100">
              <Syringe className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <div className="stat-value text-yellow-600">{dueThisMonth}</div>
              <div className="stat-label">Due This Month</div>
            </div>
          </div>
        </button>
      </div>

      {/* Filter tabs */}
      <div className="tabs">
        <button
          onClick={() => setFilter('all')}
          className={`tab ${filter === 'all' ? 'tab-active' : ''}`}
        >
          All Due ({vaccinationsDue.length})
        </button>
        <button
          onClick={() => setFilter('overdue')}
          className={`tab ${filter === 'overdue' ? 'tab-active' : ''}`}
        >
          Overdue ({overdueCount})
        </button>
        <button
          onClick={() => setFilter('week')}
          className={`tab ${filter === 'week' ? 'tab-active' : ''}`}
        >
          This Week ({dueThisWeek})
        </button>
        <button
          onClick={() => setFilter('month')}
          className={`tab ${filter === 'month' ? 'tab-active' : ''}`}
        >
          This Month ({dueThisMonth})
        </button>
      </div>

      {/* Vaccinations List */}
      {loading ? (
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      ) : filteredVaccinations.length === 0 ? (
        <div className="card empty-state">
          <CheckCircle className="empty-state-icon text-green-400" />
          <h3 className="empty-state-title">
            {filter === 'all' ? 'No vaccinations due' : `No vaccinations ${filter === 'overdue' ? 'overdue' : 'due'}`}
          </h3>
          <p className="empty-state-description">
            {filter === 'all'
              ? 'All animals are up to date with their vaccinations'
              : 'Great! All vaccinations in this category are up to date'}
          </p>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Animal</th>
                  <th>Vaccination</th>
                  <th>Owner</th>
                  <th>Last Given</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredVaccinations.map((vax) => {
                  const urgency = getVaccinationUrgency(vax.days_until_due);
                  return (
                    <tr key={vax.id}>
                      <td>
                        <Link
                          href={`/livestock/${vax.livestock_id}`}
                          className="font-medium text-stone-800 hover:underline"
                        >
                          {vax.livestock_name}
                        </Link>
                      </td>
                      <td className="text-stone-800">{vax.vaccination_name}</td>
                      <td className="text-stone-600">{vax.owner_name || '-'}</td>
                      <td className="text-stone-600">{formatDate(vax.last_given)}</td>
                      <td className="text-stone-800">{formatDate(vax.next_due_date)}</td>
                      <td>
                        <span className={`badge ${urgency.color}`}>
                          {vax.days_until_due < 0
                            ? `${Math.abs(vax.days_until_due)} days overdue`
                            : vax.days_until_due === 0
                            ? 'Due today'
                            : `${vax.days_until_due} days`}
                        </span>
                      </td>
                      <td className="text-right">
                        <Link
                          href={`/livestock/${vax.livestock_id}`}
                          className="btn btn-ghost btn-sm"
                        >
                          View Animal
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Animals Summary */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Animals Without Upcoming Vaccinations</h2>
          <p className="text-sm text-stone-500 mt-1">
            These animals have no vaccinations due in the next 30 days
          </p>
        </div>
        <div className="card-body">
          {(() => {
            const livestockWithDue = new Set(vaccinationsDue.map((v) => v.livestock_id));
            const upToDate = allLivestock.filter((l) => !livestockWithDue.has(l.id));
            
            if (upToDate.length === 0) {
              return (
                <p className="text-stone-500 text-center py-4">
                  All animals have vaccinations coming due
                </p>
              );
            }
            
            return (
              <div className="flex flex-wrap gap-2">
                {upToDate.map((animal) => (
                  <Link
                    key={animal.id}
                    href={`/livestock/${animal.id}`}
                    className="badge bg-green-100 text-green-700 hover:bg-green-200 transition-colors"
                  >
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {animal.name}
                  </Link>
                ))}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
