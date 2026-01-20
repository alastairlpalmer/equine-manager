'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LivestockForm } from '@/components/livestock/LivestockForm';

export default function NewLivestockPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/livestock" className="btn btn-ghost p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="page-header mb-0">
          <h1 className="page-title">Add New Animal</h1>
          <p className="page-description">Register a new animal in your system</p>
        </div>
      </div>

      <LivestockForm />
    </div>
  );
}
