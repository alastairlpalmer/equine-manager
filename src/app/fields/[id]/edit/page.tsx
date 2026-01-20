'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getField } from '@/lib/api';
import type { Field } from '@/lib/types';
import { FieldForm } from '@/components/fields/FieldForm';

export default function EditFieldPage() {
  const params = useParams();
  const id = params.id as string;
  const [field, setField] = useState<Field | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getField(id);
        setField(data);
      } catch (err) {
        console.error('Failed to load field:', err);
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

  if (!field) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-lg font-semibold text-stone-800">Field not found</h2>
        <Link href="/fields" className="btn btn-primary mt-4">
          Back to Fields
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/fields/${id}`} className="btn btn-ghost p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="page-header mb-0">
          <h1 className="page-title">Edit {field.name}</h1>
          <p className="page-description">Update field details</p>
        </div>
      </div>

      <FieldForm field={field} />
    </div>
  );
}
