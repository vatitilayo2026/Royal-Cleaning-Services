import React from 'react';
import { CleaningService } from '../types';
import { X, Clock, CheckCircle2, ShieldCheck, MapPin, Phone, Mail, ArrowRight, FileText } from 'lucide-react';

interface ServiceDetailModalProps {
  service: CleaningService | null;
  isOpen: boolean;
  onClose: () => void;
  onBook: (service: CleaningService) => void;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  service,
  isOpen,
  onClose,
  onBook,
}) => {
  if (!isOpen || !service) return null;

  // Custom detailed inclusions based on service category and name
  const getInclusions = (srv: CleaningService) => {
    const sName = srv.serviceName.toLowerCase();
    if (sName.includes('terrace')) {
      return [
        'Complete cleaning of all terrace levels, staircases, and handrails',
        'Deep scrubbing of living rooms, dining area, and all bedrooms',
        'Thorough sanitization of bathrooms, glass shower cubicles, and tiles',
        'Kitchen degreasing (cabinet fronts, countertops, sinks, and range areas)',
        'Balcony washing, sliding doors, and window track debris vacuuming',
        'Front porch and private compound ground sweep and washdown',
      ];
    }
    if (sName.includes('duplex')) {
      return [
        'Detailed cleaning of ground floor and upper floor lounges and hallways',
        'Master suite and all guest bedroom detailing, closet dusting, and floor polish',
        'Deep kitchen degreasing, extractor hood wipe, sink and counter sterilization',
        'Comprehensive bathroom scrub, lime-scale removal, and mirrors polished',
        'Grand staircase polishing, balustrades, and chandelier/light fixture dusting',
        'Balconies, exterior verandas, and compound perimeter sweeping',
      ];
    }
    if (sName.includes('bungalow')) {
      return [
        'All single-level bedrooms, living room, and dining hall scrubbing',
        'Bathroom tiles, toilet seats, taps, and vanity disinfection',
        'Kitchen surfaces, grease splatters, kitchen cabinets, and sink scrubbing',
        'Window panes, insect screens, and window track cleaning',
        'Floor mopping with hospital-grade disinfectant and polishing',
        'Front veranda and backyard entrance washdown',
      ];
    }
    if (sName.includes('self-contain') || sName.includes('bq')) {
      return [
        'Complete single-room or BQ living space detailing and cobweb removal',
        'Full bathroom scrubdown: toilet bowl, shower floor, and washbasin',
        'Kitchenette counter, cooking area, and sink descaling',
        'Wardrobe exteriors and door frame dusting',
        'Floor washing, stain removal, and fresh fragrance application',
      ];
    }
    if (sName.includes('office')) {
      return [
        'Individual workstations, desks, executive chairs, and phone sanitization',
        'Boardrooms and conference table polish, whiteboard cleaning',
        'Restrooms continuous disinfection, hand dryers, and mirror polishing',
        'Kitchenette / breakroom coffee station and microwave cleaning',
        'Trash bin emptying, recycling segregation, and fresh bin liners',
        'Carpet vacuuming and high-traffic corridor floor buffing',
      ];
    }
    if (sName.includes('school')) {
      return [
        'Classroom desks, student chairs, blackboards/whiteboards wipe-down',
        'Child-safe non-toxic disinfectant treatment across all high-touch surfaces',
        'Student and staff restrooms deep steaming and odor control',
        'Hallway, laboratory, and library floor wash and polish',
        'Cafeteria tables and seating sanitization',
      ];
    }
    if (sName.includes('event')) {
      return [
        'Pre-event hall detailing, staging, and seating arrangement dustdown',
        'Post-event prompt cleanup, waste bagging, and disposal handling',
        'Banquet floor deep mopping, stain scrub, and perimeter cleaning',
        'Restrooms rapid turnaround and replenishing',
        'Entryway glass doors and facade polishing',
      ];
    }
    if (sName.includes('post-construction')) {
      return [
        'Heavy drywall dust extraction and fine airborne particulate removal',
        'Paint splatters, cement residue, and grout haze scraping from tiles',
        'Protective film and manufacturer sticker removal from windows & fixtures',
        'Inside and outside kitchen cabinets, wardrobes, and electrical panels',
        'Multiple passes of wet scrubbing and industrial HEPA vacuuming',
      ];
    }
    if (sName.includes('move-in') || sName.includes('move-out')) {
      return [
        'Inside and outside of all kitchen cabinets, drawers, and pantry shelves',
        'Inside oven, refrigerator, microwave, and appliance surrounds',
        'Baseboards, door trims, light switches, and wall spot cleaning',
        'Full bathroom descale and deep sanitization for instant occupancy',
        'Tile grout brightening and fresh air ozone freshening',
      ];
    }
    if (sName.includes('fumigation')) {
      return [
        'Targeted pest inspection for cockroaches, mosquitoes, bedbugs, and rodents',
        'Application of WHO-approved eco-friendly and odorless chemicals',
        'Drain, ceiling, and perimeter barrier protection',
        'Preventative residual treatment with safety clearance instructions',
      ];
    }
    return [
      'Comprehensive dusting and cobweb removal across all rooms',
      'Surface sanitization and antibacterial wipe-down',
      'Bathroom deep scrub and lime-scale removal',
      'Kitchen degreasing and appliance exterior polishing',
      'Floor vacuuming, mopping, and fragrance enhancement',
    ];
  };

  const inclusions = getInclusions(service);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1E22]/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-[#E5E2D8] my-8 transition-all animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-stone-100">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949]">
                {service.category} Cleaning
              </span>
              <span className="flex items-center gap-1 text-xs text-stone-500 font-medium">
                <Clock className="w-3.5 h-3.5 text-[#7A6600]" />
                {service.duration}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1E22]">
              {service.serviceName}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-[#1C1E22] hover:bg-stone-100 transition-colors"
            title="Close information"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="py-5 space-y-6 text-stone-700">
          {/* Description */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1.5">
              Service Overview
            </h4>
            <p className="text-sm leading-relaxed text-stone-600">
              {service.description}
            </p>
          </div>

          {/* Pricing Highlight */}
          <div className="bg-[#FEFCE8] rounded-2xl p-4 border border-[#F5D949] flex items-center justify-between">
            <div>
              <span className="text-xs text-stone-500 font-medium block">
                Standard Starting Rate
              </span>
              <span className="text-2xl font-bold text-[#1C1E22] tabular-nums">
                ₦{service.basePrice.toLocaleString()}
              </span>
            </div>
            <div className="text-right text-xs text-stone-500">
              <span className="font-bold text-[#7A6600] block">All Inclusive</span>
              <span>Labor, detergents & equipment</span>
            </div>
          </div>

          {/* What Is Included */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#7A6600]" />
              <span>What Is Included in This Cleaning:</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {inclusions.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl border border-[#E5E2D8] bg-[#FAF9F5] flex items-start gap-2 text-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#E6BD00] shrink-0 mt-0.5" />
                  <span className="text-stone-700 leading-snug">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Standards & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
            <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E2D8] flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#7A6600] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#1C1E22] block">Trained & Insured Team</span>
                <span className="text-stone-500">Background-checked cleaners with industrial equipment.</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E2D8] flex items-start gap-2.5">
              <MapPin className="w-5 h-5 text-[#7A6600] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#1C1E22] block">Abuja Operations Hub</span>
                <span className="text-stone-500">Fast dispatch across Abuja metropolis and surrounding districts.</span>
              </div>
            </div>
          </div>

          {/* Direct Contact Inquiries */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100 text-xs text-stone-600">
            <div className="flex items-center gap-4">
              <a
                href="tel:+2347035308010"
                className="flex items-center gap-1.5 text-[#1C1E22] font-bold hover:text-[#7A6600] hover:underline"
              >
                <Phone className="w-3.5 h-3.5 text-[#7A6600]" />
                <span>+234 703 530 8010</span>
              </a>
              <a
                href="mailto:vatitilayo@gmail.com"
                className="flex items-center gap-1.5 text-[#1C1E22] font-bold hover:text-[#7A6600] hover:underline"
              >
                <Mail className="w-3.5 h-3.5 text-[#7A6600]" />
                <span>vatitilayo@gmail.com</span>
              </a>
            </div>
            <span className="text-stone-400 text-[11px]">Instant online booking available</span>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 transition-colors"
          >
            Close
          </button>
          <button
            id={`btn-modal-book-${service.serviceId}`}
            type="button"
            onClick={() => {
              onClose();
              onBook(service);
            }}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1C1E22] text-white text-xs font-bold hover:bg-[#111215] transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <span>Book This Service (₦{service.basePrice.toLocaleString()})</span>
            <ArrowRight className="w-4 h-4 text-[#FFD500]" />
          </button>
        </div>
      </div>
    </div>
  );
};
