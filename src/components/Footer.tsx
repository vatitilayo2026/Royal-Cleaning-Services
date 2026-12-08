import React from 'react';
import { Phone, Mail, MapPin, Clock, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white/95 backdrop-blur-xs border-t border-[#E5E2D8] text-stone-700 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <div className="flex items-center">
              <span className="font-display text-xl font-bold text-[#1C1E22]">
                Royal Cleaning
              </span>
            </div>
            <p className="text-xs leading-relaxed text-stone-600">
              Professional, meticulous cleaning services for residential homes, commercial offices, educational facilities, and event venues.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#7A6600]">
              <ShieldCheck className="w-4 h-4 text-[#E6BD00]" />
              <span>Vetted & Insured Cleaning Specialists</span>
            </div>
          </div>

          {/* Col 2: Residential Services */}
          <div>
            <h4 className="text-sm font-bold text-[#1C1E22] uppercase tracking-wider mb-3">
              Residential Cleaning
            </h4>
            <ul className="space-y-2 text-xs text-stone-600 font-medium">
              <li className="hover:text-[#7A6600] transition-colors">Terrace Townhomes</li>
              <li className="hover:text-[#7A6600] transition-colors">Duplex Residences</li>
              <li className="hover:text-[#7A6600] transition-colors">Bungalow Homes</li>
              <li className="hover:text-[#7A6600] transition-colors">BQ / Self-Contain</li>
              <li className="hover:text-[#7A6600] transition-colors">Move-In & Deep Cleaning</li>
            </ul>
          </div>

          {/* Col 3: Commercial & Specialized */}
          <div>
            <h4 className="text-sm font-bold text-[#1C1E22] uppercase tracking-wider mb-3">
              Commercial & Venues
            </h4>
            <ul className="space-y-2 text-xs text-stone-600 font-medium">
              <li className="hover:text-[#7A6600] transition-colors">Corporate Office Suites</li>
              <li className="hover:text-[#7A6600] transition-colors">Schools & Academic Centers</li>
              <li className="hover:text-[#7A6600] transition-colors">Event Centres & Venues</li>
              <li className="hover:text-[#7A6600] transition-colors">Post-Construction Scrubdown</li>
              <li className="hover:text-[#7A6600] transition-colors">Fumigation & Pest Control</li>
            </ul>
          </div>

          {/* Col 4: Contact & Operations */}
          <div>
            <h4 className="text-sm font-bold text-[#1C1E22] uppercase tracking-wider mb-3">
              Contact & Location
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-600">
              <li>
                <a
                  href="tel:+2347035308010"
                  className="flex items-center gap-2 hover:text-[#7A6600] font-bold text-[#1C1E22] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#E6BD00] shrink-0" />
                  <span>+234 703 530 8010</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:vatitilayo@gmail.com"
                  className="flex items-center gap-2 hover:text-[#7A6600] font-bold text-[#1C1E22] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#E6BD00] shrink-0" />
                  <span>vatitilayo@gmail.com</span>
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#E6BD00] shrink-0" />
                <span>Abuja, FCT, Nigeria</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#E6BD00] shrink-0" />
                <span>Mon – Sat: 7:00 AM – 7:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-stone-200/70 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500">
          <p>© {new Date().getFullYear()} Royal Cleaning Services. All rights reserved.</p>
          <p className="mt-2 sm:mt-0 font-medium text-[#1C1E22]">
            Dedicated cleaning excellence across Abuja and surrounding areas.
          </p>
        </div>
      </div>
    </footer>
  );
};
