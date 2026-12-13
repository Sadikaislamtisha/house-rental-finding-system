import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  KeyRound,
  MessageSquare,
  Receipt,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Booking, BookingStatus } from '../types';
import { formatBDT } from '../utils/formatters';
import { PropertyImage } from './PropertyImage';

interface BookingsScreenProps {
  bookings: Booking[];
  onUpdateStatus: (bookingId: string, status: BookingStatus) => void;
  onOpenProperty: (propertyId: string) => void;
  onOpenChat: (propertyId: string) => void;
  onExploreHomes: () => void;
}

export const BookingsScreen: React.FC<BookingsScreenProps> = ({
  bookings,
  onUpdateStatus,
  onOpenProperty,
  onOpenChat,
  onExploreHomes,
}) => {
  const [filterStatus, setFilterStatus] = useState<'All' | BookingStatus>('All');
  const [receiptBooking, setReceiptBooking] = useState<Booking | null>(null);

  const visibleBookings = bookings.filter((b) =>
    filterStatus === 'All' ? true : b.status === filterStatus
  );

  return (
    <div className="space-y-6 pb-8">
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Your Tours & Escrow Bookings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track scheduled visits, Smart-Lockbox PINs, and refundable escrow holds.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#F8F9FF] p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
          {(['All', 'Upcoming', 'Completed', 'Cancelled'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filterStatus === status
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {visibleBookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3">
          <CalendarCheck className="w-8 h-8 text-[#1D4ED8] mx-auto" />
          <h2 className="font-display text-base font-bold text-slate-900">
            No {filterStatus === 'All' ? '' : filterStatus.toLowerCase()} bookings yet
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Browse verified Dhaka flats and schedule a Guided Tour or Smart-Lockbox Self-Tour with escrow protection.
          </p>
          <button
            type="button"
            onClick={onExploreHomes}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
          >
            Discover Dhaka Homes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleBookings.map((booking) => (
            <article
              key={booking.id}
              className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenProperty(booking.propertyId)}
                      className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-slate-200 cursor-pointer"
                    >
                      <PropertyImage
                        src={booking.propertyPhoto}
                        alt={booking.propertyTitle}
                        className="w-full h-full"
                      />
                    </button>
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold text-slate-500">
                        {booking.id} · {booking.propertyArea}
                      </p>
                      <h2
                        onClick={() => onOpenProperty(booking.propertyId)}
                        className="font-display font-bold text-base text-slate-900 line-clamp-1 hover:text-[#1D4ED8] cursor-pointer"
                      >
                        {booking.propertyTitle}
                      </h2>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Owner: {booking.landlordName}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0 ${
                      booking.status === 'Upcoming'
                        ? 'bg-[#EEF2FF] text-[#1D4ED8]'
                        : booking.status === 'Completed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-[#F8F9FF] border border-slate-200/70 text-xs">
                  <div>
                    <p className="text-slate-500">Visit Slot</p>
                    <p className="font-mono font-semibold text-slate-900 mt-0.5">
                      {booking.dateLabel} · {booking.timeSlot}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Tour Mode</p>
                    <p className="font-semibold text-slate-900 mt-0.5">
                      {booking.tourMode === 'smart-lockbox'
                        ? 'Smart-Lockbox Self-Tour'
                        : 'Guided Owner Tour'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Escrow Held ({booking.paymentMethod})</p>
                    <p className="font-mono font-bold text-[#1D4ED8] mt-0.5 tabular-nums">
                      {formatBDT(booking.escrowAmountBdt)} · {booking.escrowTier}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Tenant Passport</p>
                    <p className="font-semibold text-emerald-700 mt-0.5 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>NID Verified</span>
                    </p>
                  </div>
                </div>

                {booking.smartLockboxPin && booking.status === 'Upcoming' && (
                  <div className="p-3.5 rounded-2xl bg-[#EEF2FF] border border-[#1D4ED8]/25 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-800">
                      <KeyRound className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                      <span>Smart-Lockbox Keypad PIN (active during visit window)</span>
                    </div>
                    <span className="font-mono text-base font-bold text-[#1D4ED8] tracking-widest tabular-nums">
                      {booking.smartLockboxPin}
                    </span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenChat(booking.propertyId)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Chat Owner</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReceiptBooking(booking)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>Receipt</span>
                  </button>
                </div>

                {booking.status === 'Upcoming' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(booking.id, 'Completed')}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Check In</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(booking.id, 'Cancelled')}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Escrow Receipt Modal */}
      {receiptBooking && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReceiptBooking(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-semibold text-[#1D4ED8]">RentEase Escrow Receipt</p>
                <h3 className="font-display font-bold text-lg text-slate-900">
                  {receiptBooking.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReceiptBooking(null)}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#F8F9FF] text-slate-600 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Property</span>
                <span className="font-semibold text-slate-900 text-right max-w-[220px]">
                  {receiptBooking.propertyTitle}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Gateway</span>
                <span className="font-semibold text-slate-900">{receiptBooking.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction Ref</span>
                <span className="font-mono text-slate-900">{receiptBooking.paymentRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Escrow Hold</span>
                <span className="font-mono font-bold text-[#1D4ED8]">
                  {formatBDT(receiptBooking.escrowAmountBdt)}
                </span>
              </div>
              {receiptBooking.negotiatedRentBdt && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Negotiated Monthly Rent</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {formatBDT(receiptBooking.negotiatedRentBdt)}/mo
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">NID Passport</span>
                <span className="font-mono text-slate-900">
                  ••••{receiptBooking.nidNumber.slice(-4)}
                </span>
              </div>
            </div>

            <p className="p-3 rounded-xl bg-[#F8F9FF] text-[11px] text-slate-600 leading-relaxed">
              Protected by RentEase Tenancy Guarantee. Refunded automatically to your {receiptBooking.paymentMethod} account if cancelled or upon tour check-in.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
