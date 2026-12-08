import React, { useState } from 'react';
import { CleaningService } from '../types';
import { INITIAL_SERVICES } from '../lib/seedData';
import {
  ArrowRight,
  CheckCircle2,
  Home,
  Building2,
  GraduationCap,
  PartyPopper,
  Wrench,
  ChevronDown,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import apartmentLivingImg from '../assets/images/cleaned_apartment_living_1796405018108.jpg';
import apartmentKitchenImg from '../assets/images/cleaned_apartment_kitchen_1796405018440.jpg';
import executiveOfficeImg from '../assets/images/cleaned_executive_office_1796405019491.jpg';
import openOfficeImg from '../assets/images/cleaned_open_office_1796405019163.jpg';

interface HomeViewProps {
  services: CleaningService[];
  onBookNow: (service?: CleaningService) => void;
  onViewServices: () => void;
  onViewInfo?: (service: CleaningService) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  services,
  onBookNow,
  onViewServices,
  onViewInfo,
}) => {
  const [expandedType, setExpandedType] = useState<string | null>('house');

  const effectiveServices = services && services.length > 0 ? services : INITIAL_SERVICES;

  const getServicesForType = (typeKey: string) => {
    switch (typeKey) {
      case 'house':
        return effectiveServices
          .filter(
            (s) =>
              s.category === 'Residential' ||
              ['srv-terrace', 'srv-duplex', 'srv-bungalow', 'srv-bq-self-contain', 'srv-self-contain'].includes(s.serviceId)
          )
          .sort((a, b) => {
            const order = ['terrace', 'duplex', 'bungalow', 'bq', 'self'];
            const aIdx = order.findIndex((k) => a.serviceName.toLowerCase().includes(k));
            const bIdx = order.findIndex((k) => b.serviceName.toLowerCase().includes(k));
            return (aIdx === -1 ? 99 : aIdx) - (bIdx === -1 ? 99 : bIdx);
          });
      case 'office':
        return effectiveServices.filter((s) => s.serviceId === 'srv-office' || s.serviceName.toLowerCase().includes('office'));
      case 'school':
        return effectiveServices.filter((s) => s.serviceId === 'srv-school' || s.serviceName.toLowerCase().includes('school'));
      case 'event':
        return effectiveServices.filter((s) => s.serviceId === 'srv-event-centre' || s.serviceName.toLowerCase().includes('event'));
      case 'other':
        return effectiveServices.filter(
          (s) =>
            s.category === 'Additional' ||
            ['srv-move-in', 'srv-move-out', 'srv-deep-cleaning', 'srv-post-construction', 'srv-fumigation', 'srv-custom-cleaning'].includes(s.serviceId)
        );
      default:
        return [];
    }
  };

  const toggleType = (typeKey: string) => {
    setExpandedType((prev) => (prev === typeKey ? null : typeKey));
  };

  return (
    <div className="space-y-20 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-24 border-b border-[#E5E2D8] bg-linear-to-b from-white/95 via-[#FEFCE8]/70 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            {/* Location Metadata Line */}
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#7A6600] tracking-wide uppercase">
              <MapPin className="w-3.5 h-3.5 text-[#E6BD00]" />
              <span>Abuja, Nigeria</span>
              <span className="text-stone-400" aria-hidden="true">·</span>
              <span className="text-stone-600">Vetted Cleaning Specialists</span>
            </div>

            {/* Headline */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1C1E22] tracking-tight leading-tight text-balance">
              Professional Cleaning. Beautifully Done.
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-stone-600 max-w-2xl mx-auto leading-relaxed">
              Premium residential & commercial cleaning for Terrace, Duplex, Bungalow, BQ / Self-Contain, Offices, and Events.
            </p>

            {/* Quick Contact Line */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-[#1C1E22]">
              <a
                href="tel:+2347035308010"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-[#E5E2D8] hover:border-[#E6BD00] transition-all shadow-2xs"
              >
                <Phone className="w-3.5 h-3.5 text-[#E6BD00]" />
                <span>+234 703 530 8010</span>
              </a>
              <a
                href="mailto:vatitilayo@gmail.com"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-[#E5E2D8] hover:border-[#E6BD00] transition-all shadow-2xs"
              >
                <Mail className="w-3.5 h-3.5 text-[#E6BD00]" />
                <span>vatitilayo@gmail.com</span>
              </a>
            </div>

            {/* Hero CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <button
                id="btn-hero-book"
                onClick={() => onBookNow()}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#1C1E22] text-white font-bold text-sm shadow-md hover:bg-[#111215] hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>Book a Cleaning</span>
                <ArrowRight className="w-4 h-4 text-[#FFD500]" />
              </button>

              <button
                id="btn-hero-services"
                onClick={onViewServices}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#FFF4B2] border border-[#F2C900] text-[#1C1E22] font-bold text-sm hover:bg-[#FFE96B] transition-all flex items-center justify-center"
              >
                View Service Catalogue
              </button>
            </div>

            {/* Trust points */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-stone-600 font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#E6BD00]" />
                Transparent Upfront Pricing
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#E6BD00]" />
                Trained & Insured Cleaners
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#E6BD00]" />
                100% Satisfaction Guarantee
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED SECTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-display text-3xl font-bold text-[#1C1E22]">
            Specialized Cleaning Across Every Space
          </h2>
          <p className="text-sm text-[#7A6600] mt-2 font-accent text-base">
            From self-contain apartments to grand event auditoriums
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 items-start">
          {[
            {
              key: 'house',
              title: 'House Cleaning',
              icon: Home,
              desc: 'Terrace, Duplex, Bungalow, and BQ / Self-Contain scrubbed to perfection.',
              options: getServicesForType('house'),
            },
            {
              key: 'office',
              title: 'Office Cleaning',
              icon: Building2,
              desc: 'Commercial corporate buildings, executive suites, desks, restrooms, and boardrooms.',
              options: getServicesForType('office'),
            },
            {
              key: 'school',
              title: 'School Cleaning',
              icon: GraduationCap,
              desc: 'Safe, certified sanitization for classrooms, labs, libraries, cafeterias, and corridors.',
              options: getServicesForType('school'),
            },
            {
              key: 'event',
              title: 'Event Centres',
              icon: PartyPopper,
              desc: 'Pre-event spotless floor detailing and rapid post-reception waste cleanup.',
              options: getServicesForType('event'),
            },
            {
              key: 'other',
              title: 'Other Services',
              icon: Wrench,
              desc: 'Move-in/out deep cleans, post-construction rubble scrubdown, and fumigation.',
              options: getServicesForType('other'),
            },
          ].map((typeCard) => {
            const Icon = typeCard.icon;
            const isExpanded = expandedType === typeCard.key;
            return (
              <div
                key={typeCard.key}
                id={`card-service-type-${typeCard.key}`}
                className={`bg-white p-5 rounded-2xl border transition-all flex flex-col text-center items-center shadow-xs ${
                  isExpanded
                    ? 'border-[#1C1E22] ring-2 ring-[#F5D949] shadow-md'
                    : 'border-[#E5E2D8] hover:border-[#F2C900] hover:shadow-sm'
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-[#FFF4B2] text-[#7A6600] border border-[#F5D949] flex items-center justify-center mb-3">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-base text-[#1C1E22]">{typeCard.title}</h3>
                <p className="text-xs text-stone-500 mt-1.5 leading-relaxed">
                  {typeCard.desc}
                </p>

                {/* The Service Type Button to Show Options */}
                <button
                  id={`btn-service-type-${typeCard.key}`}
                  type="button"
                  onClick={() => toggleType(typeCard.key)}
                  className={`mt-4 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 w-full justify-center ${
                    isExpanded
                      ? 'bg-[#1C1E22] text-[#FFD500]'
                      : 'bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949] hover:bg-[#FFE96B]'
                  }`}
                  aria-expanded={isExpanded}
                >
                  <span>{isExpanded ? 'Hide Options' : `Show Options (${typeCard.options.length})`}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Expanded Options List */}
                {isExpanded && (
                  <div className="w-full mt-3 pt-3 border-t border-stone-100 space-y-2 text-left animate-in fade-in duration-150">
                    <span className="block text-[11px] font-bold text-stone-400 uppercase tracking-wider text-center">
                      Available Options
                    </span>
                    {typeCard.options.map((opt) => (
                      <div
                        key={opt.serviceId}
                        className="p-2 rounded-xl border border-[#ECE9E0] bg-[#FAF9F5] hover:bg-white hover:border-[#E6BD00] transition-all flex items-center justify-between gap-1.5"
                      >
                        <div
                          className="min-w-0 flex-1 cursor-pointer"
                          onClick={() => onViewInfo && onViewInfo(opt)}
                          title="Click to view full service information"
                        >
                          <div className="font-bold text-xs text-[#1C1E22] truncate hover:text-[#7A6600]">
                            {opt.serviceName}
                          </div>
                          <div className="text-[10px] text-[#7A6600] font-bold tabular-nums">
                            ₦{opt.basePrice.toLocaleString()}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {onViewInfo && (
                            <button
                              id={`btn-info-opt-${opt.serviceId}`}
                              type="button"
                              onClick={() => onViewInfo(opt)}
                              className="px-2 py-1 rounded-lg border border-[#DDD9CE] hover:border-[#E6BD00] hover:bg-[#FEFCE8] text-[#1C1E22] text-[10px] font-bold transition-colors"
                              title="Obtain information"
                            >
                              Info
                            </button>
                          )}

                          <button
                            id={`btn-book-opt-${opt.serviceId}`}
                            type="button"
                            onClick={() => onBookNow(opt)}
                            className="px-2.5 py-1 rounded-lg bg-[#1C1E22] hover:bg-[#111215] text-white text-[10px] font-bold transition-colors shadow-2xs"
                          >
                            Book
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => onBookNow(typeCard.options[0])}
                      className="w-full text-center text-[11px] font-bold text-[#7A6600] hover:text-[#1C1E22] hover:underline pt-1 block"
                    >
                      Book {typeCard.title} →
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CLEANED APARTMENTS & OFFICES SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#7A6600]">
              Our Work Showcase
            </span>
            <h2 className="font-display text-3xl font-bold text-[#1C1E22] mt-1">
              Cleaned Apartments & Corporate Offices
            </h2>
            <p className="text-sm text-stone-600 mt-1.5 max-w-2xl">
              See the crisp, spotless standard our Abuja cleaning teams deliver across luxury residential apartments and modern commercial workspaces.
            </p>
          </div>
          <button
            type="button"
            onClick={onViewServices}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1C1E22] hover:text-[#7A6600] transition-colors shrink-0"
          >
            <span>Browse Full Service Catalogue</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#E6BD00]" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              id: 'showcase-apt-living',
              image: apartmentLivingImg,
              category: 'Cleaned Apartment',
              title: 'Modern Living Lounge & Stone Floors',
              desc: 'Streak-free floor polishing, glass detailing, upholstery vacuuming, and sunlit surface sanitization for Terrace and Duplex homes.',
              targetServiceId: 'srv-duplex',
            },
            {
              id: 'showcase-apt-kitchen',
              image: apartmentKitchenImg,
              category: 'Cleaned Apartment',
              title: 'Duplex Kitchen & Dining Detailing',
              desc: 'Deep kitchen degreasing, spotless marble countertops, stainless steel polishing, and dining area sterilization.',
              targetServiceId: 'srv-terrace',
            },
            {
              id: 'showcase-exec-office',
              image: executiveOfficeImg,
              category: 'Cleaned Office',
              title: 'Executive Boardroom & Glass Partitions',
              desc: 'Conference table buffing, leather seating care, streak-free glass walls, and crisp executive presentation.',
              targetServiceId: 'srv-office',
            },
            {
              id: 'showcase-open-office',
              image: openOfficeImg,
              category: 'Cleaned Office',
              title: 'Open-Plan Corporate Workspaces',
              desc: 'Workstation disinfection, carpet extraction, high-traffic corridor care, and healthy indoor air freshness.',
              targetServiceId: 'srv-office',
            },
          ].map((item) => {
            const matchedService = effectiveServices.find((s) => s.serviceId === item.targetServiceId);
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#E5E2D8] overflow-hidden shadow-xs hover:border-[#F2C900] hover:shadow-md transition-all group flex flex-col"
              >
                <div className="aspect-4/3 w-full overflow-hidden bg-stone-100">
                  <img
                    src={item.image}
                    alt={`${item.category} — ${item.title}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949]">
                      {item.category}
                    </span>
                    <h3 className="font-display text-xl font-bold text-[#1C1E22] mt-2.5">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#7A6600] tabular-nums">
                      {matchedService ? `Starting at ₦${matchedService.basePrice.toLocaleString()}` : 'Custom Quote'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onBookNow(matchedService)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1C1E22] hover:bg-[#111215] text-white text-xs font-bold transition-colors"
                    >
                      <span>Book Similar Clean</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#FFD500]" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="bg-white/80 backdrop-blur-xs py-16 border-y border-[#E5E2D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7A6600]">
              Effortless Workflow
            </span>
            <h2 className="font-display text-3xl font-bold text-[#1C1E22] mt-1">
              How It Works
            </h2>
            <p className="text-sm text-stone-600 mt-2 font-accent text-base">
              A clear five-step journey from inquiry to immaculate completion
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              {
                num: '1',
                title: 'Choose Your Service',
                desc: 'Select from residential, commercial, or specialized cleaning categories.',
              },
              {
                num: '2',
                title: 'Request a Cleaning',
                desc: 'Pick your preferred date, provide location, and receive instant tracking ID.',
              },
              {
                num: '3',
                title: 'Make Payment',
                desc: 'Seamless payment tracking with clear receipts and zero hidden charges.',
              },
              {
                num: '4',
                title: 'We Clean',
                desc: 'Our trained, insured specialists arrive with professional equipment.',
              },
              {
                num: '5',
                title: 'Job Completed',
                desc: 'Full inspection, sign-off, and permanent record saved to your dashboard.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-white p-6 rounded-2xl border border-[#E5E2D8] shadow-xs relative"
              >
                <div className="w-9 h-9 rounded-full bg-[#1C1E22] text-[#FFD500] flex items-center justify-center font-bold text-sm mb-4">
                  {step.num}
                </div>
                <h3 className="font-bold text-sm text-[#1C1E22] mb-1">
                  {step.title}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STRONG CTA SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-charcoal-architectural text-white rounded-3xl p-8 sm:p-14 text-center space-y-6 shadow-xl border border-[#2C2F36]">
          <span className="font-accent text-2xl text-[#FFD500] block">
            Excellence in every corner
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold max-w-2xl mx-auto text-balance">
            Ready for a Cleaner Space in Abuja?
          </h2>
          <p className="text-sm sm:text-base text-stone-300 max-w-xl mx-auto leading-relaxed">
            Experience the peace of mind that comes with spotless, beautifully done cleaning for your residence or business.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-stone-200 pt-1">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#FFD500]" />
              Abuja, Nigeria
            </span>
            <span className="text-[#FFD500]/60">•</span>
            <a href="tel:+2347035308010" className="flex items-center gap-1.5 hover:text-[#FFD500] transition-colors">
              <Phone className="w-4 h-4 text-[#FFD500]" />
              +234 703 530 8010
            </a>
            <span className="text-[#FFD500]/60">•</span>
            <a href="mailto:vatitilayo@gmail.com" className="flex items-center gap-1.5 hover:text-[#FFD500] transition-colors">
              <Mail className="w-4 h-4 text-[#FFD500]" />
              vatitilayo@gmail.com
            </a>
          </div>

          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              id="btn-cta-request-service"
              onClick={() => onBookNow()}
              className="px-8 py-4 rounded-xl bg-[#F2C900] text-[#1C1E22] font-bold text-sm shadow-lg hover:bg-[#FFD500] transition-all"
            >
              Request a Cleaning Service
            </button>
            <button
              id="btn-cta-explore-services"
              onClick={onViewServices}
              className="px-8 py-4 rounded-xl bg-transparent border border-stone-500 text-white font-bold text-sm hover:border-[#FFD500] hover:text-[#FFD500] transition-all"
            >
              Explore Full Pricing Catalogue
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
