import React, { useState } from 'react';
import { Building2 } from 'lucide-react';

interface PropertyImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const PropertyImage: React.FC<PropertyImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF2FF] via-[#E0E7FF] to-[#DBEAFE] text-[#1D4ED8] p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 mb-2 opacity-75" />
        <span className="text-xs font-medium text-center text-slate-700 line-clamp-2 max-w-[180px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};

interface FloorplanDiagramProps {
  bhk: number;
  sizeSqft: number;
  area: string;
  facing: string;
}

export const FloorplanDiagram: React.FC<FloorplanDiagramProps> = ({
  bhk,
  sizeSqft,
  area,
  facing,
}) => {
  const bedrooms = Array.from({ length: Math.min(Math.max(bhk, 1), 4) }, (_, i) => i + 1);

  return (
    <div className="w-full h-full bg-[#F8F9FF] border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
      <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
        <span className="font-semibold text-slate-900">Architectural Floor Plan · {area}</span>
        <span className="font-mono tabular-nums">{sizeSqft.toLocaleString('en-IN')} sqft · {facing}</span>
      </div>
      <svg
        viewBox="0 0 420 210"
        className="w-full h-44 bg-white rounded-xl border border-slate-200"
        role="img"
        aria-label={`${bhk} BHK apartment floor plan`}
      >
        {/* Outer apartment boundary */}
        <rect x="14" y="14" width="392" height="182" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.5" />
        {/* Living & Dining Core */}
        <rect x="14" y="14" width="185" height="122" fill="#EEF2FF" stroke="#93C5FD" strokeWidth="1.5" />
        <text x="106" y="70" textAnchor="middle" fill="#1E3A8A" fontSize="12" fontWeight="700">
          Living & Dining
        </text>
        <text x="106" y="88" textAnchor="middle" fill="#475569" fontSize="10">
          {Math.round(sizeSqft * 0.32)} sqft
        </text>

        {/* Balcony */}
        <rect x="14" y="136" width="185" height="60" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="106" y="170" textAnchor="middle" fill="#166534" fontSize="11" fontWeight="600">
          Sunlit Balcony / Terrace
        </text>

        {/* Kitchen */}
        <rect x="199" y="136" width="95" height="60" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x="246" y="170" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="600">
          Kitchen
        </text>

        {/* Bathrooms */}
        <rect x="294" y="136" width="112" height="60" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x="350" y="170" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="600">
          Bathrooms ({Math.max(1, bhk >= 3 ? bhk : 2)})
        </text>

        {/* Bedrooms */}
        {bedrooms.map((num, idx) => {
          const width = 207 / bedrooms.length;
          const x = 199 + idx * width;
          return (
            <g key={num}>
              <rect
                x={x}
                y="14"
                width={width}
                height="122"
                fill="#FFFFFF"
                stroke="#94A3B8"
                strokeWidth="1.5"
              />
              <text
                x={x + width / 2}
                y="70"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="11"
                fontWeight="700"
              >
                Bed {num}
              </text>
              <text
                x={x + width / 2}
                y="88"
                textAnchor="middle"
                fill="#64748B"
                fontSize="9.5"
              >
                {idx === 0 ? 'Master' : 'Attached'}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2">
        <span>Cross-ventilation schematic · Non-scale layout</span>
        <span className="text-[#1D4ED8] font-medium">Smart-Lockbox Main Entry</span>
      </div>
    </div>
  );
};
