import React, { useState } from 'react';
import {
  BarChart3,
  Bookmark,
  Building2,
  CheckCircle2,
  LogIn,
  PlusCircle,
  ShieldCheck,
  User,
} from 'lucide-react';
import { DHAKA_AREAS, SURVEY_STATS } from '../data/dhakaListings';
import { DhakaArea, Property, UserAccount } from '../types';
import { formatBDT } from '../utils/formatters';
import { PropertyCard } from './PropertyCard';

interface ProfileScreenProps {
  user: UserAccount;
  isSignedIn: boolean;
  onUpdateUser: (next: UserAccount) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onSignOut: () => void;
  savedProperties: Property[];
  onToggleSave: (id: string) => void;
  onSelectProperty: (property: Property) => void;
  onOpenPostListing: () => void;
  bookingsCount: number;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  isSignedIn,
  onUpdateUser,
  onOpenAuth,
  onSignOut,
  savedProperties,
  onToggleSave,
  onSelectProperty,
  onOpenPostListing,
  bookingsCount,
}) => {
  const [nidInput, setNidInput] = useState(user.nidNumber);
  const [occupationInput, setOccupationInput] = useState(user.occupation);
  const [budgetInput, setBudgetInput] = useState(String(user.monthlyBudgetBdt));
  const [areaInput, setAreaInput] = useState<DhakaArea | 'Any Dhaka Area'>(user.preferredArea);
  const [savedNotice, setSavedNotice] = useState(false);

  const handlePassportSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNid = nidInput.replace(/\D/g, '');
    onUpdateUser({
      ...user,
      nidNumber: cleanNid || user.nidNumber,
      nidVerified: cleanNid.length >= 10,
      occupation: occupationInput.trim() || user.occupation,
      monthlyBudgetBdt: Number(budgetInput) || user.monthlyBudgetBdt,
      preferredArea: areaInput,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Identity & Account Header */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#EEF2FF] border border-[#1D4ED8]/20 text-[#1D4ED8] flex items-center justify-center shrink-0">
            <User className="w-7 h-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl font-bold text-slate-900">{user.name}</h1>
              {user.nidVerified && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="w-4 h-4" />
                  NID Passport Verified
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {user.email} · {user.phone} · <span className="capitalize">{user.role} Mode</span>
            </p>
            <p className="text-xs text-slate-600 mt-1 font-mono tabular-nums">
              {bookingsCount} Bookings · {savedProperties.length} Saved Homes
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenPostListing}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Post a Listing</span>
          </button>

          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-slate-300 cursor-pointer"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 hover:border-[#1D4ED8] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-[#1D4ED8]" />
              <span>Sign In / Sign Up</span>
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* NID-Verified Tenant Passport Form */}
        <form
          onSubmit={handlePassportSave}
          className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" />
              <span>Tenant Passport & Preferences</span>
            </h2>
            {savedNotice && (
              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bangladesh Smart NID
              </label>
              <input
                type="text"
                value={nidInput}
                onChange={(e) => setNidInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 font-mono text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Occupation / Campus
              </label>
              <input
                type="text"
                value={occupationInput}
                onChange={(e) => setOccupationInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Dhaka Area
              </label>
              <select
                value={areaInput}
                onChange={(e) => setAreaInput(e.target.value as DhakaArea | 'Any Dhaka Area')}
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Monthly Budget (BDT)
              </label>
              <input
                type="number"
                step={1000}
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 font-mono text-sm text-slate-900"
              />
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            Update Tenant Passport
          </button>
        </form>

        {/* Market Survey & Business Model Summary */}
        <section className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8]">
            <BarChart3 className="w-4 h-4" />
            <span>Platform Validation · {SURVEY_STATS.studyWindow}</span>
          </div>
          <h2 className="font-display text-base font-bold text-slate-900">
            Dhaka Renter Survey & Revenue Model
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Survey of {SURVEY_STATS.respondents} respondents ({SURVEY_STATS.ageBracket}, {SURVEY_STATS.dhakaShare} in Dhaka):{' '}
            <strong className="text-slate-900">{SURVEY_STATS.appAdoptionRate}</strong> would adopt a dedicated house-finding app, and{' '}
            <strong className="text-slate-900">{SURVEY_STATS.willingnessToPayFee}</strong> are willing to pay a small convenience fee.
          </p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-slate-200/80">
              <p className="font-bold text-slate-900">Basic Owner Tier</p>
              <p className="font-mono font-bold text-[#1D4ED8] mt-0.5">{formatBDT(0)} / listing</p>
              <p className="text-[11px] text-slate-500 mt-1">Free verified publishing</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#EEF2FF] border border-[#1D4ED8]/20">
              <p className="font-bold text-slate-900">Featured Boost Tier</p>
              <p className="font-mono font-bold text-[#1D4ED8] mt-0.5">{formatBDT(1490)} / 30d</p>
              <p className="text-[11px] text-slate-600 mt-1">Priority discovery spotlight</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPostListing}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 hover:border-[#1D4ED8] text-xs font-semibold text-slate-800 inline-flex items-center gap-2 cursor-pointer"
          >
            <Building2 className="w-4 h-4 text-[#1D4ED8]" />
            <span>Launch Landlord Listing Form</span>
          </button>
        </section>
      </div>

      {/* Saved / Bookmarked Properties */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-[#1D4ED8]" />
          <h2 className="font-display text-lg font-bold text-slate-900">
            Saved Dhaka Properties ({savedProperties.length})
          </h2>
        </div>

        {savedProperties.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            Bookmark any apartment card to keep a shortlist for quick comparison.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {savedProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isSaved={true}
                onToggleSave={onToggleSave}
                onSelect={onSelectProperty}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
