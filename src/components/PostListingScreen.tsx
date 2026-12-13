import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, ShieldCheck, Upload } from 'lucide-react';
import {
  ALL_AMENITIES,
  DHAKA_AREAS,
  IMG_BANANI,
  IMG_BASHUNDHARA,
  IMG_DHANMONDI,
  IMG_EXTERIOR,
  IMG_GULSHAN,
  IMG_UTTARA,
  PROPERTY_TYPES,
} from '../data/dhakaListings';
import { Amenity, DhakaArea, PaymentMethod, Property, PropertyType } from '../types';
import { formatBDT } from '../utils/formatters';

interface PostListingScreenProps {
  landlordName: string;
  onBack: () => void;
  onPublishListing: (property: Property) => void;
}

const PHOTO_PRESETS = [
  { label: 'Sunlit Living Room (Gulshan Style)', src: IMG_GULSHAN },
  { label: 'Modern Dining & Lounge (Banani Style)', src: IMG_BANANI },
  { label: 'Lake-View Balcony (Dhanmondi Style)', src: IMG_DHANMONDI },
  { label: 'Open Quartz Kitchen (Bashundhara Style)', src: IMG_BASHUNDHARA },
  { label: 'Master Bedroom Suite (Uttara Style)', src: IMG_UTTARA },
  { label: 'Contemporary Building Exterior', src: IMG_EXTERIOR },
];

