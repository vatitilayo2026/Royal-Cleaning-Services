import React, { useState, useEffect } from 'react';
import { ServiceRequest, RequestStatus, PaymentStatus } from '../types';
import { StatusBadge, PaymentBadge } from './StatusBadge';
import { JobTimeline } from './JobTimeline';
import { X, CheckCircle, Ban, User, Phone, MapPin, AlertCircle } from 'lucide-react';

interface AdminRequestModalProps {
  isOpen: boolean;
  request: ServiceRequest | null;
  onClose: () => void;
  onUpdateStatus: (
    requestId: string,
    newStatus: RequestStatus,
    actionName: string,
    notes?: string,
    extraUpdates?: Partial<ServiceRequest>
  ) => Promise<void>;
  onUpdatePayment: (
    requestId: string,
    paymentStatus: PaymentStatus,
    amountPaid: number,
    refCode: string
  ) => Promise<void>;
}

export const AdminRequestModal: React.FC<AdminRequestModalProps> = ({
  isOpen,
  request,
  onClose,
  onUpdateStatus,
  onUpdatePayment,
}) => {
  const [scheduleDate, setScheduleDate] = useState('');
  const [paymentAmount, setPaymentAmount] = useState(150000);
  const [paymentRef, setPaymentRef] = useState('');
  const [actionNotes, setActionNotes] = useState('');
  const [loadingAction, setLoadingAction] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && request) {
      setScheduleDate(request.assignedDate || request.preferredDate || '');
      setPaymentAmount(request.amountDue > 0 ? (request.balance ?? request.amountDue) : 150000);
      setPaymentRef(`REF-TX-${Math.floor(100000 + Math.random() * 900000)}`);
      setActionNotes('');
      setActionError(null);
    }
  }, [isOpen, request?.requestId]);

  if (!isOpen || !request) return null;

  const extractErrMsg = (err: unknown) => {
    const raw = err instanceof Error ? err.message : String(err);
    try {
      if (raw.startsWith('{')) {
        const parsed = JSON.parse(raw);
        return parsed.error || raw;
      }
    } catch {}
    return raw || 'Action could not be completed.';
  };

  const handleStatusChange = async (
    status: RequestStatus,
    action: string,
    extra: Partial<ServiceRequest> = {}
  ) => {
    setLoadingAction(true);
    setActionError(null);
    try {
      await onUpdateStatus(request.requestId, status, action, actionNotes, extra);
      setActionNotes('');
    } catch (err) {
      setActionError(extractErrMsg(err));
    } finally {
      setLoadingAction(false);
    }
  };

  const handleRecordPayment = async (status: PaymentStatus) => {
    setLoadingAction(true);
    setActionError(null);
    try {
      await onUpdatePayment(
        request.requestId,
        status,
        Number(paymentAmount),
        paymentRef
      );
    } catch (err) {
      setActionError(extractErrMsg(err));
    } finally {
      setLoadingAction(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1E22]/55 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-xl border border-[#E5E2D8] my-8">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-stone-200">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-display text-2xl font-bold text-[#1C1E22]">
                Request {request.requestId}
              </span>
              <StatusBadge status={request.requestStatus} />
              <PaymentBadge status={request.paymentStatus} />
            </div>
            <p className="text-xs text-stone-500 mt-1">
              Service: <span className="font-bold text-[#1C1E22]">{request.serviceName}</span> ({request.propertyType})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-[#1C1E22] hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {actionError && (
          <div className="mt-4 p-3 bg-[#FEFCE8] border border-[#F2C900] rounded-xl text-xs text-[#1C1E22] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#7A6600]" />
            <span>{actionError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* Left Column: Details & Customer info */}
          <div className="space-y-4">
            <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E5E2D8] text-xs space-y-2">
              <h4 className="font-bold text-[#1C1E22] text-sm uppercase tracking-wide">
                Customer & Property Details
              </h4>
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-[#7A6600]" />
                <span className="font-semibold text-[#1C1E22]">{request.customerName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#7A6600]" />
                <span className="text-stone-700">{request.customerPhone}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#7A6600] mt-0.5 shrink-0" />
                <span className="text-stone-700">{request.address}</span>
              </div>
              <div className="pt-2 border-t border-stone-200">
                <div className="flex justify-between py-1">
                  <span className="text-stone-500">Preferred Date/Time:</span>
                  <span className="font-medium text-[#1C1E22]">
                    {request.preferredDate} ({request.preferredTime})
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-500">Assigned Cleaning Date:</span>
                  <span className="font-bold text-[#7A6600]">
                    {request.assignedDate || 'Not yet scheduled'}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-500">Rooms/Spaces:</span>
                  <span className="text-stone-700">{request.roomsOrSpaces || 'Standard'}</span>
                </div>
                {request.specialInstructions && (
                  <div className="mt-2 p-2 bg-white rounded border border-[#E5E2D8]">
                    <span className="text-stone-500 block font-semibold mb-0.5">Instructions:</span>
                    <span className="text-stone-700">{request.specialInstructions}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Financial Overview */}
            <div className="p-4 bg-[#FEFCE8] rounded-xl border border-[#F5D949] text-xs space-y-2">
              <h4 className="font-bold text-[#1C1E22] text-sm uppercase tracking-wide">
                Pricing & Payments
              </h4>
              <div className="flex justify-between">
                <span className="text-stone-600">Amount Due:</span>
                <span className="font-bold text-[#1C1E22] tabular-nums">₦{Number(request.amountDue || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Amount Paid:</span>
                <span className="font-bold text-[#7A6600] tabular-nums">₦{Number(request.amountPaid || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-[#F5D949] pt-1">
                <span className="text-stone-700 font-bold">Outstanding Balance:</span>
                <span className="font-bold text-[#1C1E22] tabular-nums">
                  ₦{Number(request.balance ?? (request.amountDue - request.amountPaid) ?? 0).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Status Timeline */}
            <div className="p-4 bg-white rounded-xl border border-[#E5E2D8]">
              <h4 className="font-bold text-[#1C1E22] text-sm mb-3">
                Lifecycle Timeline
              </h4>
              <JobTimeline request={request} />
            </div>
          </div>

          {/* Right Column: Admin Actions */}
          <div className="space-y-5">
            <div className="p-4 bg-white rounded-xl border border-[#E5E2D8] space-y-4">
              <h4 className="font-bold text-[#1C1E22] text-sm flex items-center gap-2">
                <span>Workflow Operations</span>
              </h4>

              {/* Action 1: Confirm Request */}
              {request.requestStatus === 'REQUESTED' && (
                <button
                  id="btn-admin-confirm-request"
                  disabled={loadingAction}
                  onClick={() => handleStatusChange('CONFIRMED', 'Admin Confirmed Request')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1C1E22] text-white text-xs font-bold hover:bg-[#111215] flex items-center justify-center gap-2 shadow-xs"
                >
                  <CheckCircle className="w-4 h-4 text-[#FFD500]" />
                  <span>Confirm Booking Request</span>
                </button>
              )}

              {/* Action 2: Schedule Cleaning Date */}
              <div className="space-y-2 pt-2 border-t border-stone-100">
                <label className="block text-xs font-semibold text-stone-700">
                  Assign / Schedule Cleaning Date
                </label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-stone-300 text-xs focus:outline-none focus:border-[#F2C900]"
                  />
                  <button
                    id="btn-admin-schedule-date"
                    disabled={loadingAction || !scheduleDate}
                    onClick={() =>
                      handleStatusChange('SCHEDULED', 'Cleaning Scheduled', {
                        assignedDate: scheduleDate,
                      })
                    }
                    className="px-4 py-1.5 rounded-lg bg-[#1C1E22] text-white text-xs font-bold hover:bg-[#111215] shrink-0"
                  >
                    Schedule Job
                  </button>
                </div>
              </div>

              {/* Action 3: Payment Record */}
              <div className="space-y-2 pt-2 border-t border-stone-100">
                <label className="block text-xs font-semibold text-stone-700">
                  Payment Tracking Management
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-stone-400 block">Amount (NGN)</span>
                    <input
                      type="number"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs focus:outline-none focus:border-[#F2C900]"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-400 block">Ref Code</span>
                    <input
                      type="text"
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs focus:outline-none focus:border-[#F2C900]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    id="btn-admin-mark-paid"
                    disabled={loadingAction}
                    onClick={() => handleRecordPayment('Paid')}
                    className="py-2 px-3 rounded-lg bg-[#1C1E22] text-white text-xs font-bold hover:bg-[#111215]"
                  >
                    Mark Paid ✓
                  </button>
                  <button
                    id="btn-admin-mark-partial"
                    disabled={loadingAction}
                    onClick={() => handleRecordPayment('Partially Paid')}
                    className="py-2 px-3 rounded-lg bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949] text-xs font-bold hover:bg-[#FFE96B]"
                  >
                    Mark Partial ⚠️
                  </button>
                </div>
              </div>

              {/* Action 4: Execution Progress & Completion */}
              <div className="space-y-2 pt-2 border-t border-stone-100">
                <label className="block text-xs font-semibold text-stone-700">
                  Job Execution State
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="btn-admin-in-progress"
                    disabled={loadingAction || request.requestStatus === 'COMPLETED'}
                    onClick={() => handleStatusChange('IN PROGRESS', 'Cleaning In Progress')}
                    className="py-2 px-3 rounded-lg bg-[#FEFCE8] text-[#7A6600] border border-[#F2C900] text-xs font-bold hover:bg-[#FFF4B2]"
                  >
                    Mark In Progress 🔄
                  </button>
                  <button
                    id="btn-admin-mark-completed"
                    disabled={loadingAction}
                    onClick={() =>
                      handleStatusChange('COMPLETED', 'Job Marked Completed', {
                        completedDate: new Date().toISOString(),
                      })
                    }
                    className="py-2 px-3 rounded-lg bg-[#F2C900] text-[#1C1E22] text-xs font-bold hover:bg-[#E6BD00] shadow-xs"
                  >
                    Mark Completed ✓
                  </button>
                </div>
              </div>

              {/* Action 5: Cancellation */}
              <div className="pt-2 border-t border-stone-100 flex justify-between items-center">
                <button
                  id="btn-admin-cancel-request"
                  disabled={loadingAction || request.requestStatus === 'CANCELLED'}
                  onClick={() => handleStatusChange('CANCELLED', 'Request Cancelled by Admin')}
                  className="py-1.5 px-3 rounded-lg text-stone-500 hover:text-[#1C1E22] hover:bg-stone-100 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>Cancel Request</span>
                </button>
                <span className="text-[11px] text-stone-400">
                  Logs & Sheets sync automatically
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-stone-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold bg-stone-100 text-stone-700 rounded-xl hover:bg-stone-200"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
