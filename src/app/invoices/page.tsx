'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, FileText, Filter } from 'lucide-react';
import { getInvoices } from '@/lib/api';
import type { InvoiceWithOwner, InvoiceStatus } from '@/lib/types';
import { formatDate, formatCurrency } from '@/lib/utils';

const statusColors: Record<InvoiceStatus, string> = {
  draft: 'bg-stone-100 text-stone-600',
  sent: 'bg-blue-100 text-blue-700',
  paid: 'bg-green-100 text-green-700',
  overdue: 'bg-red-100 text-red-700',
  cancelled: 'bg-stone-100 text-stone-500',
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceWithOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getInvoices();
        setInvoices(data);
      } catch (err) {
        console.error('Failed to load invoices:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredInvoices = invoices.filter((inv) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'unpaid') return inv.status === 'sent' || inv.status === 'overdue';
    return inv.status === statusFilter;
  });

  const totalUnpaid = invoices
    .filter((i) => i.status === 'sent' || i.status === 'overdue')
    .reduce((sum, i) => sum + i.total, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Invoices</h1>
          <p className="page-description">
            {formatCurrency(totalUnpaid)} outstanding
          </p>
        </div>
        <Link href="/invoices/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Create Invoice
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {[
          { value: 'all', label: 'All' },
          { value: 'unpaid', label: 'Unpaid' },
          { value: 'draft', label: 'Draft' },
          { value: 'sent', label: 'Sent' },
          { value: 'paid', label: 'Paid' },
          { value: 'overdue', label: 'Overdue' },
        ].map((filter) => (
          <button
            key={filter.value}
            onClick={() => setStatusFilter(filter.value)}
            className={`btn btn-sm ${
              statusFilter === filter.value ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Invoices List */}
      {loading ? (
        <div className="card p-8 text-center text-stone-500">Loading...</div>
      ) : filteredInvoices.length === 0 ? (
        <div className="card empty-state">
          <FileText className="empty-state-icon" />
          <h3 className="empty-state-title">No invoices found</h3>
          <p className="empty-state-description">
            {statusFilter !== 'all' ? 'Try a different filter' : 'Create your first invoice'}
          </p>
          {statusFilter === 'all' && (
            <Link href="/invoices/new" className="btn btn-primary mt-4">
              <Plus className="w-4 h-4" />
              Create Invoice
            </Link>
          )}
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Owner</th>
                  <th>Date</th>
                  <th>Period</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>
                      <Link
                        href={`/invoices/${invoice.id}`}
                        className="font-medium text-stone-800 hover:underline"
                      >
                        {invoice.invoice_number}
                      </Link>
                    </td>
                    <td>
                      {invoice.owner_name ? (
                        <Link
                          href={`/owners/${invoice.owner_id}`}
                          className="text-stone-800 hover:underline"
                        >
                          {invoice.owner_name}
                        </Link>
                      ) : (
                        <span className="text-stone-400">No owner</span>
                      )}
                    </td>
                    <td className="text-stone-600">{formatDate(invoice.invoice_date)}</td>
                    <td className="text-stone-600">
                      {invoice.period_start && invoice.period_end
                        ? `${formatDate(invoice.period_start)} - ${formatDate(invoice.period_end)}`
                        : '-'}
                    </td>
                    <td className="font-medium text-stone-800">{formatCurrency(invoice.total)}</td>
                    <td>
                      <span
                        className={`badge capitalize ${statusColors[invoice.status]}`}
                      >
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
        </div>
      )}
    </div>
  );
}
