'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Filter, HopOff } from 'lucide-react';
import { getLivestock } from '@/lib/api';
import type { LivestockDetails } from '@/lib/types';
import { calculateAge } from '@/lib/utils';

export default function LivestockPage() {
  const [livestock, setLivestock] = useState<LivestockDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showActiveOnly, setShowActiveOnly] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getLivestock(showActiveOnly);
        setLivestock(data);
      } catch (err) {
        console.error('Failed to load livestock:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [showActiveOnly]);

  const filteredLivestock = livestock.filter((animal) => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      animal.name.toLowerCase().includes(searchLower) ||
      animal.owner_name?.toLowerCase().includes(searchLower) ||
      animal.breed?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Livestock</h1>
          <p className="page-description">{livestock.length} animals registered</p>
        </div>
        <Link href="/livestock/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Add Animal
        </Link>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search by name, owner, or breed..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
        <button
          onClick={() => setShowActiveOnly(!showActiveOnly)}
          className={`btn ${showActiveOnly ? 'btn-primary' : 'btn-secondary'}`}
        >
          <Filter className="w-4 h-4" />
          {showActiveOnly ? 'Active Only' : 'All Animals'}
        </button>
      </div>

      {/* Livestock List */}
      {loading ? (
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      ) : filteredLivestock.length === 0 ? (
        <div className="card empty-state">
          <HopOff className="empty-state-icon" />
          <h3 className="empty-state-title">No livestock found</h3>
          <p className="empty-state-description">
            {search ? 'Try a different search term' : 'Add your first animal to get started'}
          </p>
          {!search && (
            <Link href="/livestock/new" className="btn btn-primary mt-4">
              <Plus className="w-4 h-4" />
              Add Animal
            </Link>
          )}
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type / Breed</th>
                  <th>Age</th>
                  <th>Owner</th>
                  <th>Location</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredLivestock.map((animal) => (
                  <tr key={animal.id}>
                    <td>
                      <Link
                        href={`/livestock/${animal.id}`}
                        className="font-medium text-stone-800 hover:underline"
                      >
                        {animal.name}
                      </Link>
                      {!animal.is_active && (
                        <span className="ml-2 badge bg-stone-100 text-stone-500">Inactive</span>
                      )}
                    </td>
                    <td>
                      <div className="text-stone-800">{animal.animal_type}</div>
                      {animal.breed && (
                        <div className="text-sm text-stone-500">{animal.breed}</div>
                      )}
                    </td>
                    <td className="text-stone-600">{calculateAge(animal.date_of_birth)}</td>
                    <td>
                      {animal.owner_name ? (
                        <Link
                          href={`/owners/${animal.owner_id}`}
                          className="text-stone-800 hover:underline"
                        >
                          {animal.owner_name}
                        </Link>
                      ) : (
                        <span className="text-stone-400">No owner</span>
                      )}
                    </td>
                    <td>
                      <span className="text-stone-600">{animal.current_location}</span>
                    </td>
                    <td className="text-right">
                      <Link
                        href={`/livestock/${animal.id}`}
                        className="btn btn-ghost btn-sm"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
