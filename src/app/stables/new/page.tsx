'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { StableForm } from '@/components/stables/StableForm';

export default function NewStablePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/stables" className="btn btn-ghost p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="page-header mb-0">
          <h1 className="page-title">Add New Stable</h1>
          <p className="page-description">Register a new stable</p>
        </div>
      </div>

      <StableForm />
    </div>
  );
}
