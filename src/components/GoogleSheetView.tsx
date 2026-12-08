import React, { useState, useEffect } from 'react';
import { ServiceRequest, CleaningService, PaymentRecord, UserProfile } from '../types';
import { exportToExcel } from '../lib/sheetsExport';
import {
  Download,
  RefreshCw,
  FileSpreadsheet,
  Check,
  ExternalLink,
  Code2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { GoogleSheetSetupModal } from './GoogleSheetSetupModal';
import { getStoredWebhookUrl, sendSyncToGoogleSheet } from '../lib/googleAppsScriptCode';

interface GoogleSheetViewProps {
  requests: ServiceRequest[];
  services: CleaningService[];
  customers: UserProfile[];
  payments: PaymentRecord[];
  onSync: () => Promise<void>;
}

export const GoogleSheetView: React.FC<GoogleSheetViewProps> = ({
  requests,
  services,
  customers,
  payments,
  onSync,
}) => {
  const [activeSheet, setActiveSheet] = useState<
    'requests' | 'services' | 'customers' | 'payments' | 'dashboard'
  >('requests');
  const [syncing, setSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [hasWebhook, setHasWebhook] = useState(false);

  useEffect(() => {
    setHasWebhook(Boolean(getStoredWebhookUrl()));
  }, [setupModalOpen]);

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      await onSync();

      const webhook = getStoredWebhookUrl();
      if (webhook) {
        await sendSyncToGoogleSheet(webhook, {
          requests,
          services,
          customers,
          payments,
        });
      }

      setSyncSuccess(true);
      setTimeout(() => setSyncSuccess(false), 3500);
    } finally {
      setSyncing(false);
    }
  };

  const handleExportExcel = () => {
    exportToExcel({
      requests,
      services,
      customers,
      payments,
    });
  };

  // Metrics for Sheet 5 Dashboard
  const totalRequests = requests.length;
  const totalCompleted = requests.filter((r) => r.requestStatus === 'COMPLETED').length;
  const totalPending = requests.filter((r) => r.requestStatus === 'REQUESTED' || r.requestStatus === 'CONFIRMED').length;
  const totalPaid = requests.filter((r) => r.paymentStatus === 'Paid').length;
  const totalRevenue = requests.reduce((acc, r) => acc + (r.amountPaid || 0), 0);
  const totalOutstanding = requests.reduce((acc, r) => acc + (r.balance || (r.amountDue - r.amountPaid) || 0), 0);

  return (
    <div className="bg-white rounded-2xl border border-[#E5E2D8] overflow-hidden shadow-xs">
      {/* Top Toolbar */}
      <div className="bg-[#FAF9F5] border-b border-[#E5E2D8] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1C1E22] text-white flex items-center justify-center">
            <FileSpreadsheet className="w-5 h-5 text-[#FFD500]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-[#1C1E22]">
                Royal Cleaning Operational Report
              </h3>
              {hasWebhook ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#1C1E22] text-[#FFD500] border border-[#2A2D33]">
                  <CheckCircle2 className="w-3 h-3 text-[#FFD500]" />
                  Google Sheets Webhook Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949]">
                  Google Sheets / Excel Connected
                </span>
              )}
            </div>
            <p className="text-xs text-stone-500">
              Operational monitoring layer synchronized with Firestore & live Google Sheets
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-open-apps-script-setup"
            type="button"
            onClick={() => setSetupModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#FEFCE8] text-xs font-bold text-[#1C1E22] flex items-center gap-1.5 border border-[#F5D949] transition-colors shadow-2xs"
          >
            <Code2 className="w-3.5 h-3.5 text-[#7A6600]" />
            <span>Apps Script & Webhook Setup</span>
          </button>

          <button
            id="btn-sync-sheets"
            onClick={handleManualSync}
            disabled={syncing}
            className="px-3.5 py-2 rounded-xl bg-white border border-stone-300 text-xs font-bold text-[#1C1E22] hover:bg-stone-50 flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#7A6600] ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing...' : syncSuccess ? 'Synchronized!' : 'Trigger Sync'}</span>
          </button>

          <button
            id="btn-export-excel"
            onClick={handleExportExcel}
            className="px-4 py-2 rounded-xl bg-[#1C1E22] text-white text-xs font-bold hover:bg-[#111215] flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#FFD500]" />
            <span>Export Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* Sheet Tabs Bar */}
      <div className="bg-stone-100 border-b border-[#E5E2D8] px-4 flex items-center gap-1 overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setActiveSheet('requests')}
          className={`py-2.5 px-4 border-b-2 transition-colors whitespace-nowrap ${
            activeSheet === 'requests'
              ? 'border-[#F2C900] bg-white text-[#1C1E22] font-bold shadow-xs'
              : 'border-transparent text-stone-600 hover:bg-stone-200'
          }`}
        >
          Sheet 1: Service Requests ({requests.length})
        </button>
        <button
          onClick={() => setActiveSheet('services')}
          className={`py-2.5 px-4 border-b-2 transition-colors whitespace-nowrap ${
            activeSheet === 'services'
              ? 'border-[#F2C900] bg-white text-[#1C1E22] font-bold shadow-xs'
              : 'border-transparent text-stone-600 hover:bg-stone-200'
          }`}
        >
          Sheet 2: Services & Pricing ({services.length})
        </button>
        <button
          onClick={() => setActiveSheet('customers')}
          className={`py-2.5 px-4 border-b-2 transition-colors whitespace-nowrap ${
            activeSheet === 'customers'
              ? 'border-[#F2C900] bg-white text-[#1C1E22] font-bold shadow-xs'
              : 'border-transparent text-stone-600 hover:bg-stone-200'
          }`}
        >
          Sheet 3: Customers ({customers.length})
        </button>
        <button
          onClick={() => setActiveSheet('payments')}
          className={`py-2.5 px-4 border-b-2 transition-colors whitespace-nowrap ${
            activeSheet === 'payments'
              ? 'border-[#F2C900] bg-white text-[#1C1E22] font-bold shadow-xs'
              : 'border-transparent text-stone-600 hover:bg-stone-200'
          }`}
        >
          Sheet 4: Payments ({payments.length})
        </button>
        <button
          onClick={() => setActiveSheet('dashboard')}
          className={`py-2.5 px-4 border-b-2 transition-colors whitespace-nowrap ${
            activeSheet === 'dashboard'
              ? 'border-[#F2C900] bg-white text-[#1C1E22] font-bold shadow-xs'
              : 'border-transparent text-stone-600 hover:bg-stone-200'
          }`}
        >
          Sheet 5: Dashboard Metrics
        </button>
      </div>

      {/* Spreadsheet Content */}
      <div className="p-4 overflow-x-auto max-h-[500px]">
        {/* Sheet 1: Service Requests */}
        {activeSheet === 'requests' && (
          <table className="w-full text-left text-xs border border-stone-300 font-mono border-collapse tabular-nums">
            <thead className="bg-stone-100 text-[#1C1E22] font-bold">
              <tr>
                <th className="p-2 border border-stone-300 w-12 text-center bg-stone-200">#</th>
                <th className="p-2 border border-stone-300">Request ID</th>
                <th className="p-2 border border-stone-300">Customer</th>
                <th className="p-2 border border-stone-300">Service</th>
                <th className="p-2 border border-stone-300">Property Type</th>
                <th className="p-2 border border-stone-300">Date Requested</th>
                <th className="p-2 border border-stone-300">Cleaning Date</th>
                <th className="p-2 border border-stone-300 text-right">Amount Due</th>
                <th className="p-2 border border-stone-300 text-right">Amount Paid</th>
                <th className="p-2 border border-stone-300 text-right">Balance</th>
                <th className="p-2 border border-stone-300">Payment Status</th>
                <th className="p-2 border border-stone-300">Job Status</th>
                <th className="p-2 border border-stone-300">Completed Date</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r, idx) => (
                <tr key={`${r.requestId}-${idx}`} className="hover:bg-[#FEFCE8]">
                  <td className="p-2 border border-stone-300 text-center bg-stone-50 text-stone-400 font-sans">
                    {idx + 1}
                  </td>
                  <td className="p-2 border border-stone-300 font-bold text-[#1C1E22]">
                    {r.requestId}
                  </td>
                  <td className="p-2 border border-stone-300">{r.customerName}</td>
                  <td className="p-2 border border-stone-300">{r.serviceName}</td>
                  <td className="p-2 border border-stone-300">{r.propertyType}</td>
                  <td className="p-2 border border-stone-300">
                    {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="p-2 border border-stone-300">
                    {r.assignedDate || r.preferredDate || '—'}
                  </td>
                  <td className="p-2 border border-stone-300 text-right font-semibold">
                    ₦{Number(r.amountDue || 0).toLocaleString()}
                  </td>
                  <td className="p-2 border border-stone-300 text-right font-semibold text-[#7A6600]">
                    ₦{Number(r.amountPaid || 0).toLocaleString()}
                  </td>
                  <td className="p-2 border border-stone-300 text-right font-semibold">
                    ₦{Number(r.balance ?? (r.amountDue - r.amountPaid) ?? 0).toLocaleString()}
                  </td>
                  <td className="p-2 border border-stone-300">{r.paymentStatus}</td>
                  <td className="p-2 border border-stone-300 font-semibold">{r.requestStatus}</td>
                  <td className="p-2 border border-stone-300">
                    {r.completedDate ? new Date(r.completedDate).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Sheet 2: Services & Pricing */}
        {activeSheet === 'services' && (
          <table className="w-full text-left text-xs border border-stone-300 font-mono border-collapse tabular-nums">
            <thead className="bg-stone-100 text-[#1C1E22] font-bold">
              <tr>
                <th className="p-2 border border-stone-300 w-12 text-center bg-stone-200">#</th>
                <th className="p-2 border border-stone-300">Service ID</th>
                <th className="p-2 border border-stone-300">Service</th>
                <th className="p-2 border border-stone-300">Category</th>
                <th className="p-2 border border-stone-300">Price (NGN)</th>
                <th className="p-2 border border-stone-300">Duration</th>
                <th className="p-2 border border-stone-300">Active</th>
                <th className="p-2 border border-stone-300">Description</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s, idx) => (
                <tr key={`${s.serviceId}-${idx}`} className="hover:bg-[#FEFCE8]">
                  <td className="p-2 border border-stone-300 text-center bg-stone-50 text-stone-400 font-sans">
                    {idx + 1}
                  </td>
                  <td className="p-2 border border-stone-300 text-stone-500">{s.serviceId}</td>
                  <td className="p-2 border border-stone-300 font-bold text-[#1C1E22]">{s.serviceName}</td>
                  <td className="p-2 border border-stone-300">{s.category}</td>
                  <td className="p-2 border border-stone-300 font-bold text-[#7A6600]">₦{s.basePrice.toLocaleString()}</td>
                  <td className="p-2 border border-stone-300">{s.duration}</td>
                  <td className="p-2 border border-stone-300">{s.active ? 'Yes' : 'No'}</td>
                  <td className="p-2 border border-stone-300 text-stone-600 max-w-xs truncate">{s.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Sheet 3: Customers */}
        {activeSheet === 'customers' && (
          <table className="w-full text-left text-xs border border-stone-300 font-mono border-collapse">
            <thead className="bg-stone-100 text-[#1C1E22] font-bold">
              <tr>
                <th className="p-2 border border-stone-300 w-12 text-center bg-stone-200">#</th>
                <th className="p-2 border border-stone-300">Customer ID</th>
                <th className="p-2 border border-stone-300">Customer Name</th>
                <th className="p-2 border border-stone-300">Email</th>
                <th className="p-2 border border-stone-300">Phone</th>
                <th className="p-2 border border-stone-300">Role</th>
                <th className="p-2 border border-stone-300">Registration Date</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c, idx) => (
                <tr key={`${c.uid || idx}-${idx}`} className="hover:bg-[#FEFCE8]">
                  <td className="p-2 border border-stone-300 text-center bg-stone-50 text-stone-400 font-sans">
                    {idx + 1}
                  </td>
                  <td className="p-2 border border-stone-300 text-stone-500">{c.uid}</td>
                  <td className="p-2 border border-stone-300 font-bold text-[#1C1E22]">{c.fullName}</td>
                  <td className="p-2 border border-stone-300">{c.email}</td>
                  <td className="p-2 border border-stone-300">{c.phone}</td>
                  <td className="p-2 border border-stone-300">{c.role}</td>
                  <td className="p-2 border border-stone-300">
                    {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Sheet 4: Payments */}
        {activeSheet === 'payments' && (
          <table className="w-full text-left text-xs border border-stone-300 font-mono border-collapse tabular-nums">
            <thead className="bg-stone-100 text-[#1C1E22] font-bold">
              <tr>
                <th className="p-2 border border-stone-300 w-12 text-center bg-stone-200">#</th>
                <th className="p-2 border border-stone-300">Payment ID</th>
                <th className="p-2 border border-stone-300">Request ID</th>
                <th className="p-2 border border-stone-300">Customer</th>
                <th className="p-2 border border-stone-300 text-right">Amount (NGN)</th>
                <th className="p-2 border border-stone-300">Payment Status</th>
                <th className="p-2 border border-stone-300">Reference Code</th>
                <th className="p-2 border border-stone-300">Paid Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p, idx) => (
                <tr key={`${p.paymentId || idx}-${idx}`} className="hover:bg-[#FEFCE8]">
                  <td className="p-2 border border-stone-300 text-center bg-stone-50 text-stone-400 font-sans">
                    {idx + 1}
                  </td>
                  <td className="p-2 border border-stone-300 font-bold text-[#1C1E22]">{p.paymentId}</td>
                  <td className="p-2 border border-stone-300">{p.requestId}</td>
                  <td className="p-2 border border-stone-300">{p.customerName || p.customerId}</td>
                  <td className="p-2 border border-stone-300 text-right font-bold text-[#7A6600]">₦{p.amount.toLocaleString()}</td>
                  <td className="p-2 border border-stone-300">{p.paymentStatus}</td>
                  <td className="p-2 border border-stone-300">{p.paymentReference}</td>
                  <td className="p-2 border border-stone-300">
                    {p.paidAt ? new Date(p.paidAt).toLocaleString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Sheet 5: Dashboard */}
        {activeSheet === 'dashboard' && (
          <div className="space-y-6 max-w-3xl">
            <div className="p-4 bg-[#FAF9F5] border border-[#E5E2D8] rounded-xl space-y-2">
              <h4 className="font-bold text-[#1C1E22] text-sm uppercase">Executive Metrics (Sheet 5)</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs tabular-nums">
                <div className="p-3 bg-white rounded-lg border border-[#E5E2D8]">
                  <span className="text-stone-500 block">Total Requests</span>
                  <span className="text-lg font-bold text-[#1C1E22]">{totalRequests}</span>
                </div>
                <div className="p-3 bg-white rounded-lg border border-[#E5E2D8]">
                  <span className="text-stone-500 block">Total Completed</span>
                  <span className="text-lg font-bold text-[#1C1E22]">{totalCompleted}</span>
                </div>
                <div className="p-3 bg-white rounded-lg border border-[#E5E2D8]">
                  <span className="text-stone-500 block">Total Pending</span>
                  <span className="text-lg font-bold text-[#7A6600]">{totalPending}</span>
                </div>
                <div className="p-3 bg-white rounded-lg border border-[#E5E2D8]">
                  <span className="text-stone-500 block">Total Paid Requests</span>
                  <span className="text-lg font-bold text-[#1C1E22]">{totalPaid}</span>
                </div>
                <div className="p-3 bg-white rounded-lg border border-[#E5E2D8]">
                  <span className="text-stone-500 block">Total Revenue</span>
                  <span className="text-lg font-bold text-[#7A6600]">₦{totalRevenue.toLocaleString()}</span>
                </div>
                <div className="p-3 bg-white rounded-lg border border-[#E5E2D8]">
                  <span className="text-stone-500 block">Outstanding Balance</span>
                  <span className="text-lg font-bold text-[#1C1E22]">₦{totalOutstanding.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono tabular-nums">
              <div className="p-4 bg-white border border-[#E5E2D8] rounded-xl">
                <h5 className="font-bold text-[#1C1E22] mb-2">Job Status Breakdown</h5>
                <ul className="space-y-1">
                  <li className="flex justify-between border-b border-stone-100 py-1">
                    <span>Requested:</span>
                    <span>{requests.filter((r) => r.requestStatus === 'REQUESTED').length}</span>
                  </li>
                  <li className="flex justify-between border-b border-stone-100 py-1">
                    <span>Confirmed:</span>
                    <span>{requests.filter((r) => r.requestStatus === 'CONFIRMED').length}</span>
                  </li>
                  <li className="flex justify-between border-b border-stone-100 py-1">
                    <span>Scheduled:</span>
                    <span>{requests.filter((r) => r.requestStatus === 'SCHEDULED').length}</span>
                  </li>
                  <li className="flex justify-between border-b border-stone-100 py-1">
                    <span>In Progress:</span>
                    <span>{requests.filter((r) => r.requestStatus === 'IN PROGRESS').length}</span>
                  </li>
                  <li className="flex justify-between border-b border-stone-100 py-1">
                    <span>Completed:</span>
                    <span>{totalCompleted}</span>
                  </li>
                </ul>
              </div>

              <div className="p-4 bg-white border border-[#E5E2D8] rounded-xl">
                <h5 className="font-bold text-[#1C1E22] mb-2">Payment Breakdown</h5>
                <ul className="space-y-1">
                  <li className="flex justify-between border-b border-stone-100 py-1">
                    <span>Paid in Full:</span>
                    <span className="text-[#7A6600] font-bold">{totalPaid}</span>
                  </li>
                  <li className="flex justify-between border-b border-stone-100 py-1">
                    <span>Partially Paid:</span>
                    <span>{requests.filter((r) => r.paymentStatus === 'Partially Paid').length}</span>
                  </li>
                  <li className="flex justify-between border-b border-stone-100 py-1">
                    <span>Pending:</span>
                    <span>{requests.filter((r) => r.paymentStatus === 'Pending').length}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-[#FAF9F5] border-t border-[#E5E2D8] px-4 py-3 flex items-center justify-between text-[11px] text-stone-500">
        <span>Google Sheet / Excel synchronization active.</span>
        <span>Compatible with Microsoft Excel (.xlsx) and Google Sheets import.</span>
      </div>

      {/* Google Apps Script & Webhook Setup Modal */}
      <GoogleSheetSetupModal
        isOpen={setupModalOpen}
        onClose={() => setSetupModalOpen(false)}
        requests={requests}
        services={services}
        customers={customers}
        payments={payments}
        onSyncSuccess={() => {
          setHasWebhook(true);
        }}
      />
    </div>
  );
};
