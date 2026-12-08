import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { AlertCircle } from 'lucide-react';

interface LoginViewProps {
  onNavigate: (view: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onNavigate }) => {
  const { login, loginWithGoogle, switchDemoRole, currentUser, isAdmin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [justLoggedIn, setJustLoggedIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (justLoggedIn && currentUser) {
      onNavigate(isAdmin ? 'admin-dashboard' : 'customer-dashboard');
    }
  }, [justLoggedIn, currentUser, isAdmin, onNavigate]);

  const handleGoogleLogin = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      setJustLoggedIn(true);
    } catch (err: any) {
      setError(err?.message || 'Could not sign in with Google.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      setJustLoggedIn(true);
    } catch (err: any) {
      setError(err?.message || 'Your login details could not be verified.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoCustomer = async () => {
    await switchDemoRole('customer');
    onNavigate('customer-dashboard');
  };

  const handleDemoAdmin = async () => {
    await switchDemoRole('admin');
    onNavigate('admin-dashboard');
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white max-w-md w-full rounded-2xl border border-[#E5E2D8] p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-display text-2xl font-bold text-[#1C1E22]">
            Welcome to Royal Cleaning
          </h1>
          <p className="text-xs text-stone-500">
            Sign in to access your cleaning requests and scheduling
          </p>
        </div>

        {error && (
          <div className="p-3 bg-[#FEFCE8] border border-[#F2C900] rounded-xl text-xs text-[#1C1E22] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#7A6600]" />
            <span>{error}</span>
          </div>
        )}

        {infoMsg && (
          <div className="p-3 bg-[#F4F3EE] border border-[#DDD9CE] rounded-xl text-xs text-stone-700">
            {infoMsg}
          </div>
        )}

        {/* Google One-Click Login */}
        <button
          id="btn-google-signin"
          type="button"
          disabled={googleLoading || loading}
          onClick={handleGoogleLogin}
          className="w-full py-2.5 px-4 rounded-xl border border-[#DDD9CE] hover:bg-[#FAF9F5] text-[#1C1E22] font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-2xs disabled:opacity-50"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          <span>{googleLoading ? 'Connecting Google...' : 'Sign in with Google'}</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 border-t border-stone-200"></div>
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">or with email</span>
          <div className="flex-1 border-t border-stone-200"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-stone-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#E6BD00]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-stone-700">Password *</label>
              <button
                type="button"
                onClick={() => setInfoMsg('Password reset link will be sent to registered email.')}
                className="text-[11px] text-[#7A6600] font-semibold hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#E6BD00]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#1C1E22] text-white font-bold text-sm hover:bg-[#111215] transition-colors disabled:opacity-50"
          >
            {loading ? 'Verifying credentials...' : 'Sign In'}
          </button>
        </form>

        {/* Instant Demo Quick-Access */}
        <div className="pt-4 border-t border-stone-100 space-y-2 text-center">
          <span className="text-[11px] text-stone-400 font-semibold block uppercase tracking-wider">
            Quick Demo Testing Access
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={handleDemoCustomer}
              className="py-2 px-3 rounded-xl bg-[#FFF4B2] text-[#1C1E22] font-bold hover:bg-[#FFE96B] border border-[#F5D949] transition-colors"
            >
              Demo Customer View
            </button>
            <button
              onClick={handleDemoAdmin}
              className="py-2 px-3 rounded-xl bg-[#1C1E22] text-[#FFD500] font-bold hover:bg-[#111215] transition-colors"
            >
              Demo Admin Portal
            </button>
          </div>
        </div>

        <div className="text-center pt-2 text-xs text-stone-600">
          Don't have an account yet?{' '}
          <button
            onClick={() => onNavigate('register')}
            className="font-bold text-[#7A6600] hover:underline"
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
};
