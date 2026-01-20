'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Trash2,
  Plus,
  Check,
  Send,
  Printer,
} from 'lucide-react';
import {
  getInvoice,
  getInvoiceLineItems,
  updateInvoice,
  deleteInvoice,
  addLineItem,
  deleteLineItem,
  recalculateInvoiceTotals,
  getLivestockByOwner,
} from '@/lib/api';
import type { InvoiceWithOwner, InvoiceLineItem, LivestockDetails, InvoiceStatus } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [invoice, setInvoice] = useState<InvoiceWithOwner | null>(null);
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([]);
  const [ownerLivestock, setOwnerLivestock] = useState<LivestockDetails[]>([]);
  const [loading, setLoading] = useState(true);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAddLineModal, setShowAddLineModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [lineForm, setLineForm] = useState({
    livestock_id: '',
    description: '',
    quantity: 1,
    unit_price: 0,
    line_type: 'additional' as 'location' | 'additional' | 'other',
  });

  useEffect(() => {
    loadData();
  }, [id]);

  async function loadData() {
    try {
      const [inv, items] = await Promise.all([
        getInvoice(id),
        getInvoiceLineItems(id),
      ]);
      setInvoice(inv);
      setLineItems(items);

      if (inv?.owner_id) {
        const livestock = await getLivestockByOwner(inv.owner_id);
        setOwnerLivestock(livestock);
      }
    } catch (err) {
      showToast('Failed to load invoice', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleStatusChange = async (status: InvoiceStatus) => {
    if (!invoice) return;
    try {
      const updated = await updateInvoice(id, { status });
      setInvoice({ ...invoice, ...updated });
      showToast(`Invoice marked as ${status}`, 'success');
    } catch (err) {
      showToast('Failed to update status', 'error');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteInvoice(id);
      showToast('Invoice deleted', 'success');
      router.push('/invoices');
    } catch (err) {
      showToast('Failed to delete invoice', 'error');
      setDeleting(false);
    }
  };

  const handleAddLine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lineForm.description || lineForm.unit_price <= 0) {
      showToast('Description and price required', 'error');
      return;
    }
    try {
      const total = lineForm.quantity * lineForm.unit_price;
      await addLineItem({
        invoice_id: id,
        livestock_id: lineForm.livestock_id || null,
        description: lineForm.description,
        quantity: lineForm.quantity,
        unit_price: lineForm.unit_price,
        total,
        line_type: lineForm.line_type,
      });
      await recalculateInvoiceTotals(id);
      await loadData();
      setShowAddLineModal(false);
      setLineForm({
        livestock_id: '',
        description: '',
        quantity: 1,
        unit_price: 0,
        line_type: 'additional',
      });
      showToast('Line item added', 'success');
    } catch (err) {
      showToast('Failed to add line item', 'error');
    }
  };

  const handleDeleteLine = async (lineId: string) => {
    try {
      await deleteLineItem(lineId);
      await recalculateInvoiceTotals(id);
      await loadData();
      showToast('Line item removed', 'success');
    } catch (err) {
      showToast('Failed to remove line item', 'error');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'bg-stone-100 text-stone-700',
      sent: 'bg-blue-100 text-blue-700',
      paid: 'bg-green-100 text-green-700',
      overdue: 'bg-red-100 text-red-700',
      cancelled: 'bg-stone-100 text-stone-500',
    };
    return colors[status] || colors.draft;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-stone-500">Loading...</div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-lg font-semibold text-stone-800">Invoice not found</h2>
        <Link href="/invoices" className="btn btn-primary mt-4">
          Back to Invoices
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Link href="/invoices" className="btn btn-ghost p-2">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="page-title">{invoice.invoice_number}</h1>
              <span className={`badge ${getStatusColor(invoice.status)}`}>
                {invoice.status}
              </span>
            </div>
            <p className="page-description">
              {invoice.owner_name || 'No owner'} • {formatDate(invoice.invoice_date)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {invoice.status === 'draft' && (
            <button
              onClick={() => handleStatusChange('sent')}
              className="btn btn-primary"
            >
              <Send className="w-4 h-4" />
              Mark Sent
            </button>
          )}
          {invoice.status === 'sent' && (
            <button
              onClick={() => handleStatusChange('paid')}
              className="btn btn-primary"
            >
              <Check className="w-4 h-4" />
              Mark Paid
            </button>
          )}
          <button onClick={() => window.print()} className="btn btn-secondary">
            <Printer className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="btn btn-ghost text-red-600"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Invoice Details */}
        <div className="md:col-span-2 space-y-6">
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <h2 className="font-semibold text-stone-800">Line Items</h2>
              {invoice.status === 'draft' && (
                <button
                  onClick={() => setShowAddLineModal(true)}
                  className="btn btn-primary btn-sm"
                >
                  <Plus className="w-4 h-4" />
                  Add Item
                </button>
              )}
            </div>
            {lineItems.length === 0 ? (
              <div className="card-body text-center text-stone-500">
                No line items yet
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th className="text-right">Qty</th>
                      <th className="text-right">Unit Price</th>
                      <th className="text-right">Total</th>
                      {invoice.status === 'draft' && <th></th>}
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="font-medium text-stone-800">
                            {item.description}
                          </div>
                          {item.livestock_id && (
                            <div className="text-xs text-stone-500">
                              {(item as any).livestock_name}
                            </div>
                          )}
                        </td>
                        <td className="text-right">{item.quantity}</td>
                        <td className="text-right">{formatCurrency(item.unit_price)}</td>
                        <td className="text-right font-medium">
                          {formatCurrency(item.total)}
                        </td>
                        {invoice.status === 'draft' && (
                          <td className="text-right">
                            <button
                              onClick={() => handleDeleteLine(item.id)}
                              className="btn btn-ghost btn-sm text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h2 className="font-semibold text-stone-800">Summary</h2>
            </div>
            <div className="card-body space-y-3">
              <div className="flex justify-between">
                <span className="text-stone-500">Subtotal</span>
                <span className="text-stone-800">{formatCurrency(invoice.subtotal)}</span>
              </div>
              {invoice.tax_rate > 0 && (
                <div className="flex justify-between">
                  <span className="text-stone-500">Tax ({invoice.tax_rate}%)</span>
                  <span className="text-stone-800">{formatCurrency(invoice.tax_amount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-stone-200">
                <span className="font-semibold text-stone-800">Total</span>
                <span className="text-xl font-bold text-stone-800">
                  {formatCurrency(invoice.total)}
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="font-semibold text-stone-800">Details</h2>
            </div>
            <div className="card-body space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Invoice Date</span>
                <span className="text-stone-800">{formatDate(invoice.invoice_date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Due Date</span>
                <span className="text-stone-800">{formatDate(invoice.due_date)}</span>
              </div>
              {invoice.period_start && (
                <div className="flex justify-between">
                  <span className="text-stone-500">Period</span>
                  <span className="text-stone-800">
                    {formatDate(invoice.period_start)} - {formatDate(invoice.period_end)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {invoice.notes && (
            <div className="card">
              <div className="card-header">
                <h2 className="font-semibold text-stone-800">Notes</h2>
              </div>
              <div className="card-body">
                <p className="text-sm text-stone-600 whitespace-pre-wrap">{invoice.notes}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Invoice"
        message={`Are you sure you want to delete invoice ${invoice.invoice_number}? This cannot be undone.`}
        confirmText="Delete"
        isDestructive
        isLoading={deleting}
      />

      {/* Add Line Item Modal */}
      <Modal
        isOpen={showAddLineModal}
        onClose={() => setShowAddLineModal(false)}
        title="Add Line Item"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowAddLineModal(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleAddLine}>
              Add
            </button>
          </>
        }
      >
        <form onSubmit={handleAddLine} className="space-y-4">
          {ownerLivestock.length > 0 && (
            <div>
              <label className="label">Animal (optional)</label>
              <select
                value={lineForm.livestock_id}
                onChange={(e) => setLineForm({ ...lineForm, livestock_id: e.target.value })}
                className="input"
              >
                <option value="">General charge</option>
                {ownerLivestock.map((animal) => (
                  <option key={animal.id} value={animal.id}>
                    {animal.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="label">Description *</label>
            <input
              type="text"
              value={lineForm.description}
              onChange={(e) => setLineForm({ ...lineForm, description: e.target.value })}
              className="input"
              placeholder="e.g., Field livery - Week 1"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Quantity</label>
              <input
                type="number"
                min="1"
                value={lineForm.quantity}
                onChange={(e) => setLineForm({ ...lineForm, quantity: parseInt(e.target.value) || 1 })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Unit Price (£) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={lineForm.unit_price || ''}
                onChange={(e) => setLineForm({ ...lineForm, unit_price: parseFloat(e.target.value) || 0 })}
                className="input"
                required
              />
            </div>
          </div>
          <div>
            <label className="label">Type</label>
            <select
              value={lineForm.line_type}
              onChange={(e) => setLineForm({ ...lineForm, line_type: e.target.value as any })}
              className="input"
            >
              <option value="location">Location/Livery</option>
              <option value="additional">Additional Charge</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="pt-2 border-t border-stone-100">
            <div className="flex justify-between text-sm">
              <span className="text-stone-500">Line total:</span>
              <span className="font-medium text-stone-800">
                {formatCurrency(lineForm.quantity * lineForm.unit_price)}
              </span>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
