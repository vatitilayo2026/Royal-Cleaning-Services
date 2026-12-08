import React, { useState, useEffect } from 'react';
import { ServiceRequest, PaymentMethod } from '../types';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';

interface CustomerPaymentModalProps {
  isOpen: boolean;
  request: ServiceRequest | null;
  onClose: () => void;
  onSubmitPayment: (
    requestId: string,
    amount: number,
    method: PaymentMethod,
    reference: string,
    notes?: string
  ) => Promise<void>;
}

export const CustomerPaymentModal: React.FC<CustomerPaymentModalProps> = ({
  isOpen,
  request,
  onClose,
  onSubmitPayment,
}) => {
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>('Bank Transfer');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && request) {
      const bal = request.balance ?? (request.amountDue - request.amountPaid) ?? 0;
      setAmount(bal > 0 ? bal : request.amountDue);
      setMethod('Bank Transfer');
      setReference(`TX-${Date.now().toString().slice(-6)}`);
      setNotes('');
      setSuccess(false);
      setError(null);
    }
  }, [isOpen, request?.requestId]);

  if (!isOpen || !request) return null;

  const currentBalance = request.balance ?? (request.amountDue - request.amountPaid) ?? 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmitPayment(request.requestId, Number(amount), method, reference, notes);
      setSuccess(true);
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      let msg = raw || 'Could not record payment details.';
      try {
        if (raw.startsWith('{')) {
          const parsed = JSON.parse(raw);
          msg = parsed.error || raw;
        }
      } catch {}
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1E22]/55 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl border border-[#E5E2D8] my-8">
        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
          <div>
            <h3 className="font-display text-xl font-bold text-[#1C1E22]">
              Indicate Payment
            </h3>
            <p className="text-xs text-stone-500">
              For Request: <span className="font-bold text-[#1C1E22]">{request.requestId}</span> ({request.serviceName})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-[#1C1E22] hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-[#7A6600]" />
            </div>
            <h4 className="text-lg font-bold text-[#1C1E22]">
              Payment Details Recorded
            </h4>
            <p className="text-xs text-stone-600 max-w-xs mx-auto">
              Your payment reference has been logged. The business operations team will verify the transaction and update your balance.
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-[#1C1E22] hover:bg-[#111215] text-white text-xs font-bold"
            >
              Back to Dashboard
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
            {error && (
              <div className="p-3 bg-[#FEFCE8] border border-[#F2C900] rounded-xl text-xs text-[#1C1E22] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-[#7A6600]" />
                <span>{error}</span>
              </div>
            )}
            {/* Amount Summary Cards */}
            <div className="p-4 bg-[#FEFCE8] rounded-xl border border-[#F5D949] space-y-1.5">
              <div className="flex justify-between">
                <span className="text-stone-600">Total Amount Due:</span>
                <span className="font-semibold text-[#1C1E22] tabular-nums">₦{Number(request.amountDue || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Already Paid:</span>
                <span className="font-semibold text-[#7A6600] tabular-nums">₦{Number(request.amountPaid || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-[#F5D949] pt-1.5 font-bold">
                <span className="text-[#1C1E22]">Outstanding Balance:</span>
                <span className="text-[#1C1E22] text-sm tabular-nums">₦{currentBalance.toLocaleString()}</span>
              </div>
            </div>

            {/* Bank Transfer Details Box */}
            <div className="p-3 bg-[#FAF9F5] rounded-xl border border-[#E5E2D8] space-y-1">
              <span className="font-bold text-[#1C1E22] block">Royal Cleaning Bank Account:</span>
              <p className="text-stone-600 font-mono text-[11px]">
                Bank: Royal Trust Bank | Account: 0123456789 | Name: Royal Cleaning Services Ltd
              </p>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Payment Method *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'Bank Transfer', label: 'Bank Transfer' },
                  { id: 'Card', label: 'Card' },
                  { id: 'Cash', label: 'Cash' },
                  { id: 'Online', label: 'Online' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id as PaymentMethod)}
                    className={`py-2 px-2 text-center rounded-xl border font-semibold transition-all ${
                      method === m.id
                        ? 'bg-[#1C1E22] text-white border-[#1C1E22]'
                        : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount to Pay */}
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Payment Amount (₦) *
              </label>
              <input
                type="number"
                required
                min="1"
                max={request.amountDue}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm font-bold text-[#7A6600] focus:outline-none focus:border-[#F2C900]"
              />
              <span className="text-[10px] text-stone-500 mt-1 block">
                {amount >= currentBalance
                  ? 'This will mark the balance as Paid in Full.'
                  : 'This partial payment will reduce your remaining balance.'}
              </span>
            </div>

            {/* Reference */}
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Transaction Reference / Transfer Narration *
              </label>
              <input
                type="text"
                required
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g. TRF-9823412 or Teller #"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#F2C900]"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Sender bank or name on receipt..."
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#F2C900]"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-stone-600 rounded-xl hover:bg-stone-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || amount <= 0}
                className="px-6 py-2.5 rounded-xl bg-[#1C1E22] text-white text-xs font-bold hover:bg-[#111215] disabled:opacity-50"
              >
                {submitting ? 'Recording...' : 'Submit Payment Info'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
