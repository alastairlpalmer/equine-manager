'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  HopOff,
  TreeDeciduous,
  Home,
  Users,
  FileText,
  Syringe,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { getDashboardStats, getVaccinationsDue, getInvoices } from '@/lib/api';
import type { DashboardStats, VaccinationDue, InvoiceWithOwner } from '@/lib/types';
import { formatCurrency, formatDate, getVaccinationUrgency } from '@/lib/utils';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [vaccinationsDue, setVaccinationsDue] = useState<VaccinationDue[]>([]);
  const [unpaidInvoices, setUnpaidInvoices] = useState<InvoiceWithOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [statsData, vaccinations, sentInvoices, overdueInvoices] = await Promise.all([
          getDashboardStats(),
          getVaccinationsDue(),
          getInvoices('sent'),
          getInvoices('overdue'),
        ]);
        setStats(statsData);
        setVaccinationsDue(vaccinations.slice(0, 5));
        setUnpaidInvoices([...overdueInvoices, ...sentInvoices].slice(0, 5));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-stone-500">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-8 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-lg font-semibold text-stone-800 mb-2">Failed to load dashboard</h2>
        <p className="text-stone-500">{error}</p>
        <p className="text-sm text-stone-400 mt-4">
          Make sure your Supabase is configured correctly.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-description">Overview of your equine business</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/livestock" className="stat-card hover:border-stone-300 transition-colors">
          <div className="flex items-center justify-between">
            <HopOff className="w-8 h-8 text-stone-400" />
            <TrendingUp className="w-4 h-4 text-green-500" />
          </div>
          <div className="stat-value mt-3">{stats?.activeLivestock || 0}</div>
          <div className="stat-label">Active Livestock</div>
        </Link>

        <Link href="/fields" className="stat-card hover:border-stone-300 transition-colors">
          <div className="flex items-center justify-between">
            <TreeDeciduous className="w-8 h-8 text-stone-400" />
          </div>
          <div className="stat-value mt-3">{stats?.totalFields || 0}</div>
          <div className="stat-label">Fields</div>
        </Link>

        <Link href="/stables" className="stat-card hover:border-stone-300 transition-colors">
          <div className="flex items-center justify-between">
            <Home className="w-8 h-8 text-stone-400" />
          </div>
          <div className="stat-value mt-3">{stats?.totalStables || 0}</div>
          <div className="stat-label">Stables</div>
        </Link>

        <Link href="/owners" className="stat-card hover:border-stone-300 transition-colors">
          <div className="flex items-center justify-between">
            <Users className="w-8 h-8 text-stone-400" />
          </div>
          <div className="stat-value mt-3">{stats?.totalOwners || 0}</div>
          <div className="stat-label">Owners</div>
        </Link>
      </div>

      {/* Alerts Row */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Vaccinations Due */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Syringe className="w-5 h-5 text-stone-400" />
              <h2 className="font-semibold text-stone-800">Vaccinations Due</h2>
            </div>
            {(stats?.vaccinationsDueSoon || 0) > 0 && (
              <span className="badge bg-yellow-100 text-yellow-700">
                {stats?.vaccinationsDueSoon} due
              </span>
            )}
          </div>
          <div className="card-body p-0">
            {vaccinationsDue.length === 0 ? (
              <div className="p-5 text-center text-stone-500">
                No vaccinations due in the next 30 days
              </div>
            ) : (
              <ul className="divide-y divide-stone-100">
                {vaccinationsDue.map((vax) => {
                  const urgency = getVaccinationUrgency(vax.days_until_due);
                  return (
                    <li key={vax.id} className="px-5 py-3 flex items-center justify-between">
                      <div>
                        <Link
                          href={`/livestock/${vax.livestock_id}`}
                          className="font-medium text-stone-800 hover:underline"
                        >
                          {vax.livestock_name}
                        </Link>
                        <p className="text-sm text-stone-500">{vax.vaccination_name}</p>
                      </div>
                      <span className={`badge ${urgency.color}`}>{urgency.label}</span>
                    </li>
                  );
                })}
              </ul>
            )}
            <Link
              href="/vaccinations"
              className="flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-stone-600 border-t border-stone-100 hover:bg-stone-50 transition-colors"
            >
              View all vaccinations
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Unpaid Invoices */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-stone-400" />
              <h2 className="font-semibold text-stone-800">Unpaid Invoices</h2>
            </div>
            {(stats?.unpaidInvoices || 0) > 0 && (
              <span className="badge bg-red-100 text-red-700">
                {formatCurrency(stats?.unpaidTotal || 0)} outstanding
              </span>
            )}
          </div>
          <div className="card-body p-0">
            {unpaidInvoices.length === 0 ? (
              <div className="p-5 text-center text-stone-500">No unpaid invoices</div>
            ) : (
              <ul className="divide-y divide-stone-100">
                {unpaidInvoices.map((invoice) => (
                  <li key={invoice.id} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <Link
                        href={`/invoices/${invoice.id}`}
                        className="font-medium text-stone-800 hover:underline"
                      >
                        {invoice.invoice_number}
                      </Link>
                      <p className="text-sm text-stone-500">{invoice.owner_name || 'No owner'}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-stone-800">
                        {formatCurrency(invoice.total)}
                      </div>
                      <div className="text-xs text-stone-500">
                        Due {formatDate(invoice.due_date)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Link
              href="/invoices"
              className="flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-stone-600 border-t border-stone-100 hover:bg-stone-50 transition-colors"
            >
              View all invoices
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-stone-800">Quick Actions</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link href="/livestock/new" className="btn btn-secondary">
              <HopOff className="w-4 h-4" />
              Add Livestock
            </Link>
            <Link href="/owners/new" className="btn btn-secondary">
              <Users className="w-4 h-4" />
              Add Owner
            </Link>
            <Link href="/invoices/new" className="btn btn-secondary">
              <FileText className="w-4 h-4" />
              Create Invoice
            </Link>
            <Link href="/fields/new" className="btn btn-secondary">
              <TreeDeciduous className="w-4 h-4" />
              Add Field
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
