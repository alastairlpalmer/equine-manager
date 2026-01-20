'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getStable } from '@/lib/api';
import type { Stable } from '@/lib/types';
import { StableForm } from '@/components/stables/StableForm';

export default function EditStablePage() {
  const params = useParams();
  const id = params.id as string;
  const [stable, setStable] = useState<Stable | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getStable(id);
        setStable(data);
      } catch (err) {
        console.error('Failed to load stable:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-stone-500">Loading...</div>
      </div>
    );
  }

  if (!stable) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-lg font-semibold text-stone-800">Stable not found</h2>
        <Link href="/stables" className="btn btn-primary mt-4">
          Back to Stables
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/stables/${id}`} className="btn btn-ghost p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="page-header mb-0">
          <h1 className="page-title">Edit {stable.name}</h1>
          <p className="page-description">Update stable details</p>
        </div>
      </div>

      <StableForm stable={stable} />
    </div>
  );
}
