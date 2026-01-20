'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Trash2, Calculator, RefreshCw } from 'lucide-react';
import {
  getOwners,
  getLivestockByOwner,
  getUnbilledLocationHistory,
  createInvoice,
  addLineItem,
  recalculateInvoiceTotals,
} from '@/lib/api';
import type { Owner, LivestockDetails } from '@/lib/types';
import { formatCurrency, toInputDate, daysBetween, calculateBillingAmount } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';

interface LineItem {
  id: string;
  livestock_id: string | null;
  livestock_name: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
  line_type: 'location' | 'additional' | 'other';
}

function NewInvoiceForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [owners, setOwners] = useState<Owner[]>([]);
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>(searchParams.get('owner') || '');
  const [livestock, setLivestock] = useState<LivestockDetails[]>([]);
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);

  const today = new Date();
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  const [periodStart, setPeriodStart] = useState(toInputDate(firstOfMonth.toISOString()));
  const [periodEnd, setPeriodEnd] = useState(toInputDate(lastOfMonth.toISOString()));

  const [invoiceDate, setInvoiceDate] = useState(toInputDate(today.toISOString()));
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [taxRate, setTaxRate] = useState(0);

  const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);
  const taxAmount = subtotal * (taxRate / 100);
  const total = subtotal + taxAmount;

  useEffect(() => {
    async function loadOwners() {
      const data = await getOwners();
      setOwners(data);
    }
    loadOwners();
  }, []);

  useEffect(() => {
    async function loadLivestock() {
      if (!selectedOwnerId) {
        setLivestock([]);
        return;
      }
      const data = await getLivestockByOwner(selectedOwnerId);
      setLivestock(data.filter((l) => l.is_active));

      const owner = owners.find((o) => o.id === selectedOwnerId);
      if (owner?.payment_terms) {
        const match = owner.payment_terms.match(/(\d+)/);
        if (match) {
          const days = parseInt(match[1]);
          const due = new Date(invoiceDate);
          due.setDate(due.getDate() + days);
          setDueDate(toInputDate(due.toISOString()));
        }
      }
    }
    loadLivestock();
  }, [selectedOwnerId, owners, invoiceDate]);

  const calculateCharges = async () => {
    if (!selectedOwnerId || !periodStart || !periodEnd) {
      showToast('Select an owner and billing period', 'error');
      return;
    }

    setCalculating(true);
    try {
      const newLineItems: LineItem[] = [];

      for (const animal of livestock) {
        const history = await getUnbilledLocationHistory(animal.id, periodStart, periodEnd);

        for (const loc of history) {
          const endDate = loc.departure_date || periodEnd;
          const startDate = loc.arrival_date < periodStart ? periodStart : loc.arrival_date;
          const days = daysBetween(startDate, endDate);

          if (days <= 0) continue;

          const isField = loc.location_type === 'field';
          const weeklyRate = isField ? animal.field_rate_weekly : animal.stable_rate_weekly;
          const dailyRate = isField ? animal.field_rate_daily : animal.stable_rate_daily;

          const { amount, breakdown } = calculateBillingAmount(days, dailyRate, weeklyRate, 'weekly');

          if (amount > 0) {
            const locationName = loc.field_name || loc.stable_name || 'Unknown';
            newLineItems.push({
              id: `calc-${Date.now()}-${Math.random()}`,
              livestock_id: animal.id,
              livestock_name: animal.name,
              description: `${animal.name} - ${isField ? 'Field' : 'Stable'}: ${locationName} (${breakdown})`,
              quantity: 1,
              unit_price: amount,
              total: amount,
              line_type: 'location',
            });
          }
        }
      }

      setLineItems(newLineItems);
      showToast(`Calculated ${newLineItems.length} line items`, 'success');
    } catch (err) {
      showToast('Failed to calculate charges', 'error');
    } finally {
      setCalculating(false);
    }
  };

  const addManualLineItem = () => {
    setLineItems([
      ...lineItems,
      {
        id: `manual-${Date.now()}`,
        livestock_id: null,
        livestock_name: '',
        description: '',
        quantity: 1,
        unit_price: 0,
        total: 0,
        line_type: 'additional',
      },
    ]);
  };

  const updateLineItem = (id: string, updates: Partial<LineItem>) => {
    setLineItems((items) =>
      items.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, ...updates };
        if ('quantity' in updates || 'unit_price' in updates) {
          updated.total = updated.quantity * updated.unit_price;
        }
        return updated;
      })
    );
  };

  const removeLineItem = (id: string) => {
    setLineItems((items) => items.filter((item) => item.id !== id));
  };

  const handleSubmit = async () => {
    if (!selectedOwnerId) {
      showToast('Select an owner', 'error');
      return;
    }
    if (lineItems.length === 0) {
      showToast('Add at least one line item', 'error');
      return;
    }

    setLoading(true);
    try {
      const invoice = await createInvoice({
        owner_id: selectedOwnerId,
        invoice_date: invoiceDate,
        due_date: dueDate || null,
        period_start: periodStart || null,
        period_end: periodEnd || null,
        subtotal,
        tax_rate: taxRate,
        tax_amount: taxAmount,
        total,
        status: 'draft',
        notes: notes || null,
      });

      for (const item of lineItems) {
        await addLineItem({
          invoice_id: invoice.id,
          livestock_id: item.livestock_id,
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total: item.total,
          line_type: item.line_type,
        });
      }

      await recalculateInvoiceTotals(invoice.id);

      showToast('Invoice created', 'success');
      router.push(`/invoices/${invoice.id}`);
    } catch (err) {
      showToast('Failed to create invoice', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/invoices" className="btn btn-ghost p-2">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="page-header mb-0">
          <h1 className="page-title">Create Invoice</h1>
          <p className="page-description">Generate an invoice for an owner</p>
        </div>
      </div>

      {/* Invoice Details */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Invoice Details</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="label">Owner *</label>
              <select
                value={selectedOwnerId}
                onChange={(e) => setSelectedOwnerId(e.target.value)}
                className="input"
                required
              >
                <option value="">Select an owner...</option>
                {owners.map((owner) => (
                  <option key={owner.id} value={owner.id}>
                    {owner.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Invoice Date</label>
              <input
                type="date"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="label">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="label">Tax Rate (%)</label>
              <input
                type="number"
                step="0.01"
                value={taxRate}
                onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                className="input"
                placeholder="0"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Billing Period */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Billing Period</h2>
          <p className="text-sm text-stone-500">Calculate charges based on location history</p>
        </div>
        <div className="card-body space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Period Start</label>
              <input
                type="date"
                value={periodStart}
                onChange={(e) => setPeriodStart(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="label">Period End</label>
              <input
                type="date"
                value={periodEnd}
                onChange={(e) => setPeriodEnd(e.target.value)}
                className="input"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={calculateCharges}
                disabled={!selectedOwnerId || calculating}
                className="btn btn-secondary w-full"
              >
                {calculating ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Calculator className="w-4 h-4" />
                )}
                {calculating ? 'Calculating...' : 'Calculate Charges'}
              </button>
            </div>
          </div>
          {selectedOwnerId && livestock.length > 0 && (
            <p className="text-sm text-stone-500">
              {livestock.length} active animal{livestock.length !== 1 ? 's' : ''} for this owner
            </p>
          )}
        </div>
      </div>

      {/* Line Items */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="font-semibold text-stone-800">Line Items</h2>
          <button onClick={addManualLineItem} className="btn btn-ghost btn-sm">
            <Plus className="w-4 h-4" />
            Add Manual Charge
          </button>
        </div>
        {lineItems.length === 0 ? (
          <div className="card-body text-center text-stone-500">
            No line items. Calculate charges or add manual items.
          </div>
        ) : (
          <div className="card-body p-0">
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th className="w-1/2">Description</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.map((item) => (
                    <tr key={item.id}>
                      <td>
                        {item.line_type === 'location' ? (
                          <span className="text-stone-800">{item.description}</span>
                        ) : (
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) => updateLineItem(item.id, { description: e.target.value })}
                            className="input"
                            placeholder="Description"
                          />
                        )}
                      </td>
                      <td className="w-20">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            updateLineItem(item.id, { quantity: parseInt(e.target.value) || 1 })
                          }
                          className="input text-center"
                        />
                      </td>
                      <td className="w-28">
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">£</span>
                          <input
                            type="number"
                            step="0.01"
                            value={item.unit_price}
                            onChange={(e) =>
                              updateLineItem(item.id, { unit_price: parseFloat(e.target.value) || 0 })
                            }
                            className="input pl-7"
                          />
                        </div>
                      </td>
                      <td className="font-medium text-stone-800">{formatCurrency(item.total)}</td>
                      <td>
                        <button
                          onClick={() => removeLineItem(item.id)}
                          className="btn btn-ghost btn-sm text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Totals */}
      <div className="card">
        <div className="card-body">
          <div className="max-w-xs ml-auto space-y-2">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            {taxRate > 0 && (
              <div className="flex justify-between text-stone-600">
                <span>Tax ({taxRate}%)</span>
                <span>{formatCurrency(taxAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-stone-800 pt-2 border-t border-stone-200">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Notes</h2>
        </div>
        <div className="card-body">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="input min-h-[80px]"
            placeholder="Invoice notes (visible to client)..."
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <Link href="/invoices" className="btn btn-secondary">
          Cancel
        </Link>
        <button onClick={handleSubmit} disabled={loading} className="btn btn-primary">
          {loading ? 'Creating...' : 'Create Invoice'}
        </button>
      </div>
    </div>
  );
}

function NewInvoiceContent() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-stone-500">Loading...</div>}>
      <NewInvoiceForm />
    </Suspense>
  );
}

export default function NewInvoicePage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <NewInvoiceContent />
    </Suspense>
  );
}
