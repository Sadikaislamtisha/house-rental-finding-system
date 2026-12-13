import React, { useMemo } from 'react';
import { RotateCcw, Search, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { ALL_AMENITIES, DHAKA_AREAS, PROPERTY_TYPES } from '../data/dhakaListings';
import { Amenity, DhakaArea, Property, PropertyType } from '../types';
import { formatBDT } from '../utils/formatters';
import { PropertyCard } from './PropertyCard';

export type SortOption = 'featured' | 'rent-asc' | 'rent-desc' | 'rating-desc' | 'size-desc';

export interface SearchFilterState {
  query: string;
  area: DhakaArea | 'All';
  maxRent: number;
  bhk: number | 'All';
  propertyType: PropertyType | 'All';
  amenities: Amenity[];
  verifiedOnly: boolean;
  sortBy: SortOption;
}

interface SearchFilterScreenProps {
  listings: Property[];
  filters: SearchFilterState;
  onChangeFilters: (next: SearchFilterState) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectProperty: (property: Property) => void;
}

export const DEFAULT_FILTERS: SearchFilterState = {
  query: '',
  area: 'All',
  maxRent: 130000,
  bhk: 'All',
  propertyType: 'All',
  amenities: [],
  verifiedOnly: false,
  sortBy: 'featured',
};

export const SearchFilterScreen: React.FC<SearchFilterScreenProps> = ({
  listings,
  filters,
  onChangeFilters,
  savedIds,
  onToggleSave,
  onSelectProperty,
}) => {
  const toggleAmenity = (amenity: Amenity) => {
    const exists = filters.amenities.includes(amenity);
    const nextAmenities = exists
      ? filters.amenities.filter((a) => a !== amenity)
      : [...filters.amenities, amenity];
    onChangeFilters({ ...filters, amenities: nextAmenities });
  };

  const filteredResults = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const matched = listings.filter((item) => {
      if (q) {
        const haystack = `${item.title} ${item.area} ${item.address} ${item.landlordName} ${item.propertyType} ${item.bhk} bhk`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filters.area !== 'All' && item.area !== filters.area) return false;
      if (item.rentBdt > filters.maxRent) return false;
      if (filters.bhk !== 'All') {
        if (filters.bhk === 4 ? item.bhk < 4 : item.bhk !== filters.bhk) return false;
      }
      if (filters.propertyType !== 'All' && item.propertyType !== filters.propertyType) return false;
      if (filters.verifiedOnly && !item.verified) return false;
      if (filters.amenities.length > 0) {
        const hasAll = filters.amenities.every((a) => item.amenities.includes(a));
        if (!hasAll) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      switch (filters.sortBy) {
        case 'rent-asc':
          return a.rentBdt - b.rentBdt;
        case 'rent-desc':
          return b.rentBdt - a.rentBdt;
        case 'rating-desc':
          return b.rating - a.rating;
        case 'size-desc':
          return b.sizeSqft - a.sizeSqft;
        case 'featured':
        default:
          return Number(b.featured) - Number(a.featured) || b.rating - a.rating;
      }
    });
  }, [listings, filters]);

  const verifiedCount = useMemo(
    () => filteredResults.filter((item) => item.verified).length,
    [filteredResults]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.query.trim()) count++;
    if (filters.area !== 'All') count++;
    if (filters.maxRent < 130000) count++;
    if (filters.bhk !== 'All') count++;
    if (filters.propertyType !== 'All') count++;
    if (filters.verifiedOnly) count++;
    count += filters.amenities.length;
    return count;
  }, [filters]);

  return (
    <div className="space-y-6 pb-6">
      {/* Search & Verified Count Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Search & Filter Dhaka Houses
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#1D4ED8] shrink-0" />
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {verifiedCount}
              </span>
              <span>verified houses matching criteria</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{filteredResults.length} total</span>
            </p>
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={() => onChangeFilters(DEFAULT_FILTERS)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters ({activeFilterCount})</span>
            </button>
          )}
        </div>

        {/* Search Input + Sort Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
              placeholder="Filter by road, sector, metro station, landmark, or landlord..."
              className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>
          <div className="md:col-span-4">
            <select
              aria-label="Sort listings"
              value={filters.sortBy}
              onChange={(e) => onChangeFilters({ ...filters, sortBy: e.target.value as SortOption })}
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:border-[#1D4ED8]"
            >
              <option value="featured">Sort: Featured & Top Rated</option>
              <option value="rent-asc">Rent: Low to High (BDT)</option>
              <option value="rent-desc">Rent: High to Low (BDT)</option>
              <option value="rating-desc">Highest Tenant Rating</option>
              <option value="size-desc">Largest Floor Area (sqft)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Responsive Split: Sidebar Filters on Desktop, Collapsible/Stacked on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/90 p-5 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
              <SlidersHorizontal className="w-4 h-4 text-[#1D4ED8]" />
              <span>Filter Controls</span>
            </span>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.verifiedOnly}
                onChange={(e) => onChangeFilters({ ...filters, verifiedOnly: e.target.checked })}
                className="w-4 h-4 rounded accent-[#1D4ED8]"
              />
              <span>Verified Deed Only</span>
            </label>
          </div>

          {/* Dhaka Area */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Dhaka Neighborhood</label>
            <select
              value={filters.area}
              onChange={(e) => onChangeFilters({ ...filters, area: e.target.value as DhakaArea | 'All' })}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
            >
              <option value="All">All 10 Dhaka Neighborhoods</option>
              {DHAKA_AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          {/* Monthly Rent BDT Slider + Quick Brackets */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label htmlFor="rent-slider" className="text-xs font-semibold text-slate-700">
                Max Monthly Rent (BDT)
              </label>
              <span className="font-mono text-sm font-bold text-[#1D4ED8] tabular-nums">
                {filters.maxRent >= 130000 ? 'Any Budget' : `Up to ${formatBDT(filters.maxRent)}`}
              </span>
            </div>
            <input
              id="rent-slider"
              type="range"
              min={12000}
              max={130000}
              step={2000}
              value={filters.maxRent}
              onChange={(e) => onChangeFilters({ ...filters, maxRent: Number(e.target.value) })}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: '≤ ৳22k', value: 22000 },
                { label: '≤ ৳45k', value: 45000 },
                { label: 'All BDT', value: 130000 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, maxRent: preset.value })}
                  className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                    filters.maxRent === preset.value
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#F8F9FF] border border-slate-200 text-slate-700 hover:border-[#1D4ED8]/40'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* BHK Filter */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">Bedrooms (BHK)</span>
            <div className="grid grid-cols-5 gap-1.5">
              {(['All', 1, 2, 3, 4] as const).map((val) => (
                <button
                  key={String(val)}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, bhk: val })}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    filters.bhk === val
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#F8F9FF] border border-slate-200 text-slate-700 hover:border-[#1D4ED8]/40'
                  }`}
                >
                  {val === 'All' ? 'Any' : val === 4 ? '4+' : `${val}`}
                </button>
              ))}
            </div>
          </div>

          {/* Property Type Filter */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">Property Type</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, propertyType: 'All' })}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                  filters.propertyType === 'All'
                    ? 'bg-slate-900 text-white'
                    : 'bg-[#F8F9FF] border border-slate-200 text-slate-700 hover:border-[#1D4ED8]/40'
                }`}
              >
                All Types
              </button>
              {PROPERTY_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, propertyType: type })}
                  className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold text-left truncate transition-colors cursor-pointer ${
                    filters.propertyType === type
                      ? 'bg-slate-900 text-white'
                      : 'bg-[#F8F9FF] border border-slate-200 text-slate-700 hover:border-[#1D4ED8]/40'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Amenity Filters */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">
              Amenities ({filters.amenities.length} selected)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ALL_AMENITIES.map((amenity) => {
                const active = filters.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-[#F8F9FF] border border-slate-200 text-slate-700 hover:border-[#1D4ED8]/40'
                    }`}
                  >
                    {amenity}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Live Results Grid */}
        <div className="lg:col-span-8">
          {filteredResults.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3">
              <p className="font-display text-base font-bold text-slate-900">
                No Dhaka homes match all selected filters.
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Try increasing your max BDT budget or removing one of the amenity requirements.
              </p>
              <button
                type="button"
                onClick={() => onChangeFilters(DEFAULT_FILTERS)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredResults.map((property) => (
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
        </div>
      </div>
    </div>
  );
};
