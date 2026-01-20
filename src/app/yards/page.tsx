'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Building2, MapPin, Phone, Edit2, Trash2 } from 'lucide-react';
import { getLocations, deleteLocation } from '@/lib/api';
import type { Location } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';

export default function YardsPage() {
  const { showToast } = useToast();
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLocations();
  }, []);

  async function loadLocations() {
    try {
      const data = await getLocations(false); // Include inactive
      setLocations(data);
    } catch (err) {
      showToast('Failed to load yards', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    
    try {
      await deleteLocation(id);
      showToast('Yard deleted', 'success');
      loadLocations();
    } catch (err) {
      showToast('Failed to delete yard', 'error');
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Yards</h1>
            <p className="page-description">Manage your yard locations</p>
          </div>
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
          <h1 className="page-title">Yards</h1>
          <p className="page-description">
            Manage your yard locations ({locations.length} total)
          </p>
        </div>
        <Link href="/yards/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Add Yard
        </Link>
      </div>

      {/* Yards Grid */}
      {locations.length === 0 ? (
        <div className="card p-8 text-center">
          <Building2 className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-stone-800 mb-2">No yards yet</h3>
          <p className="text-stone-500 mb-4">
            Add your first yard to start organizing your locations
          </p>
          <Link href="/yards/new" className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Yard
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((location) => (
            <div
              key={location.id}
              className={`card p-5 ${!location.is_active ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-stone-100 rounded-lg">
                    <Building2 className="w-5 h-5 text-stone-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-stone-800">{location.name}</h3>
                    {!location.is_active && (
                      <span className="badge bg-stone-100 text-stone-600 text-xs">
                        Inactive
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <Link
                    href={`/yards/${location.id}/edit`}
                    className="p-1.5 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleDelete(location.id, location.name)}
                    className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {location.address && (
                <div className="flex items-start gap-2 text-sm text-stone-600 mb-2">
                  <MapPin className="w-4 h-4 text-stone-400 flex-shrink-0 mt-0.5" />
                  <span>{location.address}</span>
                </div>
              )}

              {location.phone && (
                <div className="flex items-center gap-2 text-sm text-stone-600 mb-2">
                  <Phone className="w-4 h-4 text-stone-400" />
                  <span>{location.phone}</span>
                </div>
              )}

              {location.notes && (
                <p className="text-sm text-stone-500 mt-3 pt-3 border-t border-stone-100">
                  {location.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
