import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  MessageSquare, 
  CreditCard, 
  Store, 
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { useVendor } from '../context/VendorContext';
import { useEvent } from '../context/EventContext';
import { VendorBooking } from '../types/vendorTypes';
import VendorChatModal from '../components/vendors/VendorChatModal';
import { toast } from 'react-hot-toast';

export default function VendorBookingsPage() {
  const { 
    bookings, 
    updateBookingStatus, 
    payRemainingBalance
  } = useVendor();
  const { currentUser } = useEvent();

  const [activeChatBooking, setActiveChatBooking] = useState<VendorBooking | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const userEmail = currentUser?.email?.trim().toLowerCase();

  const userBookings = useMemo(() => {
    if (!userEmail) return [];
    return bookings.filter(b => {
      const bEmail = b.organizerEmail?.trim().toLowerCase();
      return bEmail === userEmail || b.organizerId === currentUser?.id;
    });
  }, [bookings, userEmail, currentUser]);

  const filteredBookings = userBookings.filter(b => {
    if (filterStatus !== 'all' && b.bookingStatus !== filterStatus) return false;
    return true;
  });

  const getStatusBadge = (status: VendorBooking['bookingStatus']) => {
    switch (status) {
      case 'pending':
        return <span className="bg-amber-100 text-amber-800 border border-amber-300 px-3 py-1 rounded-full text-xs font-black flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Pending Confirmation</span>;
      case 'confirmed':
        return <span className="bg-blue-100 text-blue-800 border border-blue-300 px-3 py-1 rounded-full text-xs font-black flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Confirmed</span>;
      case 'completed':
        return <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 px-3 py-1 rounded-full text-xs font-black flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Completed</span>;
      case 'cancelled':
        return <span className="bg-red-100 text-red-800 border border-red-300 px-3 py-1 rounded-full text-xs font-black flex items-center gap-1"><XCircle className="h-3.5 w-3.5" /> Cancelled</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Header & Admin Toggle */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-200/80 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-extrabold rounded-full">
              <Calendar className="h-3.5 w-3.5" />
              <span>BOOKING TRACKER & LOGISTICS</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-gray-900">
              My Vendor Bookings
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 font-medium">
              Track vendor status (Pending → Confirmed → Completed), manage payment balances, communicate & verify listings.
            </p>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-gray-200">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(st => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all whitespace-nowrap ${
                filterStatus === st
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {st} ({st === 'all' ? userBookings.length : userBookings.filter(b => b.bookingStatus === st).length})
            </button>
          ))}
        </div>

        {/* Bookings List */}
        <div className="space-y-6">
          {filteredBookings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center space-y-4 border border-gray-200">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto">
                <Store className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">No bookings in this status</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                Browse our marketplace to discover top vendor packages and request bookings.
              </p>
              <Link
                to="/vendors"
                className="inline-block px-5 py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md"
              >
                Browse Vendors
              </Link>
            </div>
          ) : (
            filteredBookings.map(booking => {
              const remainingBalance = booking.totalAmount - booking.paidAmount;

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-200/80 space-y-6 hover:shadow-md transition-shadow"
                >
                  {/* Top Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0">
                        <img src={booking.vendorPhoto} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-extrabold text-gray-900">{booking.vendorName}</h3>
                          <span className="text-[10px] font-extrabold uppercase bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full">
                            {booking.vendorCategory}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 font-medium mt-0.5">
                          Event: <strong className="text-gray-800">{booking.eventTitle}</strong> • Date: {booking.bookingDate}
                        </p>
                      </div>
                    </div>

                    <div>{getStatusBadge(booking.bookingStatus)}</div>
                  </div>

                  {/* Booking Status Progress Steps Bar */}
                  <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                      Booking Lifecycle Status
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                      <div
                        className={`p-2 rounded-xl border ${
                          booking.bookingStatus === 'pending'
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-white text-gray-400 border-gray-200'
                        }`}
                      >
                        1. Pending Request
                      </div>
                      <div
                        className={`p-2 rounded-xl border ${
                          booking.bookingStatus === 'confirmed'
                            ? 'bg-blue-100 text-blue-800 border-blue-300'
                            : booking.bookingStatus === 'completed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-white text-gray-400 border-gray-200'
                        }`}
                      >
                        2. Confirmed & Prepped
                      </div>
                      <div
                        className={`p-2 rounded-xl border ${
                          booking.bookingStatus === 'completed'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-white text-gray-400 border-gray-200'
                        }`}
                      >
                        3. Event Completed
                      </div>
                    </div>
                  </div>

                  {/* Financial & Package Breakdown */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium bg-gray-50/70 p-4 rounded-2xl border border-gray-100">
                    <div>
                      <span className="text-gray-400 uppercase font-bold block mb-1">Selected Package</span>
                      <span className="font-extrabold text-gray-900 text-sm block">
                        {booking.packageTier} - {booking.packageName}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-400 uppercase font-bold block mb-1">Payment Plan & Status</span>
                      <span className="font-bold text-emerald-600 block">
                        Paid: ₹{booking.paidAmount.toLocaleString()} ({booking.paymentType})
                      </span>
                      {remainingBalance > 0 && (
                        <span className="text-amber-700 font-bold text-[11px] block mt-0.5">
                          Remaining Due: ₹{remainingBalance.toLocaleString()}
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-gray-400 uppercase font-bold block mb-1">Venue Address</span>
                      <span className="font-semibold text-gray-800 block line-clamp-2">
                        {booking.venueAddress}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setActiveChatBooking(booking)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                      >
                        <MessageSquare className="h-4 w-4" />
                        Chat with Vendor
                      </button>

                      {remainingBalance > 0 && (
                        <button
                          onClick={() => payRemainingBalance(booking.id)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                        >
                          <CreditCard className="h-4 w-4" />
                          Pay Remaining ₹{remainingBalance.toLocaleString()}
                        </button>
                      )}
                    </div>

                    {/* Status Changer Actions */}
                    <div className="flex items-center gap-2">
                      {booking.bookingStatus === 'pending' && (
                        <button
                          onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                          className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs rounded-xl border border-blue-200 transition-colors"
                        >
                          Mark Confirmed ✓
                        </button>
                      )}
                      {booking.bookingStatus === 'confirmed' && (
                        <button
                          onClick={() => updateBookingStatus(booking.id, 'completed')}
                          className="px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs rounded-xl border border-emerald-200 transition-colors"
                        >
                          Mark Completed 🎉
                        </button>
                      )}
                      {booking.bookingStatus !== 'cancelled' && booking.bookingStatus !== 'completed' && (
                        <button
                          onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                          className="px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 font-bold text-xs rounded-xl border border-red-200 transition-colors"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Modal */}
      {activeChatBooking && (
        <VendorChatModal
          isOpen={!!activeChatBooking}
          onClose={() => setActiveChatBooking(null)}
          booking={activeChatBooking}
        />
      )}
    </div>
  );
}
