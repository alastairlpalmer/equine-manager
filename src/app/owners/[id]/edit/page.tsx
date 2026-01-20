'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getOwner } from '@/lib/api';
import type { Owner } from '@/lib/types';
import { OwnerForm } from '@/components/owners/OwnerForm';

export default function EditOwnerPage() {
  const params = useParams();
  const id = params.id as string;
  const [owner, setOwner] = useState<Owner | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getOwner(id);
        setOwner(data);
      } catch (err) {
        console.error('Failed to load owner:', err);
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

  if (!owner) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-lg font-semibold text-stone-800">Owner not found</h2>
        <Link href="/owners" className="btn btn-primary mt-4">
          Back to Owners
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/owners/${id}`} className="btn btn-ghost p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="page-header mb-0">
          <h1 className="page-title">Edit {owner.name}</h1>
          <p className="page-description">Update owner details</p>
        </div>
      </div>

      <OwnerForm owner={owner} />
    </div>
  );
}
