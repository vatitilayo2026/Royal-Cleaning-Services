import React, { useState } from 'react';
import { CleaningService } from '../types';
import { ServiceCard } from '../components/ServiceCard';
import { Search, MapPin, Phone, Mail, ArrowRight } from 'lucide-react';
import apartmentLivingImg from '../assets/images/cleaned_apartment_living_1796405018108.jpg';
import executiveOfficeImg from '../assets/images/cleaned_executive_office_1796405019491.jpg';

interface ServicesViewProps {
  services: CleaningService[];
  onSelectService: (service: CleaningService) => void;
  onViewInfo?: (service: CleaningService) => void;
}

export const ServicesView: React.FC<ServicesViewProps> = ({
  services,
  onSelectService,
  onViewInfo,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredServices = services.filter((s) => {
    if (!s.active) return false;
    const matchesCategory =
      selectedCategory === 'All' || s.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesQuery =
      s.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-[#7A6600] uppercase tracking-wider">
          <MapPin className="w-3.5 h-3.5 text-[#E6BD00]" />
          <span>Professional Cleaning Services · Abuja</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1E22]">
          Cleaning Services & Pricing Catalogue
        </h1>
        <p className="text-sm text-stone-600 font-accent text-lg">
          Select your residential or commercial space for transparent pricing, instant booking, and comprehensive details
        </p>

        {/* Quick Contact & Location Bar */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs text-stone-600 font-medium">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#E6BD00]" />
            Abuja, Nigeria
          </span>
          <span aria-hidden="true">·</span>
          <a
            href="tel:+2347035308010"
            className="flex items-center gap-1 text-[#1C1E22] hover:text-[#7A6600] hover:underline font-bold"
          >
            <Phone className="w-3.5 h-3.5 text-[#E6BD00]" />
            +234 703 530 8010
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="mailto:vatitilayo@gmail.com"
            className="flex items-center gap-1 text-[#1C1E22] hover:text-[#7A6600] hover:underline font-bold"
          >
            <Mail className="w-3.5 h-3.5 text-[#E6BD00]" />
            vatitilayo@gmail.com
          </a>
        </div>
      </div>

      {/* Visual Highlight: Cleaned Apartments & Offices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div
          onClick={() => setSelectedCategory('Residential')}
          className="bg-white rounded-2xl border border-[#E5E2D8] overflow-hidden shadow-xs hover:border-[#F2C900] transition-all cursor-pointer group flex flex-col sm:flex-row"
        >
          <div className="sm:w-48 h-44 sm:h-auto shrink-0 overflow-hidden bg-stone-100">
            <img
              src={apartmentLivingImg}
              alt="Freshly cleaned residential apartment living room"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            />
          </div>
          <div className="p-5 flex flex-col justify-between">
            <div>
              <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949]">
                Residential
              </span>
              <h3 className="font-display text-lg font-bold text-[#1C1E22] mt-2">
                Cleaned Apartments & Homes
              </h3>
              <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                Terrace, Duplex, Bungalow, and BQ / Self-Contain residences detailed from floors to ceilings.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#7A6600] mt-3 group-hover:underline">
              <span>Filter Residential Services</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>

        <div
          onClick={() => setSelectedCategory('Commercial')}
          className="bg-white rounded-2xl border border-[#E5E2D8] overflow-hidden shadow-xs hover:border-[#F2C900] transition-all cursor-pointer group flex flex-col sm:flex-row"
        >
          <div className="sm:w-48 h-44 sm:h-auto shrink-0 overflow-hidden bg-stone-100">
            <img
              src={executiveOfficeImg}
              alt="Freshly cleaned corporate office boardroom"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            />
          </div>
          <div className="p-5 flex flex-col justify-between">
            <div>
              <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949]">
                Commercial
              </span>
              <h3 className="font-display text-lg font-bold text-[#1C1E22] mt-2">
                Cleaned Offices & Workspaces
              </h3>
              <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                Executive boardrooms, workstations, glass partitions, schools, and event centres kept immaculate.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#7A6600] mt-3 group-hover:underline">
              <span>Filter Commercial Services</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#E5E2D8] shadow-xs">
        {/* Category Buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {['All', 'Residential', 'Commercial', 'Additional'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat
                  ? 'bg-[#1C1E22] text-[#FFD500] shadow-xs'
                  : 'bg-[#F4F3EE] text-stone-700 hover:bg-[#FFF4B2] hover:text-[#1C1E22]'
              }`}
            >
              {cat === 'All' ? 'All Services' : cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search (e.g. Terrace, Duplex, Bungalow)..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:border-[#E6BD00]"
          />
        </div>
      </div>

      {/* Services Grid */}
      {filteredServices.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#E5E2D8] p-8">
          <p className="text-sm text-stone-500 font-semibold">
            No services found matching your criteria.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="mt-3 text-xs text-[#7A6600] font-bold underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <ServiceCard
              key={service.serviceId}
              service={service}
              onSelect={onSelectService}
              onViewInfo={onViewInfo}
            />
          ))}
        </div>
      )}
    </div>
  );
};
