import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  KeyRound,
  Lock,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import { Booking, PaymentMethod, Property, TourMode, UserAccount } from '../types';
import {
  formatBDT,
  generateBookingRef,
  generateSmartLockboxPin,
  getUpcomingDates,
} from '../utils/formatters';
import { PropertyImage } from './PropertyImage';

interface ScheduleEscrowScreenProps {
  property: Property;
  user: UserAccount;
  negotiatedRentBdt?: number;
  onBack: () => void;
  onConfirmBooking: (booking: Booking, updatedNid?: string) => void;
}

const TIME_SLOTS = ['10:00 AM', '12:30 PM', '03:00 PM', '05:30 PM', '07:00 PM'];

export const ScheduleEscrowScreen: React.FC<ScheduleEscrowScreenProps> = ({
  property,
  user,
  negotiatedRentBdt,
  onBack,
  onConfirmBooking,
}) => {
  const upcomingDates = useMemo(() => getUpcomingDates(7), []);

  const [tourMode, setTourMode] = useState<TourMode>(
    property.smartLockboxAvailable ? 'smart-lockbox' : 'guided'
  );
  const [selectedDate, setSelectedDate] = useState(upcomingDates[0].fullLabel);
  const [selectedTime, setSelectedTime] = useState(TIME_SLOTS[1]);

  const [nidVerified, setNidVerified] = useState(user.nidVerified);
  const [nidNumber, setNidNumber] = useState(user.nidNumber);
  const [occupation, setOccupation] = useState(user.occupation);

  const [escrowTier, setEscrowTier] = useState<'Tour Verification Hold' | 'Priority Lease Lock'>(
    'Tour Verification Hold'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bKash');
  const [walletOrCard, setWalletOrCard] = useState(user.phone || '01711-000000');
  const [errorMsg, setErrorMsg] = useState('');

  const escrowAmount = escrowTier === 'Tour Verification Hold' ? 500 : 5000;
  const effectiveRent = negotiatedRentBdt ?? property.rentBdt;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanNid = nidNumber.replace(/\D/g, '');
    if (cleanNid.length < 10) {
      setErrorMsg('Please enter a valid 10, 13, or 17-digit Bangladesh Smart NID number for Tenant Passport.');
      return;
    }

    if (!walletOrCard.trim() || walletOrCard.trim().length < 4) {
      setErrorMsg(`Please enter a valid ${paymentMethod} reference number.`);
      return;
    }

    const bookingId = generateBookingRef();
    const newBooking: Booking = {
      id: bookingId,
      propertyId: property.id,
      propertyTitle: property.title,
      propertyArea: property.area,
      propertyPhoto: property.photos[0],
      landlordName: property.landlordName,
      tourMode,
      dateLabel: selectedDate,
      timeSlot: selectedTime,
      escrowAmountBdt: escrowAmount,
      escrowTier,
      paymentMethod,
      paymentRef: `${paymentMethod.toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`,
      nidVerified: true,
      nidNumber: cleanNid,
      smartLockboxPin:
        tourMode === 'smart-lockbox' ? generateSmartLockboxPin(bookingId + property.id) : undefined,
      negotiatedRentBdt: negotiatedRentBdt,
      status: 'Upcoming',
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    onConfirmBooking(newBooking, cleanNid);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-800 hover:border-[#1D4ED8] inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <span className="text-xs font-semibold text-[#1D4ED8] flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" />
          <span>256-Bit RentEase Escrow Checkout</span>
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Tour Mode, Date & Time, NID Passport, Payment Gateway */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Tour Type */}
          <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                Schedule Property Visit & Escrow Hold
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Choose how you want to inspect the home and verify your NID Tenant Passport.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!property.smartLockboxAvailable}
                onClick={() => setTourMode('smart-lockbox')}
                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  tourMode === 'smart-lockbox'
                    ? 'border-[#1D4ED8] bg-[#EEF2FF]'
                    : 'border-slate-200 bg-[#F8F9FF] hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <KeyRound className="w-4 h-4 text-[#1D4ED8]" />
                    <span>Smart-Lockbox Self-Tour</span>
                  </span>
                  {tourMode === 'smart-lockbox' && (
                    <CheckCircle2 className="w-4 h-4 text-[#1D4ED8]" />
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {property.smartLockboxAvailable
                    ? 'Receive a time-bound 6-digit keypad PIN to tour privately without waiting.'
                    : 'Not installed on this property — Guided Owner Tour is enabled.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setTourMode('guided')}
                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  tourMode === 'guided'
                    ? 'border-[#1D4ED8] bg-[#EEF2FF]'
                    : 'border-slate-200 bg-[#F8F9FF] hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <UserCheck className="w-4 h-4 text-[#1D4ED8]" />
                    <span>Guided Owner Tour</span>
                  </span>
                  {tourMode === 'guided' && (
                    <CheckCircle2 className="w-4 h-4 text-[#1D4ED8]" />
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Walk through with {property.landlordName} or building caretaker to inspect deeds live.
                </p>
              </button>
            </div>
          </section>

          {/* Step 2: Date & Time Slots */}
          <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#1D4ED8]" />
              <span>Select Tour Date & Time (Dhaka Time BST)</span>
            </h2>

            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {upcomingDates.map((d) => {
                const active = selectedDate === d.fullLabel;
                return (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setSelectedDate(d.fullLabel)}
                    className={`min-h-[60px] py-2 px-1 rounded-xl border text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                        : 'bg-[#F8F9FF] border-slate-200 text-slate-800 hover:border-[#1D4ED8]/40'
                    }`}
                  >
                    <p className={`text-[11px] ${active ? 'text-white/80' : 'text-slate-500'}`}>
                      {d.dayShort}
                    </p>
                    <p className="font-mono text-base font-bold tabular-nums">{d.dateNum}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedTime(slot)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    selectedTime === slot
                      ? 'bg-slate-900 text-white'
                      : 'bg-[#F8F9FF] border border-slate-200 text-slate-700 hover:border-[#1D4ED8]/40'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </section>

          {/* Step 3: NID-Verified Tenant Passport */}
          <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" />
                <span>NID-Verified Tenant Passport</span>
              </h2>
              <button
                type="button"
                onClick={() => setNidVerified((v) => !v)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                  nidVerified
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {nidVerified ? 'NID Ready' : 'Verify Now'}
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Bangladesh Smart NID verification unlocks Smart-Lockbox keypad access and builds immediate trust with Dhaka landlords.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="passport-nid" className="block text-xs font-semibold text-slate-700 mb-1">
                  Bangladesh Smart NID Number
                </label>
                <input
                  id="passport-nid"
                  type="text"
                  value={nidNumber}
                  onChange={(e) => {
                    setNidNumber(e.target.value);
                    setNidVerified(e.target.value.replace(/\D/g, '').length >= 10);
                  }}
                  placeholder="e.g. 5514829304"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <div>
                <label htmlFor="passport-occ" className="block text-xs font-semibold text-slate-700 mb-1">
                  Occupation / University
                </label>
                <input
                  id="passport-occ"
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="Software Engineer / NSU Student"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
            </div>
          </section>

          {/* Step 4: Escrow Payment Assurance (bKash / Nagad / Card) */}
          <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#1D4ED8]" />
              <span>Escrow Payment Assurance</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setEscrowTier('Tour Verification Hold')}
                className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer ${
                  escrowTier === 'Tour Verification Hold'
                    ? 'border-[#1D4ED8] bg-[#EEF2FF]'
                    : 'border-slate-200 bg-[#F8F9FF]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Tour Verification Hold</span>
                  <span className="font-mono text-sm font-bold text-[#1D4ED8] tabular-nums">৳500</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  100% refunded automatically after your visit check-in.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setEscrowTier('Priority Lease Lock')}
                className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer ${
                  escrowTier === 'Priority Lease Lock'
                    ? 'border-[#1D4ED8] bg-[#EEF2FF]'
                    : 'border-slate-200 bg-[#F8F9FF]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Priority Lease Lock</span>
                  <span className="font-mono text-sm font-bold text-[#1D4ED8] tabular-nums">৳5,000</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  Pauses other tours for 48h; applied to your first month rent or refunded.
                </p>
              </button>
            </div>

            {/* bKash / Nagad / Card Selector */}
            <div className="space-y-3 pt-2">
              <span className="block text-xs font-semibold text-slate-700">
                Select Payment Gateway
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {(['bKash', 'Nagad', 'Card'] as PaymentMethod[]).map((method) => {
                  const active = paymentMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(method);
                        if (method === 'Card') {
                          setWalletOrCard('4532 •••• •••• 8821');
                        } else {
                          setWalletOrCard(user.phone || '01711-000000');
                        }
                      }}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        active
                          ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1D4ED8]'
                          : 'border-slate-200 bg-[#F8F9FF] text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      {method === 'Card' ? (
                        <CreditCard className="w-4 h-4" />
                      ) : (
                        <Smartphone className="w-4 h-4" />
                      )}
                      <span>{method}</span>
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor="payment-ref" className="block text-xs font-semibold text-slate-700 mb-1">
                  {paymentMethod === 'Card'
                    ? 'Visa / Mastercard Number (Demo)'
                    : `${paymentMethod} Wallet Mobile Number (Demo)`}
                </label>
                <input
                  id="payment-ref"
                  type="text"
                  value={walletOrCard}
                  onChange={(e) => setWalletOrCard(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right 4 Columns: Escrow Summary & Confirm CTA */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                <PropertyImage src={property.photos[0]} alt={property.title} className="w-full h-full" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1D4ED8]">{property.area}, Dhaka</p>
                <h3 className="font-display font-bold text-sm text-slate-900 line-clamp-2">
                  {property.title}
                </h3>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Monthly Rent</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {formatBDT(effectiveRent)}/mo
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tour Format</span>
                <span className="font-semibold text-slate-900">
                  {tourMode === 'smart-lockbox' ? 'Smart-Lockbox Self-Tour' : 'Guided Owner Tour'}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Date & Time</span>
                <span className="font-mono font-semibold text-slate-900">
                  {selectedDate} · {selectedTime}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Gateway</span>
                <span className="font-semibold text-slate-900">{paymentMethod}</span>
              </div>
              <div className="pt-2.5 border-t border-slate-100 flex justify-between items-baseline">
                <span className="font-semibold text-slate-900">Escrow Hold Due Now</span>
                <span className="font-mono text-xl font-bold text-[#1D4ED8] tabular-nums">
                  {formatBDT(escrowAmount)}
                </span>
              </div>
            </div>

            {errorMsg && (
              <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Authorize {formatBDT(escrowAmount)} & Book Tour</span>
            </button>

            <p className="text-[11px] text-slate-500 leading-relaxed text-center">
              Front-end demo: No real money is charged. Your reservation and escrow receipt are saved immediately to Bookings.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
};
