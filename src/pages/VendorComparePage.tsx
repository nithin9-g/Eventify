import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, MapPin, ShieldCheck, X, Check, Calendar, CheckSquare } from 'lucide-react';
import { useVendor } from '../context/VendorContext';
import { Vendor } from '../types/vendorTypes';
import VendorBookingModal from '../components/vendors/VendorBookingModal';

export default function VendorComparePage() {
  const navigate = useNavigate();
  const { vendors, shortlist, toggleShortlist, clearShortlist } = useVendor();

  const shortlistedVendors = vendors.filter(v => shortlist.includes(v.id));

  const [bookingVendor, setBookingVendor] = useState<Vendor | null>(null);

  if (shortlistedVendors.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 sm:p-12 rounded-3xl shadow-xl text-center space-y-4 max-w-md border border-gray-200">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto">
            <CheckSquare className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">No Vendors Shortlisted</h2>
          <p className="text-xs text-gray-500">
            Go back to the marketplace and click the "Compare" checkbox on vendor cards to compare them side-by-side.
          </p>
          <button
            onClick={() => navigate('/vendors')}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-all"
          >
            Explore Vendors Marketplace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              onClick={() => navigate('/vendors')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-blue-600 bg-white px-3 py-1.5 rounded-xl border border-gray-200 shadow-sm transition-all mb-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Marketplace
            </button>
            <h1 className="text-3xl font-black text-gray-900">Vendor Comparison Matrix</h1>
            <p className="text-xs text-gray-500 font-medium">
              Comparing {shortlistedVendors.length} shortlisted vendors side-by-side by pricing, packages, services & ratings.
            </p>
          </div>

          <button
            onClick={clearShortlist}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs rounded-xl transition-colors self-start sm:self-auto"
          >
            Clear Shortlist
          </button>
        </div>

        {/* Matrix Table Container */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50">
                <th className="p-4 w-48 text-xs font-bold uppercase tracking-wider text-gray-400">
                  Feature / Vendor
                </th>
                {shortlistedVendors.map(vendor => (
                  <th key={vendor.id} className="p-4 w-64 text-center border-l border-gray-100 relative">
                    <button
                      onClick={() => toggleShortlist(vendor.id)}
                      className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 transition-colors"
                      title="Remove from comparison"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <div className="h-32 w-full rounded-2xl overflow-hidden mb-3 bg-gray-100">
                      <img src={vendor.photos[0]} alt={vendor.name} className="w-full h-full object-cover" />
                    </div>
                    <h3 className="text-base font-extrabold text-gray-900 line-clamp-1">{vendor.name}</h3>
                    <span className="text-[10px] font-extrabold uppercase bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full mt-1 inline-block">
                      {vendor.category}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs font-medium">
              {/* Rating */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/30">Rating & Reviews</td>
                {shortlistedVendors.map(v => (
                  <td key={v.id} className="p-4 text-center border-l border-gray-100">
                    <div className="flex items-center justify-center gap-1 font-bold text-amber-500">
                      <Star className="h-4 w-4 fill-amber-400" />
                      <span>{v.rating}</span>
                      <span className="text-gray-400 font-normal">({v.reviewCount})</span>
                    </div>
                  </td>
                ))}
              </tr>

              {/* Starting Price */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/30">Starting Price</td>
                {shortlistedVendors.map(v => (
                  <td key={v.id} className="p-4 text-center border-l border-gray-100 font-black text-sm text-gray-900">
                    ₹{v.startingPrice.toLocaleString()}
                  </td>
                ))}
              </tr>

              {/* Verified Badge */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/30">Verification Status</td>
                {shortlistedVendors.map(v => (
                  <td key={v.id} className="p-4 text-center border-l border-gray-100">
                    {v.verified ? (
                      <span className="text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified ✓
                      </span>
                    ) : (
                      <span className="text-gray-400">Standard</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Location */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/30">Location</td>
                {shortlistedVendors.map(v => (
                  <td key={v.id} className="p-4 text-center border-l border-gray-100 font-semibold text-gray-800">
                    {v.location}, {v.city}
                  </td>
                ))}
              </tr>

              {/* Available Packages */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/30">Packages Offered</td>
                {shortlistedVendors.map(v => (
                  <td key={v.id} className="p-4 border-l border-gray-100 space-y-1.5">
                    {v.packages.map(p => (
                      <div key={p.id} className="bg-gray-50 p-2 rounded-xl border border-gray-100 text-left">
                        <div className="font-bold text-gray-900">{p.tier}: {p.name}</div>
                        <div className="text-[11px] text-blue-600 font-extrabold">₹{p.price.toLocaleString()}</div>
                      </div>
                    ))}
                  </td>
                ))}
              </tr>

              {/* Key Services */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/30">Included Services</td>
                {shortlistedVendors.map(v => (
                  <td key={v.id} className="p-4 border-l border-gray-100 space-y-1">
                    {v.services.map((s, idx) => (
                      <div key={idx} className="flex items-center gap-1 text-[11px] text-gray-700">
                        <Check className="h-3 w-3 text-emerald-500 flex-shrink-0" />
                        <span>{s}</span>
                      </div>
                    ))}
                  </td>
                ))}
              </tr>

              {/* Action Buttons */}
              <tr className="bg-gray-50/50">
                <td className="p-4 font-bold text-gray-700">Select & Book</td>
                {shortlistedVendors.map(v => (
                  <td key={v.id} className="p-4 text-center border-l border-gray-100">
                    <button
                      onClick={() => setBookingVendor(v)}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      Book {v.name}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {bookingVendor && (
        <VendorBookingModal
          isOpen={!!bookingVendor}
          onClose={() => setBookingVendor(null)}
          vendor={bookingVendor}
        />
      )}
    </div>
  );
}
