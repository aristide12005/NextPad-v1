import React from 'react';
import { Property } from '../types';
import { Heart, Star } from 'lucide-react';
import { CurrencyCode, formatPrice } from '../services/currencyService';

interface PropertyCardProps {
  property: Property;
  onClick: (property: Property) => void;
  currency: CurrencyCode;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property, onClick, currency }) => {
  return (
    <div
      onClick={() => onClick(property)}
      className="group cursor-pointer flex flex-col gap-2.5"
    >
      {/* 4:3 Aspect Ratio for Compactness */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-200">
        <img
          src={property.images[0]}
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute top-2 right-2">
          <button className="p-1.5 rounded-full hover:bg-black/10 transition-colors">
            <Heart className="w-5 h-5 text-white fill-black/50 hover:scale-110 transition-transform stroke-[2px]" />
          </button>
        </div>

        {/* Guest Favorite / Badge */}
        {property.badge && (
          <div className="absolute top-2 left-2 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-md shadow-sm text-[11px] font-bold text-gray-900 border border-black/5">
            {property.badge}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-0.5 px-0.5">
        <div className="flex justify-between items-start">
          <h3 className="font-bold text-gray-900 text-[15px] leading-tight truncate pr-2">
            {property.city || 'Unknown Location'}, {property.address?.split(',').pop()?.trim() || 'Country'}
          </h3>
          <div className="flex items-center gap-1 text-[13px]">
            <Star className="w-3 h-3 fill-black text-black" />
            <span>{property.rating || '4.91'}</span>
          </div>
        </div>

        {/* Secondary Info */}
        <p className="text-gray-500 text-[14px] leading-snug truncate opacity-90">
          Host: {property.ownerName || 'Professional Host'}
        </p>
        <p className="text-gray-500 text-[14px] leading-snug opacity-90">
          {property.bedrooms} beds
        </p>

        <div className="mt-1 flex items-baseline gap-1">
          <span className="font-bold text-gray-900 text-[15px]">
            {formatPrice(property.price, currency)}
          </span>
          <span className="text-gray-900 text-[13px] font-normal">month</span>
        </div>
      </div>
    </div>
  );
};
