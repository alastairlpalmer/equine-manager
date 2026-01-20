'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Mail,
  Phone,
  MapPin,
  HopOff,
  FileText,
  Plus,
} from 'lucide-react';
import {
  getOwner,
  getLivestockByOwner,
  getInvoicesByOwner,
  deleteOwner,
} from '@/lib/api';
import type { Owner, LivestockDetails, InvoiceWithOwner } from '@/lib/types';
import { formatDate, formatCurrency } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { OwnerForm } from '@/components/owners/OwnerForm';
import { Modal } from '@/components/ui/Modal';

export default function OwnerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [owner, setOwner] = useState<Owner | null>(null);
  const [livestock, setLivestock] = useState<LivestockDetails[]>([]);
  const [invoices, setInvoices] = useState<InvoiceWithOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  async function loadData() {
    try {
      const [ownerData, livestockData, invoicesData] = await Promise.all([
        getOwner(id),
        getLivestockByOwner(id),
        getInvoicesByOwner(id),
      ]);
      setOwner(ownerData);
      setLivestock(livestockData);
      setInvoices(invoicesData);
    } catch (err) {
      showToast('Failed to load owner details', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteOwner(id);
      showToast('Owner deleted', 'success');
      router.push('/owners');
    } catch (err) {
      showToast('Failed to delete owner', 'error');
      setDeleting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-700';
      case 'sent':
        return 'bg-blue-100 text-blue-700';
      case 'overdue':
        return 'bg-red-100 text-red-700';
      case 'draft':
        return 'bg-stone-100 text-stone-600';
      default:
        return 'bg-stone-100 text-stone-600';
    }
  };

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

  const activeLivestock = livestock.filter((l) => l.is_active);
  const unpaidInvoices = invoices.filter((i) => i.status === 'sent' || i.status === 'overdue');
  const unpaidTotal = unpaidInvoices.reduce((sum, i) => sum + i.total, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Link href="/owners" className="btn btn-ghost p-2">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="page-title">{owner.name}</h1>
            {owner.payment_terms && (
              <p className="page-description">Payment terms: {owner.payment_terms}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/invoices/new?owner=${owner.id}`} className="btn btn-secondary">
            <FileText className="w-4 h-4" />
            Create Invoice
          </Link>
          <button onClick={() => setShowEditModal(true)} className="btn btn-secondary">
            <Edit className="w-4 h-4" />
            Edit
          </button>
          <button onClick={() => setShowDeleteConfirm(true)} className="btn btn-ghost text-red-600">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="stat-value">{activeLivestock.length}</div>
          <div className="stat-label">Active Animals</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{invoices.length}</div>
          <div className="stat-label">Total Invoices</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{unpaidInvoices.length}</div>
          <div className="stat-label">Unpaid Invoices</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-red-600">{formatCurrency(unpaidTotal)}</div>
          <div className="stat-label">Outstanding</div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Contact Info */}
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-stone-800">Contact Information</h2>
          </div>
          <div className="card-body space-y-3">
            {owner.email && (
              <a
                href={`mailto:${owner.email}`}
                className="flex items-center gap-3 text-stone-600 hover:text-stone-800"
              >
                <Mail className="w-4 h-4 text-stone-400" />
                {owner.email}
              </a>
            )}
            {owner.phone && (
              <a
                href={`tel:${owner.phone}`}
                className="flex items-center gap-3 text-stone-600 hover:text-stone-800"
              >
                <Phone className="w-4 h-4 text-stone-400" />
                {owner.phone}
              </a>
            )}
            {owner.address && (
              <div className="flex items-start gap-3 text-stone-600">
                <MapPin className="w-4 h-4 text-stone-400 mt-0.5" />
                <span className="whitespace-pre-wrap">{owner.address}</span>
              </div>
            )}
            {!owner.email && !owner.phone && !owner.address && (
              <p className="text-stone-500">No contact information</p>
            )}
          </div>
        </div>

        {/* Animals */}
        <div className="card md:col-span-2">
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HopOff className="w-4 h-4 text-stone-400" />
              <h2 className="font-semibold text-stone-800">Animals</h2>
            </div>
            <Link href={`/livestock/new?owner=${owner.id}`} className="btn btn-ghost btn-sm">
              <Plus className="w-4 h-4" />
              Add
            </Link>
          </div>
          {livestock.length === 0 ? (
            <div className="card-body text-center text-stone-500">No animals registered</div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {livestock.map((animal) => (
                    <tr key={animal.id}>
                      <td>
                        <Link
                          href={`/livestock/${animal.id}`}
                          className="font-medium text-stone-800 hover:underline"
                        >
                          {animal.name}
                        </Link>
                      </td>
                      <td className="text-stone-600">{animal.animal_type}</td>
                      <td className="text-stone-600">{animal.current_location}</td>
                      <td>
                        <span
                          className={`badge ${
                            animal.is_active
                              ? 'bg-green-100 text-green-700'
                              : 'bg-stone-100 text-stone-500'
                          }`}
                        >
                          {animal.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-stone-400" />
            <h2 className="font-semibold text-stone-800">Invoices</h2>
          </div>
          <Link href={`/invoices/new?owner=${owner.id}`} className="btn btn-ghost btn-sm">
            <Plus className="w-4 h-4" />
            Create Invoice
          </Link>
        </div>
        {invoices.length === 0 ? (
          <div className="card-body text-center text-stone-500">No invoices yet</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Date</th>
                  <th>Period</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {invoices.slice(0, 10).map((invoice) => (
                  <tr key={invoice.id}>
                    <td className="font-medium text-stone-800">{invoice.invoice_number}</td>
                    <td className="text-stone-600">{formatDate(invoice.invoice_date)}</td>
                    <td className="text-stone-600">
                      {invoice.period_start && invoice.period_end
                        ? `${formatDate(invoice.period_start)} - ${formatDate(invoice.period_end)}`
                        : '-'}
                    </td>
                    <td className="font-medium text-stone-800">{formatCurrency(invoice.total)}</td>
                    <td>
                      <span className={`badge capitalize ${getStatusColor(invoice.status)}`}>
                        {invoice.status}
                      </span>
                    </td>
                    <td className="text-right">
                      <Link href={`/invoices/${invoice.id}`} className="btn btn-ghost btn-sm">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Notes */}
      {owner.notes && (
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-stone-800">Notes</h2>
          </div>
          <div className="card-body">
            <p className="text-stone-600 whitespace-pre-wrap">{owner.notes}</p>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Owner"
        message={`Are you sure you want to delete ${owner.name}? Their animals will remain but will have no owner assigned.`}
        confirmText="Delete"
        isDestructive
        isLoading={deleting}
      />

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Owner"
        size="lg"
      >
        <OwnerForm owner={owner} />
      </Modal>
    </div>
  );
}
