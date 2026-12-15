import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Star, 
  MapPin, 
  ShieldCheck, 
  Phone, 
  Mail, 
  CheckCircle2, 
  Calendar, 
  ArrowLeft, 
  Share2, 
  CheckSquare, 
  Square,
  MessageSquare,
  Sparkles,
  Award
} from 'lucide-react';
import { useVendor } from '../context/VendorContext';
import { VendorPackage } from '../types/vendorTypes';
import VendorBookingModal from '../components/vendors/VendorBookingModal';
import { toast } from 'react-hot-toast';

export default function VendorDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { vendors, isShortlisted, toggleShortlist, addVendorReview } = useVendor();

  const vendor = vendors.find(v => v.id === id);

  const [activePhoto, setActivePhoto] = useState<number>(0);
  const [selectedPackageForBooking, setSelectedPackageForBooking] = useState<VendorPackage | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Review Form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState<string>('');
  const [userName, setUserName] = useState<string>('');

  if (!vendor) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl text-center space-y-4 max-w-md">
          <h2 className="text-xl font-bold text-gray-900">Vendor Not Found</h2>
          <p className="text-xs text-gray-500">The vendor profile you are trying to view does not exist or has been removed.</p>
          <button
            onClick={() => navigate('/vendors')}
            className="px-5 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md"
          >
            Back to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const shortlisted = isShortlisted(vendor.id);

  const handleOpenBooking = (pkg?: VendorPackage) => {
    setSelectedPackageForBooking(pkg || vendor.packages[0]);
    setIsBookingModalOpen(true);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !newComment.trim()) {
      toast.error('Please enter your name and review comment');
      return;
    }
    addVendorReview(vendor.id, {
      userId: 'user-' + Date.now(),
      userName,
      rating: newRating,
      comment: newComment,
      eventName: 'Recent Celebration'
    });
    setNewComment('');
    setUserName('');
    setShowReviewForm(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Back Link */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-blue-600 bg-white px-3 py-1.5 rounded-xl border border-gray-200 shadow-sm transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Vendors
          </button>

          <button
            onClick={() => toggleShortlist(vendor.id)}
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
              shortlisted
                ? 'bg-blue-50 border-blue-200 text-blue-600'
                : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {shortlisted ? <CheckSquare className="h-4 w-4 text-blue-600" /> : <Square className="h-4 w-4 text-gray-400" />}
            {shortlisted ? 'In Comparison Matrix' : 'Add to Compare'}
          </button>
        </div>

        {/* Photo Gallery Grid */}
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-200/80 space-y-3">
          <div className="h-72 sm:h-96 w-full rounded-2xl overflow-hidden bg-gray-100 relative">
            <img
              src={vendor.photos[activePhoto] || vendor.photos[0]}
              alt={vendor.name}
              className="w-full h-full object-cover"
            />
            {vendor.verified && (
              <div className="absolute top-4 left-4 bg-emerald-500 text-white text-xs font-extrabold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                Eventify Verified Vendor
              </div>
            )}
          </div>

          {/* Thumbnail Selector */}
          {vendor.photos.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {vendor.photos.map((photo, idx) => (
                <button
                  key={idx}
                  onClick={() => setActivePhoto(idx)}
                  className={`w-20 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                    activePhoto === idx ? 'border-blue-600 ring-2 ring-blue-500/20' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={photo} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Header Details Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-200/80 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                {vendor.category}
              </span>
              <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-blue-600" />
                {vendor.location}, {vendor.city}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-gray-900">{vendor.name}</h1>
            <p className="text-sm text-gray-600 max-w-2xl font-medium leading-relaxed">{vendor.title}</p>

            <div className="flex flex-wrap items-center gap-4 text-xs pt-1 font-semibold text-gray-600">
              <div className="flex items-center gap-1 text-amber-500 font-bold bg-amber-50 px-2.5 py-1 rounded-lg">
                <Star className="h-4 w-4 fill-amber-400" />
                <span>{vendor.rating} / 5.0</span>
                <span className="text-gray-400 font-normal">({vendor.reviewCount} reviews)</span>
              </div>
              <div>Phone: <span className="text-gray-900 font-bold">{vendor.contactPhone}</span></div>
              <div>Email: <span className="text-gray-900 font-bold">{vendor.contactEmail}</span></div>
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 flex flex-col items-center justify-center text-center space-y-3 min-w-[240px]">
            <div>
              <div className="text-xs uppercase font-bold text-gray-400">Starting Package</div>
              <div className="text-3xl font-black text-gray-900">₹{vendor.startingPrice.toLocaleString()}</div>
            </div>
            <button
              onClick={() => handleOpenBooking()}
              className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Calendar className="h-4 w-4" />
              Book Vendor Now
            </button>
          </div>
        </div>

        {/* Overview & Services List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-200/80 space-y-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Award className="h-5 w-5 text-blue-600" />
                About {vendor.name}
              </h2>
              <p className="text-sm text-gray-700 leading-relaxed font-medium">{vendor.description}</p>
            </div>

            {/* Key Services Offered */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-200/80 space-y-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                Services Included
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {vendor.services.map((svc, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs font-medium text-gray-800 bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span>{svc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Package Options Cards (Basic, Standard, Premium) */}
            <div className="space-y-4">
              <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600" />
                Available Service Packages
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {vendor.packages.map(pkg => (
                  <div
                    key={pkg.id}
                    className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-extrabold uppercase bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                          {pkg.tier}
                        </span>
                        <span className="text-lg font-black text-gray-900">₹{pkg.price.toLocaleString()}</span>
                      </div>
                      <h3 className="text-base font-bold text-gray-900">{pkg.name}</h3>
                      <p className="text-xs text-gray-500">{pkg.description}</p>

                      <div className="pt-2 space-y-2">
                        {pkg.features.map((feat, fidx) => (
                          <div key={fidx} className="text-xs text-gray-700 flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">✓</span>
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenBooking(pkg)}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all shadow-sm"
                    >
                      Select {pkg.tier} Package
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar: Availability & Contact */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200/80 space-y-4">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                Upcoming Available Dates
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {vendor.availability.map((date, idx) => (
                  <div key={idx} className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold py-2 px-3 rounded-xl text-center">
                    {date}
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-gray-500">Dates are updated live based on vendor calendar entries.</p>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-200/80 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
            <div>
              <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                Customer Ratings & Reviews
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">Based on verified event organizer feedback</p>
            </div>

            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs rounded-xl transition-colors"
            >
              {showReviewForm ? 'Cancel Review' : '+ Write a Review'}
            </button>
          </div>

          {/* Write Review Form */}
          {showReviewForm && (
            <form onSubmit={handleReviewSubmit} className="bg-gray-50 rounded-2xl p-5 border border-gray-200 space-y-4 animate-in fade-in duration-200">
              <h3 className="text-sm font-bold text-gray-900">Add Your Experience</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={userName}
                    onChange={e => setUserName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Star Rating</label>
                  <select
                    value={newRating}
                    onChange={e => setNewRating(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5/5 Excellent)</option>
                    <option value={4}>⭐⭐⭐⭐ (4/5 Very Good)</option>
                    <option value={3}>⭐⭐⭐ (3/5 Average)</option>
                    <option value={2}>⭐⭐ (2/5 Poor)</option>
                    <option value={1}>⭐ (1/5 Terrene)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Review Comment</label>
                <textarea
                  rows={3}
                  required
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  placeholder="Share details about the quality of service, punctuality, and taste..."
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md hover:bg-blue-700 transition-colors"
              >
                Submit Review
              </button>
            </form>
          )}

          {/* Reviews List */}
          <div className="space-y-4">
            {vendor.reviews.length === 0 ? (
              <p className="text-xs text-gray-400 py-4">No reviews yet. Be the first to leave a review!</p>
            ) : (
              vendor.reviews.map(rev => (
                <div key={rev.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-gray-900">{rev.userName}</span>
                    <div className="flex items-center gap-1 text-amber-500 font-bold text-xs">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      <span>{rev.rating}.0</span>
                      <span className="text-gray-400 font-normal text-[10px]">({rev.date})</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {isBookingModalOpen && (
        <VendorBookingModal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          vendor={vendor}
          initialPackage={selectedPackageForBooking || undefined}
        />
      )}
    </div>
  );
}
