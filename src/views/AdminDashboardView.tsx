import React, { useState } from 'react';
import {
  ServiceRequest,
  CleaningService,
  PaymentRecord,
  UserProfile,
  ActivityLog,
} from '../types';
import { StatusBadge, PaymentBadge } from '../components/StatusBadge';
import { GoogleSheetView } from '../components/GoogleSheetView';
import {
  Shield,
  Search,
  Plus,
  Edit2,
  FileSpreadsheet,
  Layers,
  History,
  TrendingUp,
} from 'lucide-react';

interface AdminDashboardViewProps {
  requests: ServiceRequest[];
  services: CleaningService[];
  customers: UserProfile[];
  payments: PaymentRecord[];
  activityLogs: ActivityLog[];
  onOpenRequestModal: (request: ServiceRequest) => void;
  onOpenServiceModal: (service: CleaningService | null) => void;
  onSyncSheets: () => Promise<void>;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  requests,
  services,
  customers,
  payments,
  activityLogs,
  onOpenRequestModal,
  onOpenServiceModal,
  onSyncSheets,
}) => {
  const [activeTab, setActiveTab] = useState<'requests' | 'services' | 'sheets' | 'logs'>('requests');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');

  // Metrics calculation
  const totalRequests = requests.length;
  const pendingReview = requests.filter((r) => r.requestStatus === 'REQUESTED').length;
  const scheduledJobs = requests.filter((r) => r.requestStatus === 'SCHEDULED').length;
  const inProgressJobs = requests.filter((r) => r.requestStatus === 'IN PROGRESS').length;
  const completedJobs = requests.filter((r) => r.requestStatus === 'COMPLETED').length;
  const totalReceived = requests.reduce((acc, r) => acc + (r.amountPaid || 0), 0);
  const totalPendingPayment = requests.reduce(
    (acc, r) => acc + (r.balance ?? (r.amountDue - r.amountPaid) ?? 0),
    0
  );

  // Filtered requests
  const filteredRequests = requests.filter((r) => {
    const matchesStatus = statusFilter === 'ALL' || r.requestStatus === statusFilter;
    const matchesPayment = paymentFilter === 'ALL' || r.paymentStatus === paymentFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      r.customerName.toLowerCase().includes(q) ||
      r.customerPhone.toLowerCase().includes(q) ||
      r.requestId.toLowerCase().includes(q) ||
      r.serviceName.toLowerCase().includes(q);

    return matchesStatus && matchesPayment && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-charcoal-architectural text-white p-6 sm:p-8 rounded-2xl shadow-md border border-[#2C2F36]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FFD500] mb-1">
            <Shield className="w-4 h-4" />
            <span>Business Owner / Administrator Portal</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white">
            Royal Cleaning Operations Center
          </h1>
          <p className="text-xs text-stone-300 mt-1">
            Real-time pipeline monitoring from request to payment and job completion
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-admin-add-service-quick"
            onClick={() => onOpenServiceModal(null)}
            className="px-4 py-2.5 rounded-xl bg-[#F2C900] text-[#1C1E22] font-bold text-xs hover:bg-[#FFD500] transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Service</span>
          </button>
        </div>
      </div>

      {/* Operational Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-xs">
        <div className="bg-white p-4 rounded-xl border border-[#E5E2D8]">
          <span className="text-stone-500 font-medium block">Total Requests</span>
          <span className="text-2xl font-bold text-[#1C1E22] block mt-1 tabular-nums">{totalRequests}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E5E2D8]">
          <span className="text-stone-500 font-medium block">Pending Review</span>
          <span className="text-2xl font-bold text-[#7A6600] block mt-1 tabular-nums">{pendingReview}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E5E2D8]">
          <span className="text-stone-500 font-medium block">Scheduled Jobs</span>
          <span className="text-2xl font-bold text-stone-700 block mt-1 tabular-nums">{scheduledJobs}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E5E2D8]">
          <span className="text-stone-500 font-medium block">In Progress</span>
          <span className="text-2xl font-bold text-[#7A6600] block mt-1 tabular-nums">{inProgressJobs}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E5E2D8]">
          <span className="text-stone-500 font-medium block">Jobs Completed</span>
          <span className="text-2xl font-bold text-[#1C1E22] block mt-1 tabular-nums">{completedJobs}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E5E2D8]">
          <span className="text-stone-500 font-medium block">Payments Received</span>
          <span className="text-base font-bold text-[#1C1E22] block mt-1 tabular-nums">₦{totalReceived.toLocaleString()}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E5E2D8]">
          <span className="text-stone-500 font-medium block">Pending Balance</span>
          <span className="text-base font-bold text-[#7A6600] block mt-1 tabular-nums">₦{totalPendingPayment.toLocaleString()}</span>
        </div>
      </div>

      {/* Main Admin Tabs */}
      <div className="bg-white rounded-2xl border border-[#E5E2D8] shadow-xs overflow-hidden">
        <div className="border-b border-[#E5E2D8] bg-[#FAF9F5] px-6 flex items-center gap-4 text-xs font-bold overflow-x-auto">
          <button
            id="tab-admin-requests"
            onClick={() => setActiveTab('requests')}
            className={`py-4 border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'requests'
                ? 'border-[#E6BD00] text-[#1C1E22]'
                : 'border-transparent text-stone-500 hover:text-[#1C1E22]'
            }`}
          >
            <Layers className="w-4 h-4 text-[#E6BD00]" />
            <span>Service Requests Pipeline ({requests.length})</span>
          </button>
          <button
            id="tab-admin-services"
            onClick={() => setActiveTab('services')}
            className={`py-4 border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'services'
                ? 'border-[#E6BD00] text-[#1C1E22]'
                : 'border-transparent text-stone-500 hover:text-[#1C1E22]'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-[#E6BD00]" />
            <span>Services & Pricing ({services.length})</span>
          </button>
          <button
            id="tab-admin-sheets"
            onClick={() => setActiveTab('sheets')}
            className={`py-4 border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'sheets'
                ? 'border-[#E6BD00] text-[#1C1E22]'
                : 'border-transparent text-stone-500 hover:text-[#1C1E22]'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-[#E6BD00]" />
            <span>Google Sheets & Excel Operations</span>
          </button>
          <button
            id="tab-admin-logs"
            onClick={() => setActiveTab('logs')}
            className={`py-4 border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'logs'
                ? 'border-[#E6BD00] text-[#1C1E22]'
                : 'border-transparent text-stone-500 hover:text-[#1C1E22]'
            }`}
          >
            <History className="w-4 h-4 text-[#E6BD00]" />
            <span>Activity Audit Logs ({activityLogs.length})</span>
          </button>
        </div>

        {/* TAB 1: Service Requests Pipeline */}
        {activeTab === 'requests' && (
          <div className="p-6 space-y-6">
            {/* Filter Bar */}
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
              {/* Search */}
              <div className="relative w-full lg:w-80">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search customer, phone, request ID..."
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:border-[#E6BD00]"
                />
              </div>

              {/* Status Filters */}
              <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto text-xs font-semibold">
                <span className="text-stone-500">Status:</span>
                {['ALL', 'REQUESTED', 'CONFIRMED', 'SCHEDULED', 'IN PROGRESS', 'COMPLETED', 'CANCELLED'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] transition-colors ${
                      statusFilter === st
                        ? 'bg-[#1C1E22] text-[#FFD500] font-bold'
                        : 'bg-[#F4F3EE] text-stone-600 hover:bg-[#FFF4B2]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {/* Payment Filters */}
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="text-stone-500">Payment:</span>
                {['ALL', 'Paid', 'Pending', 'Partially Paid'].map((pt) => (
                  <button
                    key={pt}
                    onClick={() => setPaymentFilter(pt)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] transition-colors ${
                      paymentFilter === pt
                        ? 'bg-[#1C1E22] text-[#FFD500] font-bold'
                        : 'bg-[#F4F3EE] text-stone-600 hover:bg-[#FFF4B2]'
                    }`}
                  >
                    {pt}
                  </button>
                ))}
              </div>
            </div>

            {/* Requests Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F5] text-stone-600 font-semibold border-b border-[#E5E2D8] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-3">Request ID</th>
                    <th className="py-3 px-3">Customer</th>
                    <th className="py-3 px-3">Phone</th>
                    <th className="py-3 px-3">Service</th>
                    <th className="py-3 px-3">Scheduled / Preferred</th>
                    <th className="py-3 px-3">Amount Due</th>
                    <th className="py-3 px-3">Balance</th>
                    <th className="py-3 px-3">Payment</th>
                    <th className="py-3 px-3">Job Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredRequests.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center py-12 text-stone-400">
                        No service requests match the current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRequests.map((req, idx) => (
                      <tr
                        key={`${req.requestId}-${idx}`}
                        className="hover:bg-[#FEFCE8]/60 cursor-pointer transition-colors"
                        onClick={() => onOpenRequestModal(req)}
                      >
                        <td className="py-3 px-3 font-bold text-[#1C1E22]">
                          {req.requestId}
                        </td>
                        <td className="py-3 px-3 font-semibold text-stone-800">
                          {req.customerName}
                        </td>
                        <td className="py-3 px-3 text-stone-600">{req.customerPhone}</td>
                        <td className="py-3 px-3 text-stone-700">
                          {req.serviceName}
                        </td>
                        <td className="py-3 px-3 font-medium text-stone-800 tabular-nums">
                          {req.assignedDate || req.preferredDate}
                        </td>
                        <td className="py-3 px-3 font-semibold text-stone-800 tabular-nums">
                          ₦{Number(req.amountDue || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-3 font-bold text-[#1C1E22] tabular-nums">
                          ₦{Number(req.balance ?? (req.amountDue - req.amountPaid) ?? 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-3">
                          <PaymentBadge status={req.paymentStatus} />
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge status={req.requestStatus} />
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            id={`btn-manage-${req.requestId}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenRequestModal(req);
                            }}
                            className="px-3 py-1 bg-[#1C1E22] text-white font-bold rounded-lg text-xs hover:bg-[#111215]"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: Services & Pricing Management */}
        {activeTab === 'services' && (
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#1C1E22]">
                  Service Catalogue & Pricing Management
                </h3>
                <p className="text-xs text-stone-500">
                  Update starting prices and duration in real time across the customer catalogue.
                </p>
              </div>
              <button
                onClick={() => onOpenServiceModal(null)}
                className="px-4 py-2 rounded-xl bg-[#1C1E22] text-white font-bold text-xs hover:bg-[#111215] flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-[#FFD500]" />
                <span>Add New Service</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((srv, idx) => (
                <div
                  key={`${srv.serviceId}-${idx}`}
                  className="p-5 bg-white rounded-xl border border-[#E5E2D8] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949]">
                        {srv.category}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          srv.active
                            ? 'bg-[#1C1E22] text-[#FFD500]'
                            : 'bg-stone-200 text-stone-500'
                        }`}
                      >
                        {srv.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <h4 className="font-bold text-base text-[#1C1E22] mt-2">
                      {srv.serviceName}
                    </h4>
                    <p className="text-xs text-stone-600 mt-1 line-clamp-2">
                      {srv.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-stone-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-stone-400 block font-medium">Base Price</span>
                      <span className="text-sm font-bold text-[#1C1E22] tabular-nums">
                        ₦{srv.basePrice.toLocaleString()}
                      </span>
                    </div>
                    <button
                      onClick={() => onOpenServiceModal(srv)}
                      className="px-3 py-1.5 rounded-lg border border-[#DDD9CE] text-[#1C1E22] text-xs font-bold hover:bg-[#FEFCE8] hover:border-[#E6BD00] flex items-center gap-1"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-[#7A6600]" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: Google Sheets & Excel Operations */}
        {activeTab === 'sheets' && (
          <div className="p-6">
            <GoogleSheetView
              requests={requests}
              services={services}
              customers={customers}
              payments={payments}
              onSync={onSyncSheets}
            />
          </div>
        )}

        {/* TAB 4: Activity Audit Logs */}
        {activeTab === 'logs' && (
          <div className="p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#1C1E22]">
                Operational Activity Logs
              </h3>
              <p className="text-xs text-stone-500">
                Audit trail recording every status change, payment confirmation, and scheduling event
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F5] text-stone-600 font-semibold border-b border-[#E5E2D8]">
                  <tr>
                    <th className="py-3 px-3">Timestamp</th>
                    <th className="py-3 px-3">Request ID</th>
                    <th className="py-3 px-3">Action</th>
                    <th className="py-3 px-3">Previous Status</th>
                    <th className="py-3 px-3">New Status</th>
                    <th className="py-3 px-3">Performed By</th>
                    <th className="py-3 px-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-mono text-[11px]">
                  {activityLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-stone-400 font-sans">
                        No activity recorded yet.
                      </td>
                    </tr>
                  ) : (
                    activityLogs.map((log, idx) => (
                      <tr key={`${log.logId || idx}-${idx}`} className="hover:bg-[#FEFCE8]/60">
                        <td className="py-2.5 px-3 text-stone-500 font-sans tabular-nums">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[#1C1E22] font-sans">
                          {log.requestId}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-stone-800 font-sans">
                          {log.action}
                        </td>
                        <td className="py-2.5 px-3 text-stone-500">{log.previousStatus || '—'}</td>
                        <td className="py-2.5 px-3 font-bold text-[#7A6600]">{log.newStatus || '—'}</td>
                        <td className="py-2.5 px-3 text-stone-600 font-sans">{log.performedByName}</td>
                        <td className="py-2.5 px-3 text-stone-500 font-sans">{log.notes || '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
