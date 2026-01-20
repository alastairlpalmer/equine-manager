'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Activity, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { getHealthIncidents } from '@/lib/api';
import type { HealthIncidentDetails } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/utils';

const incidentTypeLabels: Record<string, string> = {
  injury: 'Injury',
  illness: 'Illness',
  lameness: 'Lameness',
  colic: 'Colic',
  respiratory: 'Respiratory',
  skin_condition: 'Skin Condition',
  eye_issue: 'Eye Issue',
  dental: 'Dental',
  behavioral: 'Behavioral',
  other: 'Other',
};

const severityColors: Record<string, string> = {
  minor: 'bg-green-100 text-green-700',
  moderate: 'bg-yellow-100 text-yellow-700',
  severe: 'bg-orange-100 text-orange-700',
  emergency: 'bg-red-100 text-red-700',
};

export default function HealthLogPage() {
  const { showToast } = useToast();
  const [incidents, setIncidents] = useState<HealthIncidentDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'ongoing' | 'resolved'>('all');

  useEffect(() => {
    loadIncidents();
  }, []);

  async function loadIncidents() {
    try {
      const data = await getHealthIncidents();
      setIncidents(data);
    } catch (err) {
      showToast('Failed to load health incidents', 'error');
    } finally {
      setLoading(false);
    }
  }

  const filteredIncidents = incidents.filter(i => {
    if (filter === 'ongoing') return i.is_ongoing;
    if (filter === 'resolved') return !i.is_ongoing;
    return true;
  });

  const ongoingCount = incidents.filter(i => i.is_ongoing).length;

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="page-title">Health Log</h1>
          <p className="page-description">Track injuries, illnesses, and health incidents</p>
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
          <h1 className="page-title">Health Log</h1>
          <p className="page-description">
            {ongoingCount > 0 ? (
              <span className="text-orange-600 font-medium">{ongoingCount} ongoing issue{ongoingCount !== 1 ? 's' : ''}</span>
            ) : (
              'Track injuries, illnesses, and health incidents'
            )}
          </p>
        </div>
        <Link href="/health/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Log Incident
        </Link>
      </div>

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
          All ({incidents.length})
        </button>
        <button
          onClick={() => setFilter('ongoing')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'ongoing'
              ? 'bg-orange-600 text-white'
              : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
          }`}
        >
          Ongoing ({ongoingCount})
        </button>
        <button
          onClick={() => setFilter('resolved')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'resolved'
              ? 'bg-green-600 text-white'
              : 'bg-green-100 text-green-700 hover:bg-green-200'
          }`}
        >
          Resolved ({incidents.length - ongoingCount})
        </button>
      </div>

      {/* Incidents List */}
      {filteredIncidents.length === 0 ? (
        <div className="card p-8 text-center">
          <Activity className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-stone-800 mb-2">
            {filter === 'all' ? 'No health incidents logged' : `No ${filter} incidents`}
          </h3>
          <p className="text-stone-500 mb-4">
            {filter === 'all' 
              ? 'Log injuries, illnesses, and other health issues to track your horses\' wellbeing'
              : `No ${filter} health incidents to display`
            }
          </p>
          {filter === 'all' && (
            <Link href="/health/new" className="btn btn-primary">
              <Plus className="w-4 h-4" />
              Log First Incident
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIncidents.map((incident) => (
            <Link
              key={incident.id}
              href={`/health/${incident.id}`}
              className="card p-4 block hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div className={`p-2 rounded-lg ${
                  incident.is_ongoing ? 'bg-orange-100' : 'bg-green-100'
                }`}>
                  {incident.is_ongoing ? (
                    <Clock className="w-5 h-5 text-orange-600" />
                  ) : (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-medium text-stone-800">{incident.title}</h3>
                      <p className="text-sm text-stone-500">
                        {incident.livestock_name} • {formatDate(incident.incident_date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="badge bg-stone-100 text-stone-600">
                        {incidentTypeLabels[incident.incident_type] || incident.incident_type}
                      </span>
                      {incident.severity && (
                        <span className={`badge ${severityColors[incident.severity]}`}>
                          {incident.severity}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {incident.description && (
                    <p className="text-sm text-stone-600 mt-2 line-clamp-2">
                      {incident.description}
                    </p>
                  )}
                  
                  {incident.body_location && (
                    <p className="text-sm text-stone-500 mt-1">
                      Location: {incident.body_location}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-4 mt-2 text-xs text-stone-500">
                    {incident.vet_called && (
                      <span className="flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Vet called
                      </span>
                    )}
                    {incident.resolved_date && (
                      <span>Resolved: {formatDate(incident.resolved_date)}</span>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