export const PostListingScreen: React.FC<PostListingScreenProps> = ({
  landlordName,
  onBack,
  onPublishListing,
}) => {
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<DhakaArea>('Dhanmondi');
  const [address, setAddress] = useState('');
  const [rentBdt, setRentBdt] = useState('35000');
  const [serviceChargeBdt, setServiceChargeBdt] = useState('3500');
  const [bhk, setBhk] = useState('3');
  const [sizeSqft, setSizeSqft] = useState('1450');
  const [propertyType, setPropertyType] = useState<PropertyType>('Apartment');
  const [amenities, setAmenities] = useState<Amenity[]>([
    'Generator Backup',
    'Lift',
    'CCTV & Guard',
    'Gas Line',
  ]);
  const [selectedPhoto, setSelectedPhoto] = useState(PHOTO_PRESETS[0].src);
  const [smartLockbox, setSmartLockbox] = useState(true);
  const [description, setDescription] = useState('');
  const [listingTier, setListingTier] = useState<'free' | 'featured'>('free');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bKash');
  const [error, setError] = useState('');

  const toggleAmenity = (a: Amenity) => {
    setAmenities((prev) => (prev.includes(a) ? prev.filter((item) => item !== a) : [...prev, a]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim() || !address.trim()) {
      setError('Please enter a property title and Dhaka street address.');
      return;
    }

    const numericRent = Math.max(5000, Number(rentBdt) || 25000);
    const numericService = Math.max(0, Number(serviceChargeBdt) || 0);
    const numericBhk = Math.max(1, Number(bhk) || 2);
    const numericSize = Math.max(300, Number(sizeSqft) || 1000);

    const newProperty: Property = {
      id: `prop-custom-${Date.now()}`,
      title: title.trim(),
      area,
      address: `${address.trim()}, ${area}, Dhaka`,
      rentBdt: numericRent,
      depositMonths: 2,
      serviceChargeBdt: numericService,
      bhk: numericBhk,
      bathrooms: Math.max(1, numericBhk),
      sizeSqft: numericSize,
      floorLabel: '4th Floor',
      facing: 'South Facing',
      availableFrom: 'Immediate Move-in',
      propertyType,
      amenities,
      verified: true,
      featured: listingTier === 'featured',
      trending: listingTier === 'featured',
      rating: 5.0,
      reviewCount: 1,
      landlordName: landlordName || 'Verified Dhaka Owner',
      landlordRole: 'Verified Deed Holder',
      landlordResponseTime: 'Usually replies in 15 mins',
      landlordVerifiedSince: '2026',
      photos: [selectedPhoto, IMG_EXTERIOR, IMG_UTTARA],
      description:
        description.trim() ||
        `Verified ${numericBhk} BHK ${propertyType.toLowerCase()} in ${area}, Dhaka featuring cross-ventilation, secure entry, and direct owner lease terms.`,
      smartLockboxAvailable: smartLockbox,
      documents: [
        {
          id: `doc-${Date.now()}`,
          title: 'Owner NID & Holding Deed Declaration',
          referenceCode: `RE-DEED-${Math.floor(1000 + Math.random() * 8999)}`,
          verifiedDate: 'Submitted Dec 2026',
          summary: `Registered owner listing in ${area}, Dhaka.`,
        },
      ],
      reviews: [
        {
          id: `rev-init-${Date.now()}`,
          author: 'RentEase Inspection Team',
          stayDuration: 'Pre-listing verification',
          rating: 5.0,
          date: 'Dec 2026',
          comment: 'Photos, BDT rent terms, and owner identity verified prior to publishing.',
          verifiedTenant: true,
        },
      ],
    };

    onPublishListing(newProperty);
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
          <ShieldCheck className="w-4 h-4" />
          <span>Free Basic or Paid Featured Listing</span>
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 space-y-5">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Post a Dhaka House Listing
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Publish directly to thousands of Dhaka renters without middlemen.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Listing Headline
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Bright 3 BHK Corner Flat near Dhanmondi 27"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Dhaka Area</label>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value as DhakaArea)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900"
              >
                {DHAKA_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Property Type
              </label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Road / Block / Sector Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Road 12/A, House 28"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Monthly Rent (BDT)
              </label>
              <input
                type="number"
                min={5000}
                step={500}
                value={rentBdt}
                onChange={(e) => setRentBdt(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 font-mono text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Service Charge (BDT)
              </label>
              <input
                type="number"
                min={0}
                step={500}
                value={serviceChargeBdt}
                onChange={(e) => setServiceChargeBdt(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 font-mono text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bedrooms (BHK)</label>
              <select
                value={bhk}
                onChange={(e) => setBhk(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8F9FF] border border-slate-200 font-mono text-sm text-slate-900"
              >
                <option value="1">1 BHK / Studio</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4">4 BHK</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Size (sqft)</label>
              <input
                type="number"
                min={300}
                step={50}
                value={sizeSqft}
                onChange={(e) => setSizeSqft(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 font-mono text-sm text-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Primary Property Photo
              </label>
              <select
                value={selectedPhoto}
                onChange={(e) => setSelectedPhoto(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900"
              >
                {PHOTO_PRESETS.map((p) => (
                  <option key={p.label} value={p.src}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Select Amenities
              </span>
              <div className="flex flex-wrap gap-2">
                {ALL_AMENITIES.map((a) => {
                  const active = amenities.includes(a);
                  return (
                    <button
                      key={a}
                      type="button"
                      onClick={() => toggleAmenity(a)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                        active
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-[#F8F9FF] border border-slate-200 text-slate-700'
                      }`}
                    >
                      {a}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={smartLockbox}
                  onChange={(e) => setSmartLockbox(e.target.checked)}
                  className="w-4 h-4 accent-[#1D4ED8]"
                />
                <span>Enable Smart-Lockbox Self-Tours for NID-verified renters</span>
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Property Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Highlight sunlight, nearby metro or universities, parking, and family/bachelor rules..."
                className="w-full p-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Revenue Model Tier Selection (Free Basic vs Paid Featured) */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Choose Listing Plan
            </h2>

            <button
              type="button"
              onClick={() => setListingTier('free')}
              className={`w-full p-4 rounded-2xl border-2 text-left cursor-pointer ${
                listingTier === 'free'
                  ? 'border-[#1D4ED8] bg-[#EEF2FF]'
                  : 'border-slate-200 bg-[#F8F9FF]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">Free Basic Listing</span>
                <span className="font-mono text-sm font-bold text-[#1D4ED8]">৳0</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Standard search listing, direct chat & negotiation, and verified owner badge.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setListingTier('featured')}
              className={`w-full p-4 rounded-2xl border-2 text-left cursor-pointer ${
                listingTier === 'featured'
                  ? 'border-[#1D4ED8] bg-[#EEF2FF]'
                  : 'border-slate-200 bg-[#F8F9FF]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <span>Paid Featured Listing</span>
                  {listingTier === 'featured' && <CheckCircle2 className="w-4 h-4 text-[#1D4ED8]" />}
                </span>
                <span className="font-mono text-sm font-bold text-[#1D4ED8]">৳1,490</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Pinned Home Discovery spotlight, priority search placement for 30 days, and Smart-Lockbox onboarding.
              </p>
            </button>

            {listingTier === 'featured' && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="block text-xs font-semibold text-slate-700">
                  Featured Boost Checkout (Demo)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['bKash', 'Nagad', 'Card'] as PaymentMethod[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`min-h-[40px] rounded-xl border text-xs font-semibold cursor-pointer ${
                        paymentMethod === m
                          ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1D4ED8]'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>
                {listingTier === 'featured'
                  ? `Pay ${formatBDT(1490)} via ${paymentMethod} & Publish`
                  : 'Publish Free Listing Live'}
              </span>
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
};
