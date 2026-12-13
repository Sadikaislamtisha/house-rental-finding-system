import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CalendarCheck,
  Check,
  FileCheck2,
  KeyRound,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Property, TenantReview } from '../types';
import { formatBDT } from '../utils/formatters';
import { FloorplanDiagram, PropertyImage } from './PropertyImage';

interface PropertyDetailModalProps {
  property: Property;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onBack: () => void;
  onOpenChat: (property: Property) => void;
  onOpenSchedule: (property: Property) => void;
  onAddReview: (propertyId: string, review: TenantReview) => void;
  userName: string;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  isSaved,
  onToggleSave,
  onBack,
  onOpenChat,
  onOpenSchedule,
  onAddReview,
  userName,
}) => {
  const [activeMediaIdx, setActiveMediaIdx] = useState<number>(0); // 0..photos.length-1 or photos.length for floorplan
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewDuration, setReviewDuration] = useState('Recent visitor');

  const isFloorplan = activeMediaIdx === property.photos.length;

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    const newReview: TenantReview = {
      id: `rev-${Date.now()}`,
      author: userName || 'Dhaka Renter',
      stayDuration: reviewDuration,
      rating: reviewRating,
      date: 'Dec 2026',
      comment: reviewComment.trim(),
      verifiedTenant: true,
    };
    onAddReview(property.id, newReview);
    setReviewComment('');
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Top Action Strip */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-800 hover:border-[#1D4ED8] inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Listings</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(property.id)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:border-[#1D4ED8] inline-flex items-center gap-2 cursor-pointer"
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#1D4ED8] text-[#1D4ED8]' : ''}`} />
          <span>{isSaved ? 'Saved Home' : 'Save Home'}</span>
        </button>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Gallery + Details + Amenities + Reviews */}
        <div className="lg:col-span-8 space-y-6">
          {/* Gallery & Floorplan Switcher */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-4 space-y-3">
            <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-100">
              {isFloorplan ? (
                <FloorplanDiagram
                  bhk={property.bhk}
                  sizeSqft={property.sizeSqft}
                  area={property.area}
                  facing={property.facing}
                />
              ) : (
                <PropertyImage
                  src={property.photos[activeMediaIdx]}
                  alt={`${property.title} photo ${activeMediaIdx + 1}`}
                  className="w-full h-full"
                />
              )}
            </div>

            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
              {property.photos.map((photo, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveMediaIdx(idx)}
                  className={`relative w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                    activeMediaIdx === idx ? 'border-[#1D4ED8]' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <PropertyImage src={photo} alt={`Thumbnail ${idx + 1}`} className="w-full h-full" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => setActiveMediaIdx(property.photos.length)}
                className={`min-h-[64px] px-4 rounded-xl border-2 text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                  isFloorplan
                    ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1D4ED8]'
                    : 'border-slate-200 bg-[#F8F9FF] text-slate-700 hover:border-[#1D4ED8]/40'
                }`}
              >
                Floor Plan SVG
              </button>
            </div>
          </div>

          {/* Core Specs & Narrative */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="font-semibold text-[#1D4ED8]">{property.area}, Dhaka</span>
                <span aria-hidden="true">·</span>
                <span>{property.propertyType}</span>
                <span aria-hidden="true">·</span>
                <span>{property.availableFrom}</span>
                {property.verified && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Deed & NID Verified
                    </span>
                  </>
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                {property.title}
              </h1>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{property.address}</span>
              </p>
            </div>

            {/* Key Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
              <div className="p-3 rounded-xl bg-[#F8F9FF]">
                <p className="text-[11px] text-slate-500">Configuration</p>
                <p className="font-mono text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                  {property.bhk} BHK · {property.bathrooms} Bath
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8F9FF]">
                <p className="text-[11px] text-slate-500">Floor Area</p>
                <p className="font-mono text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                  {property.sizeSqft.toLocaleString('en-IN')} sqft
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8F9FF]">
                <p className="text-[11px] text-slate-500">Level & Facing</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                  {property.floorLabel}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8F9FF]">
                <p className="text-[11px] text-slate-500">Tour Access</p>
                <p className="text-sm font-bold text-[#1D4ED8] mt-0.5 flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{property.smartLockboxAvailable ? 'Smart-Lockbox' : 'Guided Tour'}</span>
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-display text-base font-bold text-slate-900 mb-2">
                About this property
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{property.description}</p>
            </div>

            {/* Amenities */}
            <div className="pt-4 border-t border-slate-100">
              <h2 className="font-display text-base font-bold text-slate-900 mb-3">
                Included Amenities
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {property.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#F8F9FF] text-xs font-medium text-slate-800"
                  >
                    <Check className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Verified Deeds Summary */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <h2 className="font-display text-base font-bold text-slate-900">
                Verified Ownership Documents
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {property.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3.5 rounded-xl border border-slate-200 bg-[#F8F9FF] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <FileCheck2 className="w-4 h-4 text-[#1D4ED8]" />
                        <span>{doc.title}</span>
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-slate-500">
                      {doc.referenceCode} · {doc.verifiedDate}
                    </p>
                    <p className="text-xs text-slate-600">{doc.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Verified Tenant Reviews */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Tenant Reviews
                </h2>
                <p className="text-xs text-slate-500">
                  Verified feedback from past and current residents
                </p>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-slate-900">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{property.rating.toFixed(1)}</span>
                <span className="text-slate-400 font-sans font-normal">
                  ({property.reviews.length})
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {property.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-[#F8F9FF] border border-slate-200/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="font-semibold text-slate-900">
                      {rev.author}{' '}
                      <span className="font-normal text-slate-500">· {rev.stayDuration}</span>
                    </div>
                    <div className="flex items-center gap-1 font-mono font-bold text-slate-800">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{rev.rating.toFixed(1)}</span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
                  <p className="text-[11px] text-slate-400">{rev.date}</p>
                </div>
              ))}
            </div>

            {/* Add Review Form */}
            <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-slate-100 space-y-3">
              <p className="text-xs font-semibold text-slate-900">Leave a review or tour note</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  aria-label="Star rating"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="min-h-[42px] px-3 rounded-xl bg-[#F8F9FF] border border-slate-200 text-xs font-medium text-slate-800"
                >
                  <option value={5}>5.0 — Excellent</option>
                  <option value={4.5}>4.5 — Very Good</option>
                  <option value={4}>4.0 — Good</option>
                  <option value={3.5}>3.5 — Fair</option>
                </select>
                <select
                  aria-label="Stay context"
                  value={reviewDuration}
                  onChange={(e) => setReviewDuration(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl bg-[#F8F9FF] border border-slate-200 text-xs font-medium text-slate-800"
                >
                  <option value="Recent visitor">Recent visitor</option>
                  <option value="6 months tenant">6 months tenant</option>
                  <option value="1+ year tenant">1+ year tenant</option>
                </select>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share sunlight, water pressure, noise, or landlord responsiveness..."
                  className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Post Review
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Rent Summary + Landlord Card + Action CTAs */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5">
            <div>
              <p className="text-xs text-slate-500">Monthly Base Rent</p>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums mt-0.5">
                {formatBDT(property.rentBdt)}
                <span className="font-sans text-sm font-normal text-slate-500"> /month</span>
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Building Service Charge</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatBDT(property.serviceChargeBdt)} /mo
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Security Deposit</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {property.depositMonths} month{property.depositMonths > 1 ? 's' : ''} ({formatBDT(property.rentBdt * property.depositMonths)})
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>RentEase Broker Fee</span>
                <span className="font-mono font-semibold text-emerald-700 tabular-nums">৳0</span>
              </div>
            </div>

            {/* Verified Landlord Info */}
            <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-slate-200/80 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">{property.landlordName}</p>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {property.landlordRole} · Member since {property.landlordVerifiedSince}
              </p>
              <p className="text-xs text-slate-500">{property.landlordResponseTime}</p>
            </div>

            {/* Primary Actions -> Screen 3 (Chat) & Screen 4 (Schedule + Escrow) */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onOpenSchedule(property)}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>Schedule Visit & Escrow</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenChat(property)}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-200 bg-white hover:border-[#1D4ED8] text-slate-900 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-[#1D4ED8]" />
                <span>Chat & Negotiate Rent</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
