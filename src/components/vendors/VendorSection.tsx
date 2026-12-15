import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, ShieldCheck, Star, Store, MapPin } from 'lucide-react';
import { VENDOR_CATEGORIES } from '../../data/mockVendors';
import { useVendor } from '../../context/VendorContext';

export default function VendorSection() {
  const { vendors } = useVendor();
  const featuredVendors = vendors.slice(0, 3);

  return (
    <section className="py-20 bg-gradient-to-b from-purple-50/40 via-indigo-50/30 to-white relative overflow-hidden">
      {/* Background Decorative Ambient Glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-300/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-pink-300/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-gradient-to-r from-purple-100 via-pink-100 to-indigo-100 text-purple-800 text-xs font-bold rounded-full border border-purple-200/80 shadow-xs">
              <Store className="h-4 w-4 text-purple-600" />
              <span>EVENTIFY VENDOR MARKETPLACE</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
              Find the perfect <span className="bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 bg-clip-text text-transparent">vendors</span> for your event
            </h2>
            <p className="text-gray-600 text-sm sm:text-base max-w-2xl font-medium">
              Book top-rated caterers, photographers, decorators, DJs, makeup artists & venues with advance booking guarantee and AI matching.
            </p>
          </div>

          <Link
            to="/vendors"
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-sm rounded-2xl shadow-lg hover:shadow-purple-300/50 transition-all duration-200 hover:-translate-y-0.5"
          >
            <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
            Explore Vendor Marketplace
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Category Cards Pills Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 mb-14">
          {VENDOR_CATEGORIES.slice(0, 6).map(cat => (
            <Link
              key={cat.id}
              to={`/vendors?category=${cat.id}`}
              className="bg-white/80 backdrop-blur-md hover:bg-gradient-to-tr hover:from-purple-600 hover:to-indigo-600 text-gray-800 hover:text-white p-4 rounded-2xl border border-purple-100/80 shadow-sm hover:shadow-xl hover:shadow-purple-200/50 transition-all duration-300 group text-center space-y-2 flex flex-col items-center justify-center"
            >
              <span className="text-3xl group-hover:scale-110 transition-transform duration-300">{cat.icon}</span>
              <span className="text-xs font-bold tracking-tight">{cat.name}</span>
            </Link>
          ))}
        </div>

        {/* Featured Top Vendor Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredVendors.map(vendor => (
            <div
              key={vendor.id}
              className="bg-white/90 backdrop-blur-md rounded-3xl border border-gray-100 shadow-md hover:shadow-xl hover:shadow-purple-100 transition-all duration-300 overflow-hidden flex flex-col justify-between group"
            >
              <div>
                {/* Vendor Cover Image Thumbnail */}
                <div className="h-48 w-full overflow-hidden relative bg-gray-100">
                  <img
                    src={vendor.photos[0]}
                    alt={vendor.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none"></div>
                  
                  {/* Category Pill Tag */}
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] font-black uppercase tracking-wider bg-white/90 backdrop-blur-md text-purple-900 px-3 py-1 rounded-full shadow-sm border border-white/80">
                      {vendor.category}
                    </span>
                  </div>

                  {/* Verified Badge */}
                  {vendor.verified && (
                    <div className="absolute top-3 right-3">
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/90 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm border border-emerald-200">
                        <ShieldCheck className="h-3 w-3 text-emerald-600" />
                        Verified
                      </span>
                    </div>
                  )}

                  {/* Location Overlay */}
                  <div className="absolute bottom-3 left-3 flex items-center text-white text-xs font-semibold drop-shadow-sm">
                    <MapPin className="h-3.5 w-3.5 mr-1 text-pink-400" />
                    <span>{vendor.location}, {vendor.city}</span>
                  </div>
                </div>

                {/* Card Info Body */}
                <div className="p-6 space-y-3">
                  <div>
                    <h4 className="text-lg font-extrabold text-gray-900 group-hover:text-purple-700 transition-colors">
                      {vendor.name}
                    </h4>
                    <p className="text-xs text-gray-500 line-clamp-2 mt-1 font-medium leading-relaxed">
                      {vendor.title}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold pt-3 border-t border-gray-100">
                    <span className="text-purple-700 text-sm font-extrabold">
                      ₹{vendor.startingPrice.toLocaleString()} <span className="text-[11px] font-medium text-gray-500">onwards</span>
                    </span>
                    <span className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full border border-amber-200/60 font-bold">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {vendor.rating} <span className="text-gray-400 text-[10px]">({vendor.reviewCount})</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Footer Link */}
              <div className="px-6 py-3.5 bg-purple-50/50 border-t border-purple-100/60 flex justify-end">
                <Link
                  to={`/vendors/${vendor.id}`}
                  className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1.5 transition-all group-hover:translate-x-0.5"
                >
                  View Details & Packages
                  <ArrowRight className="h-3.5 w-3.5 text-purple-600" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

