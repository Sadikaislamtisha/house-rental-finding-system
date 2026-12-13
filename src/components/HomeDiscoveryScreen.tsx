import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { DHAKA_AREAS, PROPERTY_TYPES, SURVEY_STATS } from '../data/dhakaListings';
import { DhakaArea, Property, PropertyType } from '../types';
import { formatBDT } from '../utils/formatters';
import { PropertyCard } from './PropertyCard';
import { PropertyImage } from './PropertyImage';

interface HomeDiscoveryScreenProps {
  listings: Property[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectProperty: (property: Property) => void;
  onQuickSearch: (query: string, area?: DhakaArea | 'All', type?: PropertyType | 'All') => void;
  onOpenChat: (property: Property) => void;
  onOpenSchedule: (property: Property) => void;
  onOpenPostListing: () => void;
}

export const HomeDiscoveryScreen: React.FC<HomeDiscoveryScreenProps> = ({
  listings,
  savedIds,
  onToggleSave,
  onSelectProperty,
  onQuickSearch,
  onOpenChat,
  onOpenSchedule,
  onOpenPostListing,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [selectedArea, setSelectedArea] = useState<DhakaArea | 'All'>('All');
  const [selectedType, setSelectedType] = useState<PropertyType | 'All'>('All');

  const featuredListing = useMemo(
    () => listings.find((p) => p.featured) ?? listings[0],
    [listings]
  );

  const filteredPreview = useMemo(() => {
    return listings.filter((item) => {
      const areaMatch = selectedArea === 'All' || item.area === selectedArea;
      const typeMatch = selectedType === 'All' || item.propertyType === selectedType;
      return areaMatch && typeMatch;
    });
  }, [listings, selectedArea, selectedType]);

  const trendingListings = useMemo(() => {
    const base = filteredPreview.filter((p) => p.id !== featuredListing?.id);
    const prioritized = [...base].sort((a, b) => Number(b.trending) - Number(a.trending));
    return prioritized.slice(0, 6);
  }, [filteredPreview, featuredListing]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch(searchInput, selectedArea, selectedType);
  };

  return (
    <div className="space-y-8 pb-6">
      {/* Discovery Hero & Search Zone */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#1D4ED8] mb-2">
                Dhaka Verified Residential Marketplace
              </p>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-slate-900 leading-[1.15] text-balance max-w-2xl">
                Find your verified Dhaka home without broker markups.
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
                Explore NID-verified landlords across Gulshan, Banani, Dhanmondi, Uttara, and Bashundhara with direct rent negotiation and protected tour escrow.
              </p>
            </div>

            {/* Live Search Bar */}
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search Gulshan, Road 9/A, Metro, 3 BHK..."
                  className="w-full min-h-[48px] pl-10 pr-4 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
              </div>
              <button
                type="submit"
                className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Search Homes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Stats Strip */}
            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-slate-100">
              <div>
                <p className="font-mono text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                  {listings.filter((l) => l.verified).length}
                </p>
                <p className="text-xs text-slate-500">Verified Dhaka Homes</p>
              </div>
              <div>
                <p className="font-mono text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                  0%
                </p>
                <p className="text-xs text-slate-500">Tenant Brokerage Fee</p>
              </div>
              <div>
                <p className="font-mono text-lg sm:text-xl font-bold text-[#1D4ED8] tabular-nums">
                  100%
                </p>
                <p className="text-xs text-slate-500">Escrow Protected Tours</p>
              </div>
            </div>
          </div>

          {/* Featured Paid Listing Spotlight */}
          {featuredListing && (
            <div className="lg:col-span-5 bg-[#F8F9FF] rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
              <div
                onClick={() => onSelectProperty(featuredListing)}
                className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden group"
              >
                <PropertyImage
                  src={featuredListing.photos[0]}
                  alt={`${featuredListing.title} — Featured Dhaka Listing`}
                  className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
                <div className="absolute top-3 left-3 bg-[#1D4ED8] text-white text-[11px] font-semibold px-2.5 py-1 rounded-md">
                  Featured Listing
                </div>
                <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                  <p className="text-xs text-white/85 flex items-center gap-1 mb-0.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{featuredListing.area}, Dhaka</span>
                  </p>
                  <h2 className="font-display font-bold text-base sm:text-lg leading-snug line-clamp-1">
                    {featuredListing.title}
                  </h2>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="font-mono font-bold text-base text-slate-900 tabular-nums">
                    {formatBDT(featuredListing.rentBdt)}
                    <span className="font-sans text-xs font-normal text-slate-500"> /mo</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono tabular-nums">{featuredListing.bhk} BHK</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {featuredListing.sizeSqft.toLocaleString('en-IN')} sqft
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5 font-medium text-slate-800">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {featuredListing.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenChat(featuredListing)}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#1D4ED8] text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>Negotiate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSchedule(featuredListing)}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Book Tour</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Area & Category Interactive Filter Chips */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Explore by Dhaka Area & Home Type
          </h2>
          <button
            type="button"
            onClick={() => onQuickSearch(searchInput, selectedArea, selectedType)}
            className="text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open all filters
          </button>
        </div>

        {/* Area Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedArea('All')}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedArea === 'All'
                ? 'bg-[#1D4ED8] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:border-[#1D4ED8]/40'
            }`}
          >
            All Dhaka ({listings.length})
          </button>
          {DHAKA_AREAS.map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => setSelectedArea(area)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedArea === area
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-[#1D4ED8]/40'
              }`}
            >
              {area}
            </button>
          ))}
        </div>

        {/* Property Type Segmented Filter */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedType('All')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedType === 'All'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            All Categories
          </button>
          {PROPERTY_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedType === type
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </section>

      {/* Trending Flats Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              {selectedArea === 'All' ? 'Trending Verified Flats in Dhaka' : `${selectedArea} Verified Flats`}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {trendingListings.length} matching residences · Direct owner contact enabled
            </p>
          </div>
          <button
            type="button"
            onClick={() => onQuickSearch('', selectedArea, selectedType)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View All ({listings.length})
          </button>
        </div>

        {trendingListings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-900">
              No flats match {selectedArea} + {selectedType} together.
            </p>
            <p className="text-xs text-slate-500">
              Reset the category or area chip above to browse all verified Dhaka homes.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedArea('All');
                setSelectedType('All');
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
            >
              Show All Dhaka Homes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {trendingListings.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isSaved={savedIds.includes(property.id)}
                onToggleSave={onToggleSave}
                onSelect={onSelectProperty}
              />
            ))}
          </div>
        )}
      </section>

      {/* Market Validation & Business Model Transparency Section */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8]">
              <BarChart3 className="w-4 h-4" />
              <span>Dhaka Rental Market Research · {SURVEY_STATS.studyWindow}</span>
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Built around what Dhaka renters actually asked for.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our validation study ({SURVEY_STATS.respondents} respondents, {SURVEY_STATS.ageBracket}, {SURVEY_STATS.dhakaShare} based in Dhaka) shaped every core screen of RentEase—from verified deeds to live rent filters.
            </p>

            {/* Revenue Model Block */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <p className="text-xs font-semibold text-slate-900">
                Sustainable Two-Tier Revenue Model
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200/80">
                  <p className="text-xs font-bold text-slate-900">Free Basic Listing</p>
                  <p className="font-mono text-sm font-semibold text-[#1D4ED8] mt-0.5">৳0 / month</p>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Verified owner profile, standard search placement, and direct tenant chat.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#EEF2FF] border border-[#1D4ED8]/25">
                  <p className="text-xs font-bold text-slate-900">Paid Featured Listing</p>
                  <p className="font-mono text-sm font-semibold text-[#1D4ED8] mt-0.5">৳1,490 / 30 days</p>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Home spotlight placement, priority search ranking, and smart-lockbox kit.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenPostListing}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Post a Dhaka Property</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-slate-200/80">
              <p className="font-mono text-3xl font-bold text-[#1D4ED8] tabular-nums">
                {SURVEY_STATS.appAdoptionRate}
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                Would use a dedicated house-finding app
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Demand driven by young professionals & students ({SURVEY_STATS.ageBracket}) tired of informal To-Let street signs.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-slate-200/80">
              <p className="font-mono text-3xl font-bold text-[#1D4ED8] tabular-nums">
                {SURVEY_STATS.willingnessToPayFee}
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                Willing to pay a small verified convenience fee
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Validates optional featured boosts and escrow-backed smart tours over traditional 1-month broker commissions.
              </p>
            </div>

            <div className="sm:col-span-2 p-4 rounded-2xl bg-[#F8F9FF] border border-slate-200/80 space-y-3">
              <p className="text-xs font-semibold text-slate-900">
                Top Features Valued by Dhaka Survey Respondents (n={SURVEY_STATS.respondents})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SURVEY_STATS.topPriorities.map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-2 bg-white px-3 py-2.5 rounded-xl border border-slate-200/70">
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-800">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    <span className="font-mono text-xs font-bold text-[#1D4ED8] tabular-nums">
                      {item.share}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
