import React from 'react';
import { ServiceRequest } from '../types';
import { Check, Clock, AlertCircle } from 'lucide-react';

interface JobTimelineProps {
  request: ServiceRequest;
}

export const JobTimeline: React.FC<JobTimelineProps> = ({ request }) => {
  const isCancelled = request.requestStatus === 'CANCELLED';

  const steps = [
    {
      id: 'submitted',
      label: 'Request Submitted',
      completed: true,
      timestamp: request.createdAt ? new Date(request.createdAt).toLocaleString() : undefined,
      description: 'Your cleaning request has been received.',
    },
    {
      id: 'confirmed',
      label: 'Request Confirmed',
      completed: ['CONFIRMED', 'SCHEDULED', 'PAID', 'IN PROGRESS', 'COMPLETED'].includes(request.requestStatus),
      active: request.requestStatus === 'CONFIRMED',
      timestamp: request.requestStatus !== 'REQUESTED' ? request.updatedAt : undefined,
      description: 'Business admin has reviewed and accepted booking.',
    },
    {
      id: 'payment',
      label: 'Payment Verified',
      completed: request.paymentStatus === 'Paid',
      active: request.paymentStatus === 'Pending' || request.paymentStatus === 'Partially Paid',
      timestamp: request.paymentStatus === 'Paid' ? 'Paid in Full ✓' : `Balance: ₦${(request.balance || 0).toLocaleString()}`,
      description: request.paymentStatus === 'Paid' ? 'Payment fully processed.' : 'Payment pending confirmation.',
    },
    {
      id: 'scheduled',
      label: 'Cleaning Scheduled',
      completed: ['SCHEDULED', 'PAID', 'IN PROGRESS', 'COMPLETED'].includes(request.requestStatus) && !!request.assignedDate,
      active: request.requestStatus === 'SCHEDULED',
      timestamp: request.assignedDate ? `Scheduled for ${request.assignedDate}` : `Preferred: ${request.preferredDate}`,
      description: request.assignedDate ? `Cleaning crew confirmed for ${request.assignedDate}` : 'Date assignment in review.',
    },
    {
      id: 'progress',
      label: 'Cleaning In Progress',
      completed: request.requestStatus === 'COMPLETED',
      active: request.requestStatus === 'IN PROGRESS',
      timestamp: request.requestStatus === 'IN PROGRESS' ? 'Crew on site now' : undefined,
      description: 'Cleaning professionals actively sanitizing the premises.',
    },
    {
      id: 'completed',
      label: 'Cleaning Completed',
      completed: request.requestStatus === 'COMPLETED',
      active: false,
      timestamp: request.completedDate ? new Date(request.completedDate).toLocaleDateString() : undefined,
      description: 'Job finished, inspected, and verified beautifully done.',
    },
  ];

  if (isCancelled) {
    return (
      <div className="p-4 rounded-xl border border-stone-300 bg-stone-50 text-stone-800">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle className="w-5 h-5 text-stone-700" />
          <span>This cleaning request has been cancelled.</span>
        </div>
        <p className="text-xs text-stone-600 mt-1">
          If you would like to reschedule or submit a new inquiry, please select a service to book again.
        </p>
      </div>
    );
  }

  return (
    <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-stone-200">
      {steps.map((step, idx) => {
        const isPastOrCurrent = step.completed;
        const isActive = step.active;

        return (
          <div key={step.id} className="relative flex items-start group">
            {/* Step Icon Node */}
            <div
              className={`absolute -left-6 top-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs transition-all ${
                isPastOrCurrent
                  ? 'bg-[#1C1E22] text-[#FFD500] shadow-sm ring-4 ring-[#FFF4B2]'
                  : isActive
                  ? 'bg-white border-2 border-[#E6BD00] text-[#7A6600] ring-4 ring-[#FEFCE8]'
                  : 'bg-white border border-stone-300 text-stone-400'
              }`}
            >
              {isPastOrCurrent ? (
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              ) : isActive ? (
                <Clock className="w-3.5 h-3.5" />
              ) : (
                <span className="text-[10px] font-bold">{idx + 1}</span>
              )}
            </div>

            {/* Step Content */}
            <div className="ml-3">
              <div className="flex flex-wrap items-baseline gap-2">
                <h4
                  className={`text-sm font-semibold ${
                    isPastOrCurrent || isActive ? 'text-[#1C1E22]' : 'text-stone-500'
                  }`}
                >
                  {step.label}
                </h4>
                {step.completed && (
                  <span className="text-xs text-[#7A6600] font-bold">✓</span>
                )}
                {step.timestamp && (
                  <span className="text-xs text-stone-600 bg-[#F4F3EE] px-2 py-0.5 rounded">
                    {step.timestamp}
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-600 mt-0.5">{step.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
