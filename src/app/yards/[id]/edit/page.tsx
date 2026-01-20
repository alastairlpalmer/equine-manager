'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getLocation, updateLocation, deleteLocation } from '@/lib/api';
import type { Location, UpdateLocation } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';

export default function EditYardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<UpdateLocation>({
    name: '',
    address: null,
    phone: null,
    notes: null,
    is_active: true,
  });

  useEffect(() => {
    async function loadLocation() {
      try {
        const data = await getLocation(id);
        if (data) {
          setFormData({
            name: data.name,
            address: data.address,
            phone: data.phone,
            notes: data.notes,
            is_active: data.is_active,
          });
        } else {
          showToast('Yard not found', 'error');
          router.push('/yards');
        }
      } catch (err) {
        showToast('Failed to load yard', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadLocation();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name?.trim()) {
      showToast('Please enter a yard name', 'error');
      return;
    }
    
    setSaving(true);
    try {
      await updateLocation(id, formData);
      showToast('Yard updated', 'success');
      router.push('/yards');
    } catch (err) {
      showToast('Failed to update yard', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this yard?')) return;
    
    try {
      await deleteLocation(id);
      showToast('Yard deleted', 'success');
      router.push('/yards');
    } catch (err) {
      showToast('Failed to delete yard', 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/yards" className="btn btn-secondary p-2">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="page-title">Edit Yard</h1>
          </div>
        </div>
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/yards" className="btn btn-secondary p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="page-title">Edit Yard</h1>
          <p className="page-description">Update yard details</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 max-w-2xl">
        <div className="space-y-6">
          <div>
            <label className="label">
              Yard Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input"
              required
            />
          </div>

          <div>
            <label className="label">Address</label>
            <textarea
              value={formData.address || ''}
              onChange={(e) => setFormData({ ...formData, address: e.target.value || null })}
              className="input min-h-[80px]"
              rows={3}
            />
          </div>

          <div>
            <label className="label">Phone</label>
            <input
              type="tel"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value || null })}
              className="input"
            />
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value || null })}
              className="input min-h-[100px]"
              rows={4}
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-4 h-4 text-stone-600 rounded border-stone-300"
            />
            <label htmlFor="is_active" className="text-sm text-stone-700">
              Active yard
            </label>
          </div>
        </div>

        <div className="flex gap-3 mt-8 pt-6 border-t border-stone-200">
          <button
            type="button"
            onClick={handleDelete}
            className="btn bg-red-100 text-red-700 hover:bg-red-200"
          >
            Delete
          </button>
          <div className="flex-1"></div>
          <Link href="/yards" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
