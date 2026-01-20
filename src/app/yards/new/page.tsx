'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { createLocation } from '@/lib/api';
import type { CreateLocation } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';

export default function NewYardPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateLocation>({
    name: '',
    address: null,
    phone: null,
    notes: null,
    is_active: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      showToast('Please enter a yard name', 'error');
      return;
    }
    
    setLoading(true);
    try {
      await createLocation(formData);
      showToast('Yard created successfully', 'success');
      router.push('/yards');
    } catch (err) {
      showToast('Failed to create yard', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/yards" className="btn btn-secondary p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="page-title">Add Yard</h1>
          <p className="page-description">Create a new yard location</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="card p-6 max-w-2xl">
        <div className="space-y-6">
          {/* Name */}
          <div>
            <label className="label">
              Yard Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input"
              placeholder="e.g., Main Yard, North Paddocks"
              required
            />
          </div>

          {/* Address */}
          <div>
            <label className="label">Address</label>
            <textarea
              value={formData.address || ''}
              onChange={(e) => setFormData({ ...formData, address: e.target.value || null })}
              className="input min-h-[80px]"
              placeholder="Full address"
              rows={3}
            />
          </div>

          {/* Phone */}
          <div>
            <label className="label">Phone</label>
            <input
              type="tel"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value || null })}
              className="input"
              placeholder="Contact phone number"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="label">Notes</label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value || null })}
              className="input min-h-[100px]"
              placeholder="Any additional information about this yard"
              rows={4}
            />
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-4 h-4 text-stone-600 rounded border-stone-300 focus:ring-stone-500"
            />
            <label htmlFor="is_active" className="text-sm text-stone-700">
              Active yard (visible in dropdowns)
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-8 pt-6 border-t border-stone-200">
          <Link href="/yards" className="btn btn-secondary flex-1">
            Cancel
          </Link>
          <button type="submit" disabled={loading} className="btn btn-primary flex-1">
            {loading ? 'Creating...' : 'Create Yard'}
          </button>
        </div>
      </form>
    </div>
  );
}
