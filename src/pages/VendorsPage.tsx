import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Sparkles, 
  MapPin, 
  DollarSign, 
  Star, 
  ShieldCheck, 
  Layers, 
  CheckSquare, 
  ArrowRight,
  SlidersHorizontal,
  X,
  Calendar,
  Grid,
  List
} from 'lucide-react';
import { useVendor } from '../context/VendorContext';
import { VENDOR_CATEGORIES } from '../data/mockVendors';
import { VendorCategory, Vendor } from '../types/vendorTypes';
import VendorCard from '../components/vendors/VendorCard';
import AIVendorMatcher from '../components/vendors/AIVendorMatcher';
import VendorBookingModal from '../components/vendors/VendorBookingModal';

export default function VendorsPage() {
  const { vendors, shortlist, clearShortlist } = useVendor();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategoryFromUrl = searchParams.get('category') as VendorCategory | null;

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<VendorCategory | 'all'>(
    selectedCategoryFromUrl || 'all'
  );
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [maxBudget, setMaxBudget] = useState<number>(200000);
  const [minRating, setMinRating] = useState<number>(0);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [showAiMatcher, setShowAiMatcher] = useState<boolean>(false);

  // Booking Modal State
  const [bookingVendor, setBookingVendor] = useState<Vendor | null>(null);

  // Extract cities
  const cities = useMemo(() => {
    const set = new Set<string>();
    vendors.forEach(v => set.add(v.city));
    return Array.from(set);
  }, [vendors]);

  // Filtered Vendors calculation
  const filteredVendors = useMemo(() => {
    return vendors.filter(vendor => {
      // Category filter
      if (activeCategory !== 'all' && vendor.category !== activeCategory) return false;
      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = vendor.name.toLowerCase().includes(q);
        const matchTitle = vendor.title.toLowerCase().includes(q);
        const matchDesc = vendor.description.toLowerCase().includes(q);
        const matchCity = vendor.city.toLowerCase().includes(q);
        if (!matchName && !matchTitle && !matchDesc && !matchCity) return false;
      }
      // City
      if (selectedCity !== 'all' && vendor.city !== selectedCity) return false;
      // Budget
      if (vendor.startingPrice > maxBudget) return false;
      // Rating
      if (vendor.rating < minRating) return false;
      // Verified
      if (verifiedOnly && !vendor.verified) return false;

      return true;
    });
  }, [vendors, activeCategory, searchQuery, selectedCity, maxBudget, minRating, verifiedOnly]);

  const handleCategorySelect = (catId: VendorCategory | 'all') => {
    setActiveCategory(catId);
    if (catId === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', catId);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Page Hero Header */}
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden">
          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold text-blue-200 border border-white/15">
              <Sparkles className="h-3.5 w-3.5 text-yellow-400" />
              <span>Eventify Vendor Marketplace</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-indigo-100 to-blue-200 bg-clip-text text-transparent">
              Book Verified Event Vendors
            </h1>
            <p className="text-sm sm:text-base text-indigo-200/90 max-w-2xl font-medium">
              Discover caterers, photographers, decorators, DJs, makeup artists & venues. Filter by budget, compare packages, and use AI to match perfect vendors!
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowAiMatcher(!showAiMatcher)}
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition-all flex items-center gap-2"
              >
                <Sparkles className="h-4 w-4" />
                {showAiMatcher ? 'Close AI Vendor Matcher' : '✨ Open AI Vendor Matcher'}
              </button>
              <Link
                to="/vendor-bookings"
                className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs sm:text-sm rounded-xl transition-all flex items-center gap-2"
              >
                <Calendar className="h-4 w-4 text-blue-300" />
                My Vendor Bookings
              </Link>
            </div>
          </div>
        </div>

        {/* AI Vendor Matcher Drawer */}
        {showAiMatcher && (
          <AIVendorMatcher
            onSelectVendor={vId => {
              const target = vendors.find(v => v.id === vId);
              if (target) setBookingVendor(target);
            }}
          />
        )}

        {/* Category Pills Bar */}
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-200/80 overflow-x-auto no-scrollbar flex items-center gap-2">
          <button
            onClick={() => handleCategorySelect('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeCategory === 'all'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span>✨</span>
            <span>All Categories</span>
          </button>
          {VENDOR_CATEGORIES.map(cat => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategorySelect(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Main Content Layout: Filters Sidebar + Vendor Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200/80 space-y-6 sticky top-20">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                  Search & Filters
                </h3>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                    setSelectedCity('all');
                    setMaxBudget(200000);
                    setMinRating(0);
                    setVerifiedOnly(false);
                  }}
                  className="text-xs text-blue-600 hover:underline font-semibold"
                >
                  Reset
                </button>
              </div>

              {/* Keyword Search Input */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5">Search Keywords</label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Vendor name, food, theme..."
                    className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Location Select */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-blue-600" />
                  Location / City
                </label>
                <select
                  value={selectedCity}
                  onChange={e => setSelectedCity(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Cities</option>
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              {/* Budget Range Slider */}
              <div>
                <div className="flex justify-between items-center text-xs font-bold mb-1.5">
                  <span className="text-gray-500">Max Budget</span>
                  <span className="text-blue-600">₹{maxBudget.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={250000}
                  step={5000}
                  value={maxBudget}
                  onChange={e => setMaxBudget(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-400 mt-1 font-semibold">
                  <span>₹5k</span>
                  <span>₹2.5 Lakhs+</span>
                </div>
              </div>

              {/* Min Star Rating */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 text-amber-500" />
                  Minimum Rating
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[0, 4.0, 4.5, 4.8].map(r => (
                    <button
                      key={r}
                      onClick={() => setMinRating(r)}
                      className={`py-1.5 px-2 text-xs font-bold rounded-lg border transition-all ${
                        minRating === r
                          ? 'border-blue-600 bg-blue-50 text-blue-600'
                          : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {r === 0 ? 'Any' : `${r}★+`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Verified Toggle */}
              <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-700 flex items-center gap-1">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  Verified Vendors Only
                </span>
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={e => setVerifiedOnly(e.target.checked)}
                  className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Vendors Grid */}
          <div className="lg:col-span-3 space-y-6">
            {/* Top Stats Bar */}
            <div className="flex items-center justify-between bg-white px-5 py-3.5 rounded-2xl border border-gray-200/80 shadow-sm">
              <div className="text-xs text-gray-600 font-medium">
                Showing <strong className="text-gray-900 font-bold">{filteredVendors.length}</strong> vendors
                {activeCategory !== 'all' && (
                  <span> in <strong className="capitalize text-blue-600 font-bold">{activeCategory}</strong></span>
                )}
              </div>

              {shortlist.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                    {shortlist.length} Shortlisted
                  </span>
                  <Link
                    to="/vendors/compare"
                    className="text-xs font-bold bg-blue-600 text-white px-3 py-1.5 rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
                  >
                    Compare Now →
                  </Link>
                </div>
              )}
            </div>

            {/* Grid */}
            {filteredVendors.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center space-y-3 border border-gray-200">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-gray-400">
                  <Search className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">No vendors match your search</h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  Try adjusting your budget slider, city selection, or search keywords to view more available vendors.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVendors.map(vendor => (
                  <VendorCard
                    key={vendor.id}
                    vendor={vendor}
                    onBookNow={v => setBookingVendor(v)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Comparison Sticky Toolbar */}
      {shortlist.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-md text-white px-6 py-3.5 rounded-full shadow-2xl border border-white/20 z-40 flex items-center gap-4 animate-in slide-in-from-bottom-6">
          <div className="flex items-center gap-2 text-xs font-bold">
            <CheckSquare className="h-4 w-4 text-blue-400" />
            <span>{shortlist.length} Vendors Shortlisted</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/vendors/compare"
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-full shadow-md transition-all"
            >
              Compare Vendors ({shortlist.length}) →
            </Link>
            <button
              onClick={clearShortlist}
              className="p-1 text-gray-400 hover:text-white rounded-full transition-colors"
              title="Clear shortlist"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Booking Modal */}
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
