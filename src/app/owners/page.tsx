'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Users } from 'lucide-react';
import { getOwners, getLivestockByOwner } from '@/lib/api';
import type { Owner } from '@/lib/types';

interface OwnerWithCount extends Owner {
  livestock_count: number;
}

export default function OwnersPage() {
  const [owners, setOwners] = useState<OwnerWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const ownersData = await getOwners();
        // Get livestock count for each owner
        const ownersWithCounts = await Promise.all(
          ownersData.map(async (owner) => {
            const livestock = await getLivestockByOwner(owner.id);
            return { ...owner, livestock_count: livestock.filter((l) => l.is_active).length };
          })
        );
        setOwners(ownersWithCounts);
      } catch (err) {
        console.error('Failed to load owners:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredOwners = owners.filter((owner) => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      owner.name.toLowerCase().includes(searchLower) ||
      owner.email?.toLowerCase().includes(searchLower) ||
      owner.phone?.includes(search)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Owners</h1>
          <p className="page-description">{owners.length} owners registered</p>
        </div>
        <Link href="/owners/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Add Owner
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input pl-10"
        />
      </div>

      {/* Owners List */}
      {loading ? (
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      ) : filteredOwners.length === 0 ? (
        <div className="card empty-state">
          <Users className="empty-state-icon" />
          <h3 className="empty-state-title">No owners found</h3>
          <p className="empty-state-description">
            {search ? 'Try a different search term' : 'Add your first owner to get started'}
          </p>
          {!search && (
            <Link href="/owners/new" className="btn btn-primary mt-4">
              <Plus className="w-4 h-4" />
              Add Owner
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredOwners.map((owner) => (
            <Link
              key={owner.id}
              href={`/owners/${owner.id}`}
              className="card p-5 hover:border-stone-300 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-stone-800">{owner.name}</h3>
                  {owner.email && <p className="text-sm text-stone-500">{owner.email}</p>}
                  {owner.phone && <p className="text-sm text-stone-500">{owner.phone}</p>}
                </div>
                <span className="badge bg-stone-100 text-stone-600">
                  {owner.livestock_count} animal{owner.livestock_count !== 1 ? 's' : ''}
                </span>
              </div>
              {owner.payment_terms && (
                <p className="text-sm text-stone-500 mt-3">Terms: {owner.payment_terms}</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
