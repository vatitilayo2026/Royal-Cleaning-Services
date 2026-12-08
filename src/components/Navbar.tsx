import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, LogOut, Shield, CalendarCheck, MapPin } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, param?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate }) => {
  const { currentUser, userProfile, isAdmin, logout, switchDemoRole } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: string) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E2D8] shadow-xs">
      {/* Top Contact & Location Announcement Bar */}
      <div className="bg-[#1C1E22] text-white text-[11px] py-1.5 px-4 hidden sm:block border-b border-[#2C2F36]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-stone-200">
              <MapPin className="w-3 h-3 text-[#FFD500]" />
              <span>Abuja, FCT</span>
            </span>
            <span className="text-[#FFD500]/60">•</span>
            <a href="tel:+2347035308010" className="hover:text-[#FFD500] transition-colors flex items-center gap-1 font-bold text-white">
              <span>+234 703 530 8010</span>
            </a>
            <span className="text-[#FFD500]/60">•</span>
            <a href="mailto:vatitilayo@gmail.com" className="hover:text-[#FFD500] transition-colors text-stone-200">
              <span>vatitilayo@gmail.com</span>
            </a>
          </div>
          <div className="text-[#FFDE38] font-medium">
            Residential (Terrace, Duplex, Bungalow, BQ) & Commercial
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand */}
          <div
            id="brand-logo"
            onClick={() => handleNav('home')}
            className="flex items-center cursor-pointer group shrink-0"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl font-bold tracking-tight text-[#1C1E22] whitespace-nowrap">
                  Royal Cleaning
                </span>
              </div>
              <p className="text-[10px] text-stone-500 font-semibold tracking-wide uppercase whitespace-nowrap">
                Professional Cleaning Services
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-stone-700">
            <button
              id="nav-link-home"
              onClick={() => handleNav('home')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1E22] ${
                currentView === 'home' ? 'text-[#1C1E22] font-bold border-b-2 border-[#E6BD00] pb-1' : ''
              }`}
            >
              Home
            </button>
            <button
              id="nav-link-services"
              onClick={() => handleNav('services')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1E22] ${
                currentView === 'services' ? 'text-[#1C1E22] font-bold border-b-2 border-[#E6BD00] pb-1' : ''
              }`}
            >
              Services Catalogue
            </button>
            <button
              id="nav-link-booking"
              onClick={() => handleNav('booking')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1E22] ${
                currentView === 'booking' ? 'text-[#1C1E22] font-bold border-b-2 border-[#E6BD00] pb-1' : ''
              }`}
            >
              Book a Cleaning
            </button>

            {/* Dashboard or Admin links */}
            {currentUser && (
              <>
                <button
                  id="nav-link-customer-dashboard"
                  onClick={() => handleNav('customer-dashboard')}
                  className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1E22] ${
                    currentView === 'customer-dashboard' ? 'text-[#1C1E22] font-bold border-b-2 border-[#E6BD00] pb-1' : ''
                  }`}
                >
                  <CalendarCheck className="w-4 h-4 text-[#7A6600]" />
                  <span>My Requests</span>
                </button>

                {isAdmin && (
                  <button
                    id="nav-link-admin-dashboard"
                    onClick={() => handleNav('admin-dashboard')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFF4B2] text-[#1C1E22] border border-[#F2C900] font-bold transition-all hover:bg-[#FFE96B] whitespace-nowrap shrink-0 ${
                      currentView === 'admin-dashboard' ? 'ring-2 ring-[#1C1E22]' : ''
                    }`}
                  >
                    <Shield className="w-4 h-4 text-[#7A6600]" />
                    <span>Admin Operations</span>
                  </button>
                )}
              </>
            )}
          </nav>

          {/* Right Action Area */}
          <div className="hidden md:flex items-center gap-4 shrink-0">
            {/* Quick Demo Role Switcher */}
            <div className="flex items-center bg-[#F4F3EE] rounded-lg p-0.5 border border-[#DDD9CE] text-xs">
              <button
                id="role-switch-customer"
                onClick={() => switchDemoRole('customer')}
                className={`px-2.5 py-1 rounded-md font-medium transition-all whitespace-nowrap ${
                  !isAdmin
                    ? 'bg-white text-[#1C1E22] font-bold shadow-xs'
                    : 'text-stone-600 hover:text-[#1C1E22]'
                }`}
                title="Switch view persona to Customer"
              >
                Customer
              </button>
              <button
                id="role-switch-admin"
                onClick={() => switchDemoRole('admin')}
                className={`px-2.5 py-1 rounded-md font-medium transition-all whitespace-nowrap ${
                  isAdmin
                    ? 'bg-[#1C1E22] text-[#FFD500] font-bold shadow-xs'
                    : 'text-stone-600 hover:text-[#1C1E22]'
                }`}
                title="Switch view persona to Admin Business Owner"
              >
                Admin
              </button>
            </div>

            {currentUser ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs font-bold text-[#1C1E22] truncate max-w-[140px]">
                    {userProfile?.fullName || 'User'}
                  </div>
                  <div className="text-[10px] text-[#7A6600] font-semibold uppercase tracking-wider">
                    {userProfile?.role || 'Customer'}
                  </div>
                </div>
                <button
                  id="btn-logout"
                  onClick={logout}
                  className="p-2 rounded-lg text-stone-600 hover:text-[#1C1E22] hover:bg-[#F4F3EE] transition-colors"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  id="btn-nav-login"
                  onClick={() => handleNav('login')}
                  className="px-4 py-2 text-sm font-semibold text-[#1C1E22] hover:bg-[#FFF4B2] rounded-lg transition-colors whitespace-nowrap"
                >
                  Log In
                </button>
                <button
                  id="btn-nav-register"
                  onClick={() => handleNav('register')}
                  className="px-5 py-2 text-sm font-semibold bg-[#1C1E22] text-white rounded-lg shadow-sm hover:bg-[#111215] transition-colors whitespace-nowrap"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg text-[#1C1E22] hover:bg-[#F4F3EE]"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E5E2D8] bg-white px-4 pt-3 pb-6 space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100 text-xs">
            <span className="text-stone-500">View Persona Mode:</span>
            <div className="flex gap-1">
              <button
                onClick={() => switchDemoRole('customer')}
                className={`px-2 py-1 rounded text-xs font-semibold ${!isAdmin ? 'bg-[#1C1E22] text-white' : 'bg-[#F4F3EE] text-stone-700'}`}
              >
                Customer
              </button>
              <button
                onClick={() => switchDemoRole('admin')}
                className={`px-2 py-1 rounded text-xs font-semibold ${isAdmin ? 'bg-[#1C1E22] text-[#FFD500]' : 'bg-[#F4F3EE] text-stone-700'}`}
              >
                Admin
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <button
              onClick={() => handleNav('home')}
              className="w-full text-left py-2 px-3 rounded-lg text-sm font-medium text-[#1C1E22] hover:bg-[#FEFCE8]"
            >
              Home
            </button>
            <button
              onClick={() => handleNav('services')}
              className="w-full text-left py-2 px-3 rounded-lg text-sm font-medium text-[#1C1E22] hover:bg-[#FEFCE8]"
            >
              Services Catalogue
            </button>
            <button
              onClick={() => handleNav('booking')}
              className="w-full text-left py-2 px-3 rounded-lg text-sm font-medium text-[#1C1E22] hover:bg-[#FEFCE8]"
            >
              Book a Cleaning
            </button>
            {currentUser && (
              <>
                <button
                  onClick={() => handleNav('customer-dashboard')}
                  className="w-full text-left py-2 px-3 rounded-lg text-sm font-medium hover:bg-[#FEFCE8] text-[#1C1E22]"
                >
                  My Requests Dashboard
                </button>
                {isAdmin && (
                  <button
                    onClick={() => handleNav('admin-dashboard')}
                    className="w-full text-left py-2 px-3 rounded-lg text-sm font-semibold bg-[#FFF4B2] text-[#1C1E22]"
                  >
                    Admin Operations Portal
                  </button>
                )}
              </>
            )}
          </div>

          <div className="pt-3 border-t border-stone-100">
            {currentUser ? (
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-[#1C1E22]">{userProfile?.fullName}</div>
                  <div className="text-xs text-stone-500">{userProfile?.email}</div>
                </div>
                <button
                  onClick={logout}
                  className="px-3 py-1.5 text-xs font-semibold text-[#1C1E22] border border-[#DDD9CE] rounded-lg"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleNav('login')}
                  className="w-full py-2 text-center text-sm font-semibold border border-[#1C1E22] text-[#1C1E22] rounded-lg"
                >
                  Log In
                </button>
                <button
                  onClick={() => handleNav('register')}
                  className="w-full py-2 text-center text-sm font-semibold bg-[#1C1E22] text-white rounded-lg"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
