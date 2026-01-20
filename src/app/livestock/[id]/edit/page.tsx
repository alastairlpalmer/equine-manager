'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getLivestockById } from '@/lib/api';
import type { LivestockDetails } from '@/lib/types';
import { LivestockForm } from '@/components/livestock/LivestockForm';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export default function EditLivestockPage() {
  const params = useParams();
  const id = params.id as string;
  const [livestock, setLivestock] = useState<LivestockDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getLivestockById(id);
        setLivestock(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-stone-500">Loading...</div>
      </div>
    );
  }

  if (!livestock) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-lg font-semibold text-stone-800">Animal not found</h2>
        <Link href="/livestock" className="btn btn-primary mt-4">
          Back to Livestock
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[
        { label: 'Livestock', href: '/livestock' },
        { label: livestock.name, href: `/livestock/${id}` },
        { label: 'Edit' }
      ]} />

      <div>
        <h1 className="page-title">Edit {livestock.name}</h1>
        <p className="page-description">Update animal information</p>
      </div>

      <LivestockForm livestock={livestock} />
    </div>
  );
}
