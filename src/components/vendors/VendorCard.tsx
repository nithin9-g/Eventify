import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, ShieldCheck, CheckSquare, Square, ArrowRight, Eye, Calendar } from 'lucide-react';
import { Vendor } from '../../types/vendorTypes';
import { VENDOR_CATEGORIES } from '../../data/mockVendors';
import { useVendor } from '../../context/VendorContext';

interface VendorCardProps {
  vendor: Vendor;
  onBookNow?: (vendor: Vendor) => void;
}

export default function VendorCard({ vendor, onBookNow }: VendorCardProps) {
  const { isShortlisted, toggleShortlist } = useVendor();
  const shortlisted = isShortlisted(vendor.id);

  const categoryMeta = VENDOR_CATEGORIES.find(c => c.id === vendor.category);

  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 flex flex-col justify-between hover:-translate-y-1">
      <div>
        {/* Top Image Banner */}
        <div className="relative h-48 w-full overflow-hidden bg-gray-100">
          <img
            src={vendor.photos[0] || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1000'}
            alt={vendor.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />

          {/* Category Pill */}
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-gray-900 text-xs font-bold px-3 py-1 rounded-full shadow-md flex items-center gap-1.5">
            <span>{categoryMeta?.icon || '⭐'}</span>
            <span>{categoryMeta?.name || vendor.category}</span>
          </div>

          {/* Verified Badge */}
          {vendor.verified && (
            <div className="absolute top-3 right-3 bg-emerald-500 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Verified</span>
            </div>
          )}

          {/* Price Tag Over Image */}
          <div className="absolute bottom-3 left-3 text-white">
            <div className="text-[10px] uppercase font-bold tracking-wider text-gray-200">Starting From</div>
            <div className="text-lg font-black drop-shadow-md">₹{vendor.startingPrice.toLocaleString()}</div>
          </div>

          {/* Rating Tag */}
          <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm text-amber-300 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{vendor.rating}</span>
            <span className="text-gray-300 font-normal">({vendor.reviewCount})</span>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5 space-y-3">
          <div>
            <div className="flex items-center gap-1 text-xs text-gray-500 font-medium mb-1">
              <MapPin className="h-3.5 w-3.5 text-blue-600" />
              <span>{vendor.location}, {vendor.city}</span>
            </div>
            <h3 className="text-base font-bold text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
              {vendor.name}
            </h3>
            <p className="text-xs text-gray-500 line-clamp-2 mt-1 leading-relaxed font-medium">
              {vendor.title}
            </p>
          </div>

          {/* Services Offered Tags */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {vendor.services.slice(0, 3).map((service, idx) => (
              <span
                key={idx}
                className="text-[10px] font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md"
              >
                {service}
              </span>
            ))}
            {vendor.services.length > 3 && (
              <span className="text-[10px] font-medium text-gray-400 px-1">
                +{vendor.services.length - 3} more
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="p-4 bg-gray-50/70 border-t border-gray-100 flex items-center justify-between gap-2">
        {/* Shortlist Checkbox */}
        <button
          onClick={() => toggleShortlist(vendor.id)}
          className={`text-xs font-semibold flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg border transition-all ${
            shortlisted
              ? 'bg-blue-50 border-blue-200 text-blue-600'
              : 'border-gray-200 text-gray-600 hover:bg-gray-100'
          }`}
        >
          {shortlisted ? (
            <CheckSquare className="h-4 w-4 text-blue-600 fill-blue-50" />
          ) : (
            <Square className="h-4 w-4 text-gray-400" />
          )}
          <span>{shortlisted ? 'Compared' : 'Compare'}</span>
        </button>

        {/* Action buttons */}
        <div className="flex items-center gap-1.5">
          <Link
            to={`/vendors/${vendor.id}`}
            className="px-3 py-1.5 text-xs font-bold text-gray-700 hover:text-blue-600 bg-white hover:bg-gray-100 border border-gray-200 rounded-xl transition-all flex items-center gap-1 shadow-sm"
          >
            <Eye className="h-3.5 w-3.5 text-gray-500" />
            Profile
          </Link>
          <button
            onClick={() => onBookNow && onBookNow(vendor)}
            className="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-all flex items-center gap-1"
          >
            <Calendar className="h-3.5 w-3.5" />
            Book
          </button>
        </div>
      </div>
    </div>
  );
}
