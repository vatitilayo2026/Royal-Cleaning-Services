import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CleaningService, ServiceRequest } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { INITIAL_SERVICES } from '../lib/seedData';
import { X, Clock, Briefcase, CheckCircle2, ShieldAlert, ChevronDown, Check, Search } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  selectedService: CleaningService | null;
  servicesList: CleaningService[];
  onClose: () => void;
  onSubmit: (requestData: Omit<ServiceRequest, 'requestId' | 'createdAt' | 'updatedAt' | 'sheetRowId'>) => Promise<string>;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  selectedService,
  servicesList,
  onClose,
  onSubmit,
}) => {
  const { currentUser, userProfile } = useAuth();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [propertyType, setPropertyType] = useState('Residential');
  const [address, setAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('09:00 AM');
  const [roomsOrSpaces, setRoomsOrSpaces] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    requestId: string;
    serviceName: string;
    preferredDate: string;
  } | null>(null);

  // Service Type Dropdown & Options State
  const [isServiceDropdownOpen, setIsServiceDropdownOpen] = useState(false);
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState<string>('All');
  const [serviceSearch, setServiceSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsServiceDropdownOpen(false);
      }
    };
    if (isServiceDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isServiceDropdownOpen]);

  // Guaranteed service list fallback
  const availableServices = useMemo(
    () => (servicesList && servicesList.length > 0 ? servicesList : INITIAL_SERVICES),
    [servicesList]
  );

  const mapServiceToPropertyType = (srv: Pick<CleaningService, 'serviceName' | 'category'>) => {
    const name = srv.serviceName.toLowerCase();
    if (name.includes('terrace')) return 'Terrace';
    if (name.includes('duplex')) return 'Duplex';
    if (name.includes('bungalow')) return 'Bungalow';
    if (name.includes('bq') || name.includes('self-contain')) return 'BQ / Self-Contain';
    if (name.includes('office')) return 'Office';
    if (name.includes('school')) return 'School';
    if (name.includes('event')) return 'Event Centre';
    if (name.includes('move-in')) return 'Move-In Cleaning';
    if (name.includes('move-out')) return 'Move-Out Cleaning';
    if (name.includes('deep')) return 'Deep Cleaning';
    if (name.includes('post-construction')) return 'Post-Construction';
    if (name.includes('fumigation')) return 'Fumigation';
    return 'Custom Service';
  };

  // Sync initial state when modal opens
  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSuccessInfo(null);
      setIsServiceDropdownOpen(false);
      setServiceSearch('');

      if (userProfile) {
        setCustomerName(userProfile.fullName || '');
        setCustomerPhone(userProfile.phone || '');
        setCustomerEmail(userProfile.email || '');
      } else if (currentUser) {
        setCustomerName(currentUser.displayName || '');
        setCustomerEmail(currentUser.email || '');
      }

      if (selectedService) {
        setServiceId(selectedService.serviceId);
        setPropertyType(mapServiceToPropertyType(selectedService));
        setServiceCategoryFilter(selectedService.category);
      } else if (availableServices.length > 0) {
        setServiceId(availableServices[0].serviceId);
        setPropertyType(mapServiceToPropertyType(availableServices[0]));
      }

      // Default preferred date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setPreferredDate(tomorrow.toISOString().split('T')[0]);
    }
  }, [isOpen, selectedService, userProfile, currentUser, availableServices]);

  if (!isOpen) return null;

  const currentServiceObj = availableServices.find((s) => s.serviceId === serviceId) || selectedService || availableServices[0];
  const currentPrice = currentServiceObj?.basePrice || 0;

  const filteredServicesForDropdown = availableServices.filter((srv) => {
    if (!srv.active) return false;
    const matchesCat =
      serviceCategoryFilter === 'All' || srv.category.toLowerCase() === serviceCategoryFilter.toLowerCase();
    const matchesSearch =
      srv.serviceName.toLowerCase().includes(serviceSearch.toLowerCase()) ||
      srv.description.toLowerCase().includes(serviceSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerName.trim() || !customerPhone.trim() || !address.trim() || !preferredDate) {
      setError('Please fill in all required fields (Name, Phone, Address, Preferred Date).');
      return;
    }

    setIsSubmitting(true);
    try {
      const generatedId = await onSubmit({
        customerId: currentUser?.uid || 'guest-' + Date.now(),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        serviceId: currentServiceObj?.serviceId || 'srv-custom',
        serviceName: currentServiceObj?.serviceName || 'Custom Cleaning',
        propertyType,
        address: address.trim(),
        preferredDate,
        preferredTime,
        roomsOrSpaces: roomsOrSpaces.trim() || 'Standard area',
        specialInstructions: specialInstructions.trim(),
        estimatedPrice: currentPrice,
        amountDue: currentPrice,
        amountPaid: 0,
        balance: currentPrice,
        paymentStatus: 'Pending',
        requestStatus: 'REQUESTED',
      });

      setSuccessInfo({
        requestId: generatedId,
        serviceName: currentServiceObj?.serviceName || 'Cleaning Service',
        preferredDate,
      });
    } catch (err: any) {
      let msg = err?.message || 'Something went wrong. Please try again.';
      try {
        if (typeof msg === 'string' && msg.startsWith('{')) {
          const parsed = JSON.parse(msg);
          msg = parsed.error || msg;
        }
      } catch {}
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1E22]/55 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-xl border border-[#E5E2D8] my-8 transition-all">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1C1E22]">
              Book a Cleaning
            </h2>
            <p className="text-xs text-stone-500 font-accent text-base">
              Prompt, reliable care for your space
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-[#1C1E22] hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Screen */}
        {successInfo ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9 text-[#7A6600]" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-[#1C1E22]">
                Your cleaning request has been received.
              </h3>
              <p className="text-xs text-stone-600">
                Our operations team will confirm your booking and reach out shortly.
              </p>
            </div>

            <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E5E2D8] text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Request ID:</span>
                <span className="font-bold text-[#1C1E22]">{successInfo.requestId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Selected Service:</span>
                <span className="font-semibold text-[#1C1E22]">{successInfo.serviceName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Requested Date:</span>
                <span className="font-medium text-[#1C1E22]">{successInfo.preferredDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Current Status:</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949]">
                  Requested ⏳
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-[#1C1E22] text-white font-semibold text-sm hover:bg-[#111215] transition-colors"
            >
              Done & Return
            </button>
          </div>
        ) : (
          /* Booking Form */
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {error && (
              <div className="p-3 bg-[#FEFCE8] border border-[#F5D949] rounded-xl text-xs text-[#1C1E22] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 text-[#7A6600]" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Customer Name */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#F2C900] focus:ring-1 focus:ring-[#F2C900]"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+234 800 000 0000"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#F2C900] focus:ring-1 focus:ring-[#F2C900]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#F2C900] focus:ring-1 focus:ring-[#F2C900]"
                />
              </div>

              {/* Service Selection */}
              <div className="relative" ref={dropdownRef}>
                <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center justify-between">
                  <span>Service Type *</span>
                  <span className="text-[11px] text-[#7A6600] font-bold">
                    {currentServiceObj ? `Starting at ₦${currentServiceObj.basePrice.toLocaleString()}` : ''}
                  </span>
                </label>

                {/* Primary Button for Service Type to show options */}
                <button
                  id="btn-service-type"
                  type="button"
                  onClick={() => setIsServiceDropdownOpen((prev) => !prev)}
                  className={`w-full px-3 py-2.5 rounded-xl border text-left flex items-center justify-between transition-all bg-white shadow-2xs ${
                    isServiceDropdownOpen
                      ? 'border-[#F2C900] ring-2 ring-[#FFF4B2]'
                      : 'border-stone-300 hover:border-[#F2C900]'
                  }`}
                  aria-haspopup="listbox"
                  aria-expanded={isServiceDropdownOpen}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-1">
                    <div className="w-7 h-7 rounded-lg bg-[#FFF4B2] text-[#1C1E22] flex items-center justify-center shrink-0 font-bold text-xs border border-[#F5D949]">
                      <Briefcase className="w-3.5 h-3.5 text-[#7A6600]" />
                    </div>
                    <div className="min-w-0 truncate">
                      <div className="font-bold text-[#1C1E22] text-xs sm:text-sm truncate flex items-center gap-1.5">
                        <span className="truncate">{currentServiceObj?.serviceName || 'Choose Service Type'}</span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-stone-100 text-stone-600 border border-stone-200 shrink-0">
                          {currentServiceObj?.category || propertyType}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-500 truncate flex items-center gap-1 mt-0.5">
                        <span className="font-bold text-[#7A6600]">
                          ₦{(currentServiceObj?.basePrice || 0).toLocaleString()}
                        </span>
                        <span>•</span>
                        <span>{currentServiceObj?.duration || 'Standard'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 pl-1">
                    <span className="text-[10px] sm:text-[11px] font-bold text-[#7A6600] bg-[#FEFCE8] px-2 py-0.5 rounded-md border border-[#F5D949] hidden sm:inline-block">
                      {isServiceDropdownOpen ? 'Hide' : 'Show Options'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#1C1E22] transition-transform duration-200 ${
                        isServiceDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                {/* Dropdown Menu Showing Service Options */}
                {isServiceDropdownOpen && (
                  <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-white rounded-2xl border border-[#E5E2D8] shadow-2xl p-3 max-h-96 overflow-y-auto space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-150">
                    {/* Category Filter Pills & Search */}
                    <div className="space-y-2 pb-2 border-b border-stone-100">
                      <div className="flex items-center justify-between text-xs font-bold text-[#1C1E22]">
                        <span>Select Service Option</span>
                        <span className="text-[11px] text-stone-400 font-normal">
                          {filteredServicesForDropdown.length} option{filteredServicesForDropdown.length === 1 ? '' : 's'}
                        </span>
                      </div>

                      {/* Category Filter Buttons */}
                      <div className="flex flex-wrap gap-1">
                        {(['All', 'Residential', 'Commercial', 'Additional'] as const).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setServiceCategoryFilter(cat)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors ${
                              serviceCategoryFilter === cat
                                ? 'bg-[#1C1E22] text-white'
                                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      {/* Search in options */}
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={serviceSearch}
                          onChange={(e) => setServiceSearch(e.target.value)}
                          placeholder="Search (e.g. Duplex, Office, Move-in)..."
                          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-[#F2C900]"
                          autoFocus
                        />
                      </div>
                    </div>

                    {/* Options List */}
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                      {filteredServicesForDropdown.length === 0 ? (
                        <div className="text-center py-6 text-xs text-stone-400">
                          No service options found matching "{serviceSearch}".
                        </div>
                      ) : (
                        filteredServicesForDropdown.map((srv) => {
                          const isSelected = srv.serviceId === (currentServiceObj?.serviceId || serviceId);
                          return (
                            <button
                              key={srv.serviceId}
                              id={`option-service-${srv.serviceId}`}
                              type="button"
                              onClick={() => {
                                setServiceId(srv.serviceId);
                                setPropertyType(mapServiceToPropertyType(srv));
                                setIsServiceDropdownOpen(false);
                              }}
                              className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start justify-between gap-2.5 ${
                                isSelected
                                  ? 'border-[#F2C900] bg-[#FEFCE8]'
                                  : 'border-stone-100 hover:border-stone-300 hover:bg-stone-50'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-bold text-xs text-[#1C1E22]">
                                    {srv.serviceName}
                                  </span>
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-stone-100 text-stone-600 font-semibold">
                                    {srv.category}
                                  </span>
                                  <span className="text-[10px] text-stone-400 font-medium flex items-center gap-0.5">
                                    <Clock className="w-2.5 h-2.5 inline text-[#7A6600]" />
                                    {srv.duration}
                                  </span>
                                </div>
                                <p className="text-[10px] text-stone-500 mt-1 line-clamp-2 leading-relaxed">
                                  {srv.description}
                                </p>
                              </div>

                              <div className="text-right shrink-0 flex flex-col items-end justify-between pl-1">
                                <span className="font-bold text-xs text-[#7A6600] tabular-nums">
                                  ₦{srv.basePrice.toLocaleString()}
                                </span>
                                {isSelected ? (
                                  <span className="mt-1 w-5 h-5 rounded-full bg-[#1C1E22] text-[#FFD500] flex items-center justify-center">
                                    <Check className="w-3 h-3" />
                                  </span>
                                ) : (
                                  <span className="mt-1 text-[10px] font-semibold text-[#7A6600]">
                                    Select
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* Hidden accessible select for native form synchronization */}
                <select
                  tabIndex={-1}
                  aria-hidden="true"
                  value={currentServiceObj?.serviceId || serviceId}
                  onChange={(e) => {
                    setServiceId(e.target.value);
                    const match = availableServices.find((s) => s.serviceId === e.target.value);
                    if (match) setPropertyType(mapServiceToPropertyType(match));
                  }}
                  className="sr-only"
                >
                  {availableServices.map((srv) => (
                    <option key={srv.serviceId} value={srv.serviceId}>
                      {srv.serviceName} ({srv.category})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Property Type */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Property / Building Type *
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-[#F2C900]"
                >
                  <optgroup label="Residential">
                    <option value="Terrace">Terrace (Residential)</option>
                    <option value="Duplex">Duplex (Residential)</option>
                    <option value="Bungalow">Bungalow (Residential)</option>
                    <option value="BQ / Self-Contain">BQ / Self-Contain (Residential)</option>
                  </optgroup>
                  <optgroup label="Commercial">
                    <option value="Office">Office / Corporate</option>
                    <option value="School">School / Academic</option>
                    <option value="Event Centre">Event Centre / Hall</option>
                  </optgroup>
                  <optgroup label="Additional Services">
                    <option value="Move-In Cleaning">Move-In Cleaning</option>
                    <option value="Move-Out Cleaning">Move-Out Cleaning</option>
                    <option value="Deep Cleaning">Deep Cleaning</option>
                    <option value="Post-Construction">Post-Construction</option>
                    <option value="Fumigation">Fumigation & Pest Control</option>
                    <option value="Custom Service">Custom / Other</option>
                  </optgroup>
                </select>
              </div>

              {/* Number of Rooms/Spaces */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Number of Rooms / Spaces
                </label>
                <input
                  type="text"
                  value={roomsOrSpaces}
                  onChange={(e) => setRoomsOrSpaces(e.target.value)}
                  placeholder="e.g. 4 Bedrooms, 2 Parlours, BQ"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#F2C900]"
                />
              </div>
            </div>

            {/* Property Address */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Property Address in Abuja *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. House 12, Road 4, Abuja"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#F2C900]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Preferred Date */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Preferred Cleaning Date *
                </label>
                <input
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#F2C900]"
                />
              </div>

              {/* Preferred Time */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Preferred Time
                </label>
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-[#F2C900]"
                >
                  <option value="08:00 AM">08:00 AM (Early Morning)</option>
                  <option value="09:00 AM">09:00 AM (Morning)</option>
                  <option value="11:00 AM">11:00 AM (Late Morning)</option>
                  <option value="01:00 PM">01:00 PM (Afternoon)</option>
                  <option value="03:00 PM">03:00 PM (Late Afternoon)</option>
                  <option value="06:00 PM">06:00 PM (Evening / After Hours)</option>
                </select>
              </div>
            </div>

            {/* Special Instructions */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Special Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Specific surface care, access gate notes, priority areas..."
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#F2C900]"
              />
            </div>

            {/* Price & Summary notice */}
            <div className="p-3 bg-[#FEFCE8] rounded-xl border border-[#F5D949] flex items-center justify-between text-xs">
              <div>
                <span className="text-stone-600 block">Estimated Service Price:</span>
                <span className="font-bold text-[#1C1E22] text-base tabular-nums">
                  {currentPrice > 0 ? `₦${currentPrice.toLocaleString()}` : '₦0 (Placeholder / Free Quote)'}
                </span>
              </div>
              <div className="text-right text-stone-500">
                <span>Initial Payment Status:</span>
                <span className="font-semibold text-[#7A6600] block">Pending ⏳</span>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-[#1C1E22] text-white font-bold text-sm shadow-md hover:bg-[#111215] disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-4 w-4 border-2 border-[#FFD500] border-t-transparent rounded-full animate-spin"></span>
                    <span>Submitting request...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#FFD500]" />
                    <span>Submit Cleaning Request</span>
                  </>
                )}
              </button>
            </div>

            {/* Direct Assistance Note */}
            <div className="pt-2 text-center text-[11px] text-stone-500">
              <span>Need immediate assistance or custom quotation? </span>
              <a href="tel:+2347035308010" className="font-bold text-[#1C1E22] hover:text-[#7A6600] hover:underline">
                Call +234 703 530 8010
              </a>
              <span> or email </span>
              <a href="mailto:vatitilayo@gmail.com" className="font-bold text-[#1C1E22] hover:text-[#7A6600] hover:underline">
                vatitilayo@gmail.com
              </a>
              <span className="block text-stone-400 mt-0.5">Abuja, Nigeria</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
