'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Users, MapPin, ArrowRight } from 'lucide-react';
import { getHerds } from '@/lib/api';
import type { HerdDetails } from '@/lib/types';

export default function HerdsPage() {
  const [herds, setHerds] = useState<HerdDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getHerds();
        setHerds(data);
      } catch (err) {
        console.error('Failed to load herds:', err);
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
          <h1 className="page-title">Herds</h1>
          <p className="page-description">Manage groups of animals that move together</p>
        </div>
        <Link href="/herds/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Create Herd
        </Link>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      ) : herds.length === 0 ? (
        <div className="card empty-state">
          <Users className="empty-state-icon" />
          <h3 className="empty-state-title">No herds created</h3>
          <p className="empty-state-description">
            Create herds to group animals that graze together. You can then move entire herds between fields with one action.
          </p>
          <Link href="/herds/new" className="btn btn-primary mt-4">
            <Plus className="w-4 h-4" />
            Create Your First Herd
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {herds.map((herd) => (
            <Link
              key={herd.id}
              href={`/herds/${herd.id}`}
              className="card hover:border-stone-300 transition-colors"
            >
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-stone-800 text-lg">{herd.name}</h3>
                    {herd.description && (
                      <p className="text-sm text-stone-500 mt-1">{herd.description}</p>
                    )}
                  </div>
                  <span className="px-3 py-1 text-sm font-bold rounded-full bg-stone-100 text-stone-800">
                    {herd.member_count}
                  </span>
                </div>

                {herd.current_fields && herd.current_fields.length > 0 && (
                  <div className="mt-4 flex items-center gap-2 text-sm text-stone-600">
                    <MapPin className="w-4 h-4" />
                    {herd.current_fields.join(', ')}
                  </div>
                )}

                {herd.member_names && herd.member_names.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-stone-100">
                    <div className="text-xs text-stone-500">
                      {herd.member_names.slice(0, 4).join(', ')}
                      {herd.member_names.length > 4 && ` +${herd.member_names.length - 4} more`}
                    </div>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-stone-100 flex items-center justify-between">
                  <span className="text-sm text-stone-500">
                    {herd.member_count} animal{herd.member_count !== 1 ? 's' : ''}
                  </span>
                  <span className="text-sm font-medium text-stone-600 flex items-center gap-1">
                    Manage <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
