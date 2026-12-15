import React, { useState } from 'react';
import { X, Calendar, MapPin, ShieldCheck, CheckCircle2, CreditCard, DollarSign, Loader2, Info } from 'lucide-react';
import { Vendor, VendorPackage, VendorBooking } from '../../types/vendorTypes';
import { useVendor } from '../../context/VendorContext';
import { useEvent } from '../../context/EventContext';
import { toast } from 'react-hot-toast';

interface VendorBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  vendor: Vendor;
  initialPackage?: VendorPackage;
}

export default function VendorBookingModal({
  isOpen,
  onClose,
  vendor,
  initialPackage
}: VendorBookingModalProps) {
  const { createBooking } = useVendor();
  const { events, currentUser } = useEvent();

  const [selectedPackage, setSelectedPackage] = useState<VendorPackage>(
    initialPackage || vendor.packages[0] || {
      id: 'pkg-default',
      tier: 'Basic',
      name: 'Essential Package',
      price: vendor.startingPrice,
      description: 'Standard service offering',
      features: vendor.services
    }
  );

  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id || '');
  const [bookingDate, setBookingDate] = useState<string>(
    new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0]
  );
  const [venueAddress, setVenueAddress] = useState<string>(
    events[0]?.location || `${vendor.location}, ${vendor.city}`
  );
  const [paymentType, setPaymentType] = useState<'advance' | 'full'>('advance');
  const [paymentGateway, setPaymentGateway] = useState<'card' | 'upi'>('upi');
  const [notes, setNotes] = useState<string>('');

  // Payment simulation state
  const [loading, setLoading] = useState(false);
  const [completedBooking, setCompletedBooking] = useState<VendorBooking | null>(null);

  if (!isOpen) return null;

  const totalAmount = selectedPackage.price;
  const advanceAmount = Math.round(totalAmount * 0.30); // 30% deposit
  const payableAmount = paymentType === 'advance' ? advanceAmount : totalAmount;
  const platformCommission = Math.round(totalAmount * 0.10); // 10% platform commission

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Simulate network checkout
      await new Promise(res => setTimeout(res, 1200));

      const eventObj = events.find(e => e.id === selectedEventId);

      const bookingObj = await createBooking({
        vendorId: vendor.id,
        vendorName: vendor.name,
        vendorCategory: vendor.category,
        vendorPhoto: vendor.photos[0] || '',
        vendorCity: vendor.city,
        eventId: selectedEventId,
        eventTitle: eventObj ? eventObj.title : 'Custom Event',
        organizerId: currentUser?.id || 'user-' + Date.now(),
        organizerName: currentUser?.user_metadata?.full_name || currentUser?.email?.split('@')[0] || 'Organizer User',
        organizerEmail: currentUser?.email?.trim().toLowerCase() || 'organizer@eventify.com',
        packageId: selectedPackage.id,
        packageName: selectedPackage.name,
        packageTier: selectedPackage.tier,
        totalAmount,
        advanceAmount,
        paidAmount: payableAmount,
        paymentType,
        paymentStatus: paymentType === 'full' ? 'paid' : 'partial',
        bookingStatus: 'pending',
        bookingDate,
        venueAddress,
        notes
      });

      setCompletedBooking(bookingObj);
    } catch (err) {
      console.error('Booking submission error:', err);
      toast.error('Failed to process booking');
    } finally {
      setLoading(false);
    }
  };

  const handleDone = () => {
    setCompletedBooking(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-100 my-8 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
          <div>
            <div className="text-xs text-blue-200 font-bold uppercase tracking-wider">Book Vendor</div>
            <h3 className="text-lg font-black">{vendor.name}</h3>
          </div>
          <button
            onClick={handleDone}
            className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {completedBooking ? (
          /* Confirmation Screen */
          <div className="p-8 text-center space-y-5">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <div>
              <h4 className="text-2xl font-black text-gray-900">Booking Request Submitted!</h4>
              <p className="text-sm text-gray-600 mt-1">
                Your request has been sent to <strong className="text-gray-900">{completedBooking.vendorName}</strong>. The vendor will confirm your date shortly.
              </p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200 text-left text-xs font-mono space-y-2.5">
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500 font-sans">Booking ID:</span>
                <span className="font-bold text-gray-900">{completedBooking.id}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500 font-sans">Package Tier:</span>
                <span className="font-bold text-indigo-600 capitalize">{completedBooking.packageTier} - {completedBooking.packageName}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500 font-sans">Event Date:</span>
                <span className="font-bold text-gray-900">{completedBooking.bookingDate}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500 font-sans">Total Package Cost:</span>
                <span className="font-bold text-gray-900">₹{completedBooking.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-b pb-2 text-emerald-700">
                <span className="font-sans">Amount Paid Now ({completedBooking.paymentType}):</span>
                <span className="font-black text-sm">₹{completedBooking.paidAmount.toLocaleString()}</span>
              </div>
              {completedBooking.paymentType === 'advance' && (
                <div className="flex justify-between pt-1 text-amber-700 font-sans">
                  <span>Balance Due on Event:</span>
                  <span className="font-bold">₹{(completedBooking.totalAmount - completedBooking.paidAmount).toLocaleString()}</span>
                </div>
              )}
            </div>

            <button
              onClick={handleDone}
              className="w-full py-3.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg transition-all"
            >
              Done & Return to Marketplace
            </button>
          </div>
        ) : (
          /* Form Screen */
          <form onSubmit={handleSubmitBooking} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
            {/* Step 1: Package Selection */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                1. Select Package
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {vendor.packages.map(pkg => {
                  const isSelected = selectedPackage.id === pkg.id;
                  return (
                    <div
                      key={pkg.id}
                      onClick={() => setSelectedPackage(pkg)}
                      className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/40 shadow-sm'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs font-extrabold uppercase text-blue-600">{pkg.tier}</span>
                        <span className="text-xs font-black text-gray-900">₹{pkg.price.toLocaleString()}</span>
                      </div>
                      <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{pkg.name}</h4>
                      <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{pkg.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Event Association & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-blue-600" />
                  Assign to Event
                </label>
                <select
                  value={selectedEventId}
                  onChange={e => setSelectedEventId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Select Event (Optional) --</option>
                  {events.map(ev => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} ({ev.date})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5">Event Date</label>
                <input
                  type="date"
                  required
                  value={bookingDate}
                  onChange={e => setBookingDate(e.target.value)}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Venue Address */}
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1.5 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-blue-600" />
                Venue / Event Location
              </label>
              <input
                type="text"
                required
                value={venueAddress}
                onChange={e => setVenueAddress(e.target.value)}
                placeholder="Full address of the event venue..."
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Special Notes */}
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1.5">Special Instructions / Requirements</label>
              <textarea
                rows={2}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Food preferences, theme instructions, timing details..."
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Step 3: Payment Options & Deposit Selection */}
            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 space-y-4">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                3. Payment Plan Choice
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentType('advance')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    paymentType === 'advance'
                      ? 'border-blue-600 bg-white text-blue-700 shadow-sm'
                      : 'border-gray-200 bg-gray-100 text-gray-600'
                  }`}
                >
                  <div className="text-xs font-extrabold">Advance Deposit (30%)</div>
                  <div className="text-sm font-black text-gray-900 mt-1">₹{advanceAmount.toLocaleString()}</div>
                  <div className="text-[10px] text-gray-500">Pay 30% now, balance on event</div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentType('full')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    paymentType === 'full'
                      ? 'border-blue-600 bg-white text-blue-700 shadow-sm'
                      : 'border-gray-200 bg-gray-100 text-gray-600'
                  }`}
                >
                  <div className="text-xs font-extrabold">Full Payment (100%)</div>
                  <div className="text-sm font-black text-gray-900 mt-1">₹{totalAmount.toLocaleString()}</div>
                  <div className="text-[10px] text-gray-500">Instant guaranteed confirmation</div>
                </button>
              </div>

              {/* Commission & Transparency info */}
              <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-200 text-gray-500 font-medium">
                <span className="flex items-center gap-1">
                  <Info className="h-3.5 w-3.5 text-indigo-500" />
                  Eventify Service Commission (10%):
                </span>
                <span className="font-bold text-gray-700">₹{platformCommission.toLocaleString()} (Included)</span>
              </div>
            </div>

            {/* Payment Method toggle */}
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-2">Payment Gateway</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentGateway('upi')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    paymentGateway === 'upi'
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  UPI / QR Code (GPay, PhonePe)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentGateway('card')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    paymentGateway === 'card'
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  Credit / Debit Card
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    Pay ₹{payableAmount.toLocaleString()} & Book Now
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
