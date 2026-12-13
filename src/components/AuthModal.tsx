import React, { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { DHAKA_AREAS } from '../data/dhakaListings';
import { DhakaArea, UserAccount } from '../types';

interface AuthModalProps {
  initialMode?: 'login' | 'signup';
  currentUser: UserAccount;
  onClose: () => void;
  onSaveAccount: (account: UserAccount) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode = 'login',
  currentUser,
  onClose,
  onSaveAccount,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [phone, setPhone] = useState(currentUser.phone);
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'tenant' | 'landlord'>(currentUser.role);
  const [preferredArea, setPreferredArea] = useState<DhakaArea | 'Any Dhaka Area'>(
    currentUser.preferredArea
  );
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !phone.trim()) {
      setError('Please enter your email and Bangladesh mobile number.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    onSaveAccount({
      ...currentUser,
      name: name.trim() || currentUser.name,
      email: email.trim(),
      phone: phone.trim(),
      role,
      preferredArea,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#1D4ED8] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>RentEase Dhaka Account</span>
            </p>
            <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              {mode === 'login' ? 'Sign In to RentEase' : 'Create Tenant or Landlord Account'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close authentication dialog"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-[#F8F9FF] text-slate-600 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F8F9FF] border border-slate-200">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'login' ? 'bg-[#1D4ED8] text-white' : 'text-slate-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'signup' ? 'bg-[#1D4ED8] text-white' : 'text-slate-600'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2">
            {(['tenant', 'landlord'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold capitalize cursor-pointer ${
                  role === r
                    ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1D4ED8]'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                {r === 'tenant' ? 'I am Renting (Tenant)' : 'I am an Owner (Landlord)'}
              </button>
            ))}
          </div>

          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tasnim Rahman"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Bangladesh Phone (+880)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01711-000000"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Preferred Dhaka Area
              </label>
              <select
                value={preferredArea}
                onChange={(e) => setPreferredArea(e.target.value as DhakaArea | 'Any Dhaka Area')}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900"
              >
                <option value="Any Dhaka Area">Any Dhaka Area</option>
                {DHAKA_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          )}

          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

          <button
            type="submit"
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {mode === 'login' ? 'Sign In & Continue' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};
