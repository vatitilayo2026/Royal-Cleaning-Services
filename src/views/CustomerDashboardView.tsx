import React, { useState } from 'react';
import { ServiceRequest } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { StatusBadge, PaymentBadge } from '../components/StatusBadge';
import { JobTimeline } from '../components/JobTimeline';
import { CalendarCheck, Clock, CheckCircle2, Plus, MapPin, X } from 'lucide-react';

interface CustomerDashboardViewProps {
  requests: ServiceRequest[];
  onNewBooking: () => void;
  onPayNow: (request: ServiceRequest) => void;
}

export const CustomerDashboardView: React.FC<CustomerDashboardViewProps> = ({
  requests,
  onNewBooking,
  onPayNow,
}) => {
  const { userProfile, currentUser } = useAuth();
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);

  // Filter requests for current user
  const userRequests = requests.filter(
    (r) =>
      r.customerId === currentUser?.uid ||
      (!!currentUser?.email && (r.customerEmail || '').toLowerCase() === currentUser.email.toLowerCase()) ||
      (r.customerId || '').startsWith('guest-') ||
      !currentUser
  );

  const totalRequests = userRequests.length;
  const totalCompleted = userRequests.filter((r) => r.requestStatus === 'COMPLETED').length;
  const totalPending = userRequests.filter(
    (r) => r.requestStatus === 'REQUESTED' || r.requestStatus === 'CONFIRMED' || r.requestStatus === 'SCHEDULED'
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header with Welcome message and Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-2xl border border-[#E5E2D8] shadow-xs">
        <div>
          <span className="font-accent text-xl text-[#7A6600] block">
            Welcome back,
          </span>
          <h1 className="font-display text-3xl font-extrabold text-[#1C1E22]">
            {userProfile?.fullName || currentUser?.displayName || 'Valued Customer'}
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Track your ongoing appointments, payment status, and cleaning history.
          </p>
        </div>

        <button
          id="btn-customer-new-request"
          onClick={onNewBooking}
          className="px-6 py-3.5 rounded-xl bg-[#1C1E22] text-white font-bold text-xs shadow-md hover:bg-[#111215] transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4 text-[#FFD500]" />
          <span>Request a Cleaning</span>
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-[#E5E2D8] flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#FFF4B2] text-[#7A6600] border border-[#F5D949] flex items-center justify-center">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-stone-500 font-medium">Total Requests</span>
            <div className="text-2xl font-bold text-[#1C1E22] tabular-nums">{totalRequests}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E5E2D8] flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#1C1E22] text-[#FFD500] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-stone-500 font-medium">Completed Cleanings</span>
            <div className="text-2xl font-bold text-[#1C1E22] tabular-nums">{totalCompleted}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E5E2D8] flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#F4F3EE] text-[#1C1E22] border border-[#DDD9CE] flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-stone-500 font-medium">Pending Requests</span>
            <div className="text-2xl font-bold text-[#1C1E22] tabular-nums">{totalPending}</div>
          </div>
        </div>
      </div>

      {/* Service Requests Table */}
      <div className="bg-white rounded-2xl border border-[#E5E2D8] overflow-hidden shadow-xs">
        <div className="p-6 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#1C1E22]">
              Your Cleaning Bookings
            </h2>
            <p className="text-xs text-stone-500">
              Live updates for scheduled cleaning dates and real-time status
            </p>
          </div>
          <span className="text-xs font-semibold text-stone-400">
            {userRequests.length} Record{userRequests.length === 1 ? '' : 's'}
          </span>
        </div>

        {userRequests.length === 0 ? (
          <div className="text-center py-16 p-6">
            <p className="text-sm text-stone-500 font-medium">
              You haven't submitted any cleaning requests yet.
            </p>
            <button
              onClick={onNewBooking}
              className="mt-4 px-6 py-2.5 rounded-xl bg-[#1C1E22] text-white text-xs font-bold"
            >
              Book Your First Clean
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF9F5] text-stone-600 font-semibold border-b border-[#E5E2D8] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Request ID</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Property</th>
                  <th className="py-3 px-4">Requested Date</th>
                  <th className="py-3 px-4">Scheduled Date</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Job Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {userRequests.map((req, idx) => (
                  <tr key={`${req.requestId}-${idx}`} className="hover:bg-[#FEFCE8]/60 transition-colors">
                    <td className="py-4 px-4 font-bold text-[#1C1E22]">
                      {req.requestId}
                    </td>
                    <td className="py-4 px-4 font-semibold text-stone-800">
                      {req.serviceName}
                    </td>
                    <td className="py-4 px-4 text-stone-600">{req.propertyType}</td>
                    <td className="py-4 px-4 text-stone-600 tabular-nums">
                      {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : req.preferredDate}
                    </td>
                    <td className="py-4 px-4 font-medium text-stone-800 tabular-nums">
                      {req.assignedDate || req.preferredDate}
                    </td>
                    <td className="py-4 px-4 font-bold text-[#1C1E22] tabular-nums">
                      ₦{Number(req.amountDue || 0).toLocaleString()}
                    </td>
                    <td className="py-4 px-4">
                      <PaymentBadge status={req.paymentStatus} />
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={req.requestStatus} />
                    </td>
                    <td className="py-4 px-4 text-right space-x-2">
                      {req.paymentStatus !== 'Paid' && (
                        <button
                          onClick={() => onPayNow(req)}
                          className="px-2.5 py-1 rounded-lg bg-[#FFF4B2] text-[#1C1E22] border border-[#F2C900] font-bold text-[11px] hover:bg-[#FFE96B]"
                        >
                          Pay
                        </button>
                      )}
                      <button
                        id={`btn-view-details-${req.requestId}`}
                        onClick={() => setSelectedRequest(req)}
                        className="px-3 py-1 rounded-lg bg-[#F4F3EE] text-[#1C1E22] font-semibold text-xs hover:bg-[#E5E2D8]"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Request Details Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-xl border border-[#E5E2D8] my-8">
            <div className="flex items-start justify-between pb-4 border-b border-stone-200">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-display text-2xl font-bold text-[#1C1E22]">
                    Request {selectedRequest.requestId}
                  </span>
                  <StatusBadge status={selectedRequest.requestStatus} />
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  {selectedRequest.serviceName} • {selectedRequest.propertyType}
                </p>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-[#1C1E22] hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              {/* Timeline Section */}
              <div>
                <h3 className="text-xs font-bold text-[#1C1E22] uppercase tracking-wider mb-4">
                  Cleaning Process Timeline
                </h3>
                <JobTimeline request={selectedRequest} />
              </div>

              {/* Summary and Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E5E2D8] space-y-2">
                  <h4 className="font-bold text-[#1C1E22]">Premises Information</h4>
                  <div className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#E6BD00] mt-0.5 shrink-0" />
                    <span className="text-stone-700">{selectedRequest.address}</span>
                  </div>
                  <div>
                    <span className="text-stone-500">Rooms / Spaces: </span>
                    <span className="font-medium text-stone-800">{selectedRequest.roomsOrSpaces}</span>
                  </div>
                  {selectedRequest.specialInstructions && (
                    <div className="pt-2 border-t border-stone-200">
                      <span className="text-stone-500 block">Instructions:</span>
                      <span className="text-stone-700">{selectedRequest.specialInstructions}</span>
                    </div>
                  )}
                </div>

                <div className="p-4 bg-[#FEFCE8] rounded-xl border border-[#F5D949] space-y-2">
                  <h4 className="font-bold text-[#1C1E22]">Pricing Breakdown</h4>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Amount Due:</span>
                    <span className="font-bold text-[#1C1E22] tabular-nums">
                      ₦{Number(selectedRequest.amountDue || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Amount Paid:</span>
                    <span className="font-bold text-[#7A6600] tabular-nums">
                      ₦{Number(selectedRequest.amountPaid || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#F5D949] pt-1">
                    <span className="text-stone-700 font-bold">Outstanding Balance:</span>
                    <span className="font-bold text-[#1C1E22] tabular-nums">
                      ₦{Number(selectedRequest.balance ?? (selectedRequest.amountDue - selectedRequest.amountPaid) ?? 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="pt-2">
                    <PaymentBadge status={selectedRequest.paymentStatus} />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 flex justify-end gap-2">
              {selectedRequest.paymentStatus !== 'Paid' && (
                <button
                  onClick={() => {
                    const req = selectedRequest;
                    setSelectedRequest(null);
                    onPayNow(req);
                  }}
                  className="px-4 py-2 text-xs font-bold bg-[#1C1E22] text-white rounded-xl hover:bg-[#111215]"
                >
                  Indicate Payment
                </button>
              )}
              <button
                onClick={() => setSelectedRequest(null)}
                className="px-4 py-2 text-xs font-bold bg-[#F4F3EE] text-[#1C1E22] rounded-xl hover:bg-[#E5E2D8]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
