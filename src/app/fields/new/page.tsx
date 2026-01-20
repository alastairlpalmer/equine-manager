'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { FieldForm } from '@/components/fields/FieldForm';

export default function NewFieldPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/fields" className="btn btn-ghost p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="page-header mb-0">
          <h1 className="page-title">Add New Field</h1>
          <p className="page-description">Register a new grazing field</p>
        </div>
      </div>

      <FieldForm />
    </div>
  );
}
