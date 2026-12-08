import React from 'react';
import { RequestStatus, PaymentStatus } from '../types';

export const StatusBadge: React.FC<{ status: RequestStatus }> = ({ status }) => {
  // Using Charcoal Black, Dark Yellow, and refined neutrals
  switch (status) {
    case 'REQUESTED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFF4B2] text-[#1C1E22] border border-[#F2C900]">
          Requested
        </span>
      );
    case 'CONFIRMED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#1C1E22] text-[#FFF4B2]">
          Confirmed ✓
        </span>
      );
    case 'SCHEDULED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#2A2D33] text-white">
          Scheduled
        </span>
      );
    case 'PAID':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F2C900] text-[#1C1E22]">
          Paid ✓
        </span>
      );
    case 'IN PROGRESS':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEFCE8] text-[#7A6600] border border-[#F2C900]">
          In Progress
        </span>
      );
    case 'COMPLETED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#111215] text-[#FFD500] border border-[#E6BD00]/40 shadow-xs">
          Completed ✓
        </span>
      );
    case 'CANCELLED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-200 text-stone-700">
          Cancelled ✕
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-800">
          {status}
        </span>
      );
  }
};

export const PaymentBadge: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  switch (status) {
    case 'Paid':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#1C1E22] text-[#FFD500]">
          Paid ✓
        </span>
      );
    case 'Partially Paid':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FFF4B2] text-[#1C1E22] border border-[#F2C900]">
          Partially Paid
        </span>
      );
    case 'Pending':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-700 border border-stone-300">
          Pending
        </span>
      );
    case 'Refunded':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-200 text-stone-800">
          Refunded ↩
        </span>
      );
    case 'Failed':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#2A2D33] text-stone-200">
          Failed ✕
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-700">
          {status}
        </span>
      );
  }
};
