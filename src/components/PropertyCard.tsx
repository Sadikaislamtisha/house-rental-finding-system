import React from 'react';
import { Bookmark, MapPin, ShieldCheck, Star } from 'lucide-react';
import { Property } from '../types';
import { formatBDT } from '../utils/formatters';
import { PropertyImage } from './PropertyImage';

interface PropertyCardProps {
  property: Property;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onSelect: (property: Property) => void;
  compact?: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  isSaved,
  onToggleSave,
  onSelect,
  compact = false,
}) => {
  return (
    <article
      onClick={() => onSelect(property)}
      className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden cursor-pointer transition-all duration-200 hover:border-[#1D4ED8]/40 hover:shadow-[0_10px_28px_-10px_rgba(29,78,216,0.16)] flex flex-col"
    >
      <div className={`relative w-full overflow-hidden bg-slate-100 ${compact ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
        <PropertyImage
          src={property.photos[0]}
          alt={`${property.title} in ${property.area}, Dhaka`}
          className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent pointer-events-none" />

        {/* Save toggle button with >= 44px touch target */}
        <button
          type="button"
          aria-label={isSaved ? `Remove ${property.title} from saved homes` : `Save ${property.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(property.id);
          }}
          className="absolute top-2.5 right-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white/90 backdrop-blur-sm text-slate-700 hover:text-[#1D4ED8] transition-colors shadow-sm"
        >
          <Bookmark
            className={`w-4 h-4 ${isSaved ? 'fill-[#1D4ED8] text-[#1D4ED8]' : ''}`}
          />
        </button>

        {/* Bottom scrim price & tier readout */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between text-white">
          <div>
            <p className="font-mono text-lg font-bold tracking-tight tabular-nums leading-none">
              {formatBDT(property.rentBdt)}
              <span className="text-xs font-sans font-normal text-white/85"> /mo</span>
            </p>
          </div>
          {property.featured && (
            <span className="text-[11px] font-semibold tracking-tight text-white bg-[#1D4ED8] px-2.5 py-1 rounded-md">
              Featured
            </span>
          )}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          {/* Unboxed metadata line with clean typographic separators */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
            <span className="font-medium text-[#1D4ED8]">{property.propertyType}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{property.bhk} BHK</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{property.sizeSqft.toLocaleString('en-IN')} sqft</span>
          </div>

          <h3 className="font-display font-semibold text-base text-slate-900 leading-snug line-clamp-1 group-hover:text-[#1D4ED8] transition-colors">
            {property.title}
          </h3>

          <p className="mt-1 flex items-center gap-1 text-xs text-slate-600 truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{property.address}</span>
          </p>
        </div>

        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-700 min-w-0">
            {property.verified && (
              <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
            )}
            <span className="truncate font-medium">{property.landlordName}</span>
          </div>

          <div className="flex items-center gap-1 text-slate-800 font-medium shrink-0 font-mono tabular-nums">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{property.rating.toFixed(1)}</span>
            <span className="text-slate-400 font-sans">({property.reviewCount})</span>
          </div>
        </div>
      </div>
    </article>
  );
};
