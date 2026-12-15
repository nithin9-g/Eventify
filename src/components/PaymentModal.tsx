import React, { useState } from 'react';
import { X, CreditCard, ShieldCheck, CheckCircle2, DollarSign, Gift, Ticket, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventTitle: string;
}

export default function PaymentModal({ isOpen, onClose, eventTitle }: PaymentModalProps) {
  const [paymentType, setPaymentType] = useState<'ticket' | 'gift'>('ticket');
  const [ticketTier, setTicketTier] = useState<'general' | 'vip'>('general');
  const [customAmount, setCustomAmount] = useState('50');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi'>('card');

  // Card form state
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');
  const [upiId, setUpiId] = useState('');

  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [txId, setTxId] = useState('');

  if (!isOpen) return null;

  const getAmount = () => {
    if (paymentType === 'gift') return parseFloat(customAmount) || 0;
    return ticketTier === 'general' ? 25 : 75;
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      const generatedTx = 'EVT-TX-' + Math.floor(100000 + Math.random() * 900000);
      setTxId(generatedTx);
      setCompleted(true);
      toast.success('Payment successful!');
    }, 1500);
  };

  const handleResetAndClose = () => {
    setCompleted(false);
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            <h3 className="text-lg font-bold">Secure Payment Integration</h3>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {completed ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2 shadow-inner">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h4 className="text-2xl font-extrabold text-gray-900">Payment Confirmed!</h4>
            <p className="text-sm text-gray-600">
              Thank you for your transaction for <strong className="text-gray-900">{eventTitle}</strong>.
            </p>

            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-left text-xs space-y-2 font-mono text-gray-700">
              <div className="flex justify-between border-b border-gray-200 pb-2">
                <span className="text-gray-500 font-sans">Transaction ID:</span>
                <span className="font-bold text-gray-900">{txId}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-2">
                <span className="text-gray-500 font-sans">Type:</span>
                <span className="capitalize">{paymentType === 'ticket' ? `${ticketTier} Ticket` : 'Gift Registry Contribution'}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-gray-500 font-sans">Amount Paid:</span>
                <span className="font-bold text-emerald-600 text-sm">${getAmount().toFixed(2)} USD</span>
              </div>
            </div>

            <button
              onClick={handleResetAndClose}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-md"
            >
              Done & Return to Event
            </button>
          </div>
        ) : (
          <form onSubmit={handlePay} className="p-6 space-y-5">
            {/* Category selection */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Payment Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentType('ticket')}
                  className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-semibold transition-all ${
                    paymentType === 'ticket'
                      ? 'border-blue-600 bg-blue-50/50 text-blue-700 shadow-sm'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Ticket className="h-4 w-4" />
                  Event Ticket
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentType('gift')}
                  className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-semibold transition-all ${
                    paymentType === 'gift'
                      ? 'border-blue-600 bg-blue-50/50 text-blue-700 shadow-sm'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Gift className="h-4 w-4" />
                  Gift Registry
                </button>
              </div>
            </div>

            {/* Sub-options */}
            {paymentType === 'ticket' ? (
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Select Ticket Tier
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    onClick={() => setTicketTier('general')}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      ticketTier === 'general' ? 'border-blue-600 bg-blue-50/30' : 'border-gray-200'
                    }`}
                  >
                    <div className="font-semibold text-gray-900 text-sm">General Pass</div>
                    <div className="text-xs text-gray-500">$25.00 USD</div>
                  </div>
                  <div
                    onClick={() => setTicketTier('vip')}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      ticketTier === 'vip' ? 'border-blue-600 bg-blue-50/30' : 'border-gray-200'
                    }`}
                  >
                    <div className="font-semibold text-gray-900 text-sm">VIP Pass 👑</div>
                    <div className="text-xs text-gray-500">$75.00 USD</div>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  Gift Contribution Amount ($ USD)
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="number"
                    min="1"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    required
                    className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Payment Gateway
              </label>
              <div className="flex gap-4 border-b border-gray-200 pb-2 mb-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`text-xs font-bold pb-1 transition-all ${
                    paymentMethod === 'card' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-400'
                  }`}
                >
                  Credit / Debit Card (Stripe)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`text-xs font-bold pb-1 transition-all ${
                    paymentMethod === 'upi' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-400'
                  }`}
                >
                  UPI / QR Code
                </button>
              </div>

              {paymentMethod === 'card' ? (
                <div className="space-y-3">
                  <div>
                    <input
                      type="text"
                      placeholder="Cardholder Name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Card Number (e.g. 4242 4242 4242 4242)"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="MM/YY"
                      required
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="password"
                      placeholder="CVV"
                      maxLength={4}
                      required
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <input
                    type="text"
                    placeholder="Enter UPI ID (e.g. user@okaxis)"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-[11px] text-gray-500 mt-2">
                    A payment request will be sent to your UPI app.
                  </p>
                </div>
              )}
            </div>

            {/* Total & Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    Pay ${getAmount().toFixed(2)} USD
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
