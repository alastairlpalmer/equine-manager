'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Edit2, Trash2, Activity, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { getHealthIncident, updateHealthIncident, deleteHealthIncident } from '@/lib/api';
import type { HealthIncidentDetails, UpdateHealthIncident } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/utils';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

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

export default function HealthIncidentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { showToast } = useToast();
  const [incident, setIncident] = useState<HealthIncidentDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<UpdateHealthIncident>({});

  useEffect(() => {
    loadIncident();
  }, [id]);

  async function loadIncident() {
    try {
      const data = await getHealthIncident(id);
      if (data) {
        setIncident(data);
        setEditData({
          treatment: data.treatment,
          resolved_date: data.resolved_date,
          outcome: data.outcome,
          notes: data.notes,
        });
      } else {
        showToast('Incident not found', 'error');
        router.push('/health');
      }
    } catch (err) {
      showToast('Failed to load incident', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleResolve = async () => {
    try {
      await updateHealthIncident(id, {
        resolved_date: new Date().toISOString().split('T')[0],
        outcome: 'resolved',
      });
      showToast('Incident marked as resolved', 'success');
      loadIncident();
    } catch (err) {
      showToast('Failed to update incident', 'error');
    }
  };

  const handleSaveEdit = async () => {
    try {
      await updateHealthIncident(id, editData);
      showToast('Incident updated', 'success');
      setEditing(false);
      loadIncident();
    } catch (err) {
      showToast('Failed to update incident', 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this health incident?')) return;
    
    try {
      await deleteHealthIncident(id);
      showToast('Incident deleted', 'success');
      router.push('/health');
    } catch (err) {
      showToast('Failed to delete incident', 'error');
    }
  };

  if (loading || !incident) {
    return (
      <div className="space-y-6">
        <Breadcrumbs items={[
          { label: 'Health Log', href: '/health' },
          { label: 'Loading...' }
        ]} />
        <h1 className="page-title">Health Incident</h1>
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <Breadcrumbs items={[
        { label: 'Health Log', href: '/health' },
        { label: incident.livestock_name }
      ]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="page-title">{incident.title}</h1>
          <p className="page-description">
            <Link href={`/livestock/${incident.livestock_id}`} className="hover:underline">
              {incident.livestock_name}
            </Link>
            {' • '}{formatDate(incident.incident_date)}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {incident.is_ongoing && (
            <button onClick={handleResolve} className="btn btn-primary">
              <CheckCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Mark Resolved</span>
            </button>
          )}
          <button onClick={() => setEditing(!editing)} className="btn btn-secondary">
            <Edit2 className="w-4 h-4" />
          </button>
          <button onClick={handleDelete} className="btn bg-red-100 text-red-700 hover:bg-red-200">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${incident.is_ongoing ? 'bg-orange-100' : 'bg-green-100'}`}>
          {incident.is_ongoing ? (
            <Clock className="w-5 h-5 text-orange-600" />
          ) : (
            <CheckCircle className="w-5 h-5 text-green-600" />
          )}
        </div>
        <span className={`badge ${incident.is_ongoing ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
          {incident.is_ongoing ? 'Ongoing' : 'Resolved'}
        </span>
        <span className="badge bg-stone-100 text-stone-600">
          {incidentTypeLabels[incident.incident_type] || incident.incident_type}
        </span>
        {incident.severity && (
          <span className={`badge ${severityColors[incident.severity]}`}>
            {incident.severity}
          </span>
        )}
        {incident.vet_called && (
          <span className="badge bg-blue-100 text-blue-700">
            <AlertCircle className="w-3 h-3 mr-1" />
            Vet called
          </span>
        )}
      </div>

      {/* Details */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Details</h2>
          <dl className="space-y-3">
            {incident.body_location && (
              <div>
                <dt className="text-sm text-stone-500">Body Location</dt>
                <dd className="text-stone-800">{incident.body_location}</dd>
              </div>
            )}
            {incident.description && (
              <div>
                <dt className="text-sm text-stone-500">Description</dt>
                <dd className="text-stone-800 whitespace-pre-wrap">{incident.description}</dd>
              </div>
            )}
            {incident.resolved_date && (
              <div>
                <dt className="text-sm text-stone-500">Resolved Date</dt>
                <dd className="text-stone-800">{formatDate(incident.resolved_date)}</dd>
              </div>
            )}
            {incident.outcome && (
              <div>
                <dt className="text-sm text-stone-500">Outcome</dt>
                <dd className="text-stone-800 capitalize">{incident.outcome}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Treatment</h2>
          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="label">Treatment Applied</label>
                <textarea
                  value={editData.treatment || ''}
                  onChange={(e) => setEditData({ ...editData, treatment: e.target.value || null })}
                  className="input min-h-[100px]"
                  rows={4}
                />
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea
                  value={editData.notes || ''}
                  onChange={(e) => setEditData({ ...editData, notes: e.target.value || null })}
                  className="input min-h-[80px]"
                  rows={3}
                />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button onClick={handleSaveEdit} className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {incident.treatment ? (
                <p className="text-stone-800 whitespace-pre-wrap">{incident.treatment}</p>
              ) : (
                <p className="text-stone-400 italic">No treatment recorded</p>
              )}
              {incident.notes && (
                <div className="pt-3 border-t border-stone-100">
                  <dt className="text-sm text-stone-500 mb-1">Notes</dt>
                  <dd className="text-stone-800 whitespace-pre-wrap">{incident.notes}</dd>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
