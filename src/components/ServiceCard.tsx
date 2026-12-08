import React from 'react';
import { CleaningService } from '../types';
import { Clock, Info, ArrowRight } from 'lucide-react';

interface ServiceCardProps {
  service: CleaningService;
  onSelect: (service: CleaningService) => void;
  onViewInfo?: (service: CleaningService) => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service, onSelect, onViewInfo }) => {
  const formattedPrice =
    service.basePrice > 0
      ? `₦${service.basePrice.toLocaleString()}`
      : '₦0 (Quote on request)';

  return (
    <div className="bg-white rounded-2xl border border-[#E5E2D8] p-6 flex flex-col justify-between transition-all hover:border-[#F2C900] hover:shadow-md group">
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949]">
            {service.category}
          </span>
          <span className="flex items-center gap-1 text-xs text-stone-500 font-medium">
            <Clock className="w-3.5 h-3.5 text-[#7A6600]" />
            {service.duration}
          </span>
        </div>

        <h3
          onClick={() => onViewInfo ? onViewInfo(service) : onSelect(service)}
          className="font-display text-xl font-bold text-[#1C1E22] mt-4 group-hover:text-[#7A6600] transition-colors cursor-pointer hover:underline"
          title="Click to view full service details and information"
        >
          {service.serviceName}
        </h3>

        <p className="text-sm text-stone-600 mt-2 leading-relaxed min-h-[48px]">
          {service.description}
        </p>
      </div>

      <div className="pt-6 mt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] text-stone-400 uppercase tracking-wider block font-medium">
            Starting Price
          </span>
          <span className="text-lg font-bold text-[#7A6600] tabular-nums">
            {formattedPrice}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onViewInfo && (
            <button
              id={`btn-info-service-${service.serviceId}`}
              type="button"
              onClick={() => onViewInfo(service)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-stone-200 hover:border-[#F2C900] hover:bg-[#FEFCE8] text-stone-700 text-xs font-bold transition-all shadow-2xs"
              title="Obtain complete information & checklist"
            >
              <Info className="w-3.5 h-3.5 text-[#7A6600]" />
              <span>Details</span>
            </button>
          )}

          <button
            id={`btn-select-service-${service.serviceId}`}
            type="button"
            onClick={() => onSelect(service)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1C1E22] text-white text-xs font-bold hover:bg-[#111215] transition-colors shadow-xs"
          >
            <span>Book Now</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#FFD500]" />
          </button>
        </div>
      </div>
    </div>
  );
};
