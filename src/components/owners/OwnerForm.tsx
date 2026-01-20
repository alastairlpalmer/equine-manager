'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createOwner, updateOwner } from '@/lib/api';
import type { Owner, CreateOwner } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';

interface OwnerFormProps {
  owner?: Owner;
}

export function OwnerForm({ owner }: OwnerFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<Partial<CreateOwner>>({
    name: owner?.name || '',
    email: owner?.email || '',
    phone: owner?.phone || '',
    address: owner?.address || '',
    payment_terms: owner?.payment_terms || '',
    notes: owner?.notes || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      showToast('Name is required', 'error');
      return;
    }

    setLoading(true);
    try {
      if (owner) {
        await updateOwner(owner.id, formData);
        showToast('Owner updated successfully', 'success');
        router.push(`/owners/${owner.id}`);
      } else {
        const created = await createOwner(formData as CreateOwner);
        showToast('Owner added successfully', 'success');
        router.push(`/owners/${created.id}`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Contact Information</h2>
        </div>
        <div className="card-body space-y-4">
          <div>
            <label className="label">Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input"
                placeholder="owner@example.com"
              />
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="input"
                placeholder="+44 7700 900000"
              />
            </div>
          </div>
          <div>
            <label className="label">Address</label>
            <textarea
              value={formData.address || ''}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="input min-h-[80px]"
              placeholder="Full address..."
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Billing</h2>
        </div>
        <div className="card-body space-y-4">
          <div>
            <label className="label">Payment Terms</label>
            <input
              type="text"
              value={formData.payment_terms || ''}
              onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
              className="input"
              placeholder="e.g., Net 30, Due on receipt"
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Notes</h2>
        </div>
        <div className="card-body">
          <textarea
            value={formData.notes || ''}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="input min-h-[100px]"
            placeholder="Any additional notes about this owner..."
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="btn btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Saving...' : owner ? 'Save Changes' : 'Add Owner'}
        </button>
      </div>
    </form>
  );
}
