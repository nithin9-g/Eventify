import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  DollarSign, 
  Store, 
  Calendar, 
  Users, 
  CheckCircle2, 
  XCircle, 
  Award, 
  LogOut, 
  Sparkles, 
  Clock, 
  Building2, 
  TrendingUp, 
  Search,
  Lock,
  ArrowRight
} from 'lucide-react';
import { useVendor } from '../context/VendorContext';
import { useEvent } from '../context/EventContext';
import { toast } from 'react-hot-toast';

export default function AdminPage() {
  const navigate = useNavigate();
  const { 
    vendors, 
    bookings, 
    toggleVendorVerification, 
    isAdminLoggedIn, 
    logoutAdmin,
    updateBookingStatus
  } = useVendor();

  const { events } = useEvent();

  const [activeTab, setActiveTab] = useState<'overview' | 'vendors' | 'commission' | 'events'>('overview');
  const [vendorSearch, setVendorSearch] = useState('');

  // Access protection
  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-slate-800 border border-slate-700 text-white rounded-3xl p-8 max-w-md w-full text-center space-y-5 shadow-2xl">
          <div className="w-16 h-16 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto border border-red-500/30">
            <Lock className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-2xl font-black">Admin Access Restricted</h2>
            <p className="text-xs text-slate-400 mt-1">
              Please sign in with administrator credentials to view the Eventify Admin Panel.
            </p>
          </div>

          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-700 text-left text-xs font-mono space-y-1 text-slate-300">
            <div>Email: <span className="text-indigo-400 font-bold">admin.Eventify.01@gmail.com</span></div>
            <div>Password: <span className="text-indigo-400 font-bold">Asd@1234</span></div>
          </div>

          <button
            onClick={() => navigate('/login')}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm rounded-xl shadow-lg transition-all"
          >
            Go to Admin Login Page
          </button>
        </div>
      </div>
    );
  }

  // Financial statistics
  const totalGrossVolume = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalCommissionEarned = bookings.reduce((sum, b) => sum + b.commissionAmount, 0);
  const verifiedVendorsCount = vendors.filter(v => v.verified).length;
  const pendingBookingsCount = bookings.filter(b => b.bookingStatus === 'pending').length;

  const filteredVendors = vendors.filter(v => 
    v.name.toLowerCase().includes(vendorSearch.toLowerCase()) ||
    v.category.toLowerCase().includes(vendorSearch.toLowerCase()) ||
    v.city.toLowerCase().includes(vendorSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Control Room Banner */}
        <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-purple-950 rounded-3xl p-6 sm:p-8 border border-indigo-700/50 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-2 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-black rounded-full">
              <ShieldCheck className="h-4 w-4" />
              <span>EVENTIFY ADMIN PANEL CONTROL CENTER</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-white via-indigo-100 to-blue-200 bg-clip-text text-transparent">
              Platform Administration & Verification
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200/80 font-medium">
              Authenticated Admin: <strong className="text-white">admin.Eventify.01@gmail.com</strong>
            </p>
          </div>

          <div className="flex items-center gap-3 relative z-10">
            <button
              onClick={() => {
                logoutAdmin();
                navigate('/login');
              }}
              className="px-5 py-2.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 font-bold text-xs rounded-xl transition-all flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Sign Out Admin
            </button>
          </div>
        </div>

        {/* Overview Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-5 space-y-2 shadow-lg">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400">
              <span>Commission Revenue (10%)</span>
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-black text-emerald-400">₹{totalCommissionEarned.toLocaleString()}</div>
            <div className="text-[11px] text-slate-400 font-medium">From {bookings.length} vendor bookings</div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-5 space-y-2 shadow-lg">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400">
              <span>Gross Booking Volume</span>
              <DollarSign className="h-4 w-4 text-blue-400" />
            </div>
            <div className="text-3xl font-black text-white">₹{totalGrossVolume.toLocaleString()}</div>
            <div className="text-[11px] text-slate-400 font-medium">Total transaction volume</div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-5 space-y-2 shadow-lg">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400">
              <span>Verified Vendors</span>
              <ShieldCheck className="h-4 w-4 text-purple-400" />
            </div>
            <div className="text-3xl font-black text-purple-300">{verifiedVendorsCount} / {vendors.length}</div>
            <div className="text-[11px] text-slate-400 font-medium">Verified trust badges active</div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-5 space-y-2 shadow-lg">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400">
              <span>Active Events</span>
              <Calendar className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="text-3xl font-black text-indigo-300">{events.length}</div>
            <div className="text-[11px] text-slate-400 font-medium">Created on platform</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
          {[
            { id: 'overview', label: '📊 Admin Overview', icon: TrendingUp },
            { id: 'vendors', label: '🛡️ Vendor Verification Manager', icon: ShieldCheck },
            { id: 'commission', label: '💰 Commission & Financial Ledger', icon: DollarSign },
            { id: 'events', label: '📋 Platform Events', icon: Calendar }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Verification Panel */}
            <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                Quick Vendor Verification Actions
              </h3>
              <p className="text-xs text-slate-400">
                Grant or revoke verified status for vendors to build organizer trust.
              </p>

              <div className="space-y-2.5 max-h-[350px] overflow-y-auto">
                {vendors.map(v => (
                  <div key={v.id} className="p-3.5 bg-slate-900/80 rounded-2xl border border-slate-700/60 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-xs text-white">{v.name}</div>
                      <div className="text-[10px] text-slate-400 capitalize">{v.category} • {v.city} • ₹{v.startingPrice.toLocaleString()}</div>
                    </div>
                    <button
                      onClick={() => toggleVendorVerification(v.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        v.verified
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                      }`}
                    >
                      {v.verified ? 'Verified ✓' : 'Verify Badge'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Platform Revenue Breakdown */}
            <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-emerald-400" />
                Eventify Commission Breakdown (10%)
              </h3>
              <div className="bg-slate-900 rounded-2xl p-4 border border-slate-700 text-xs space-y-3 font-mono">
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400 font-sans">Commission Rate:</span>
                  <span className="font-bold text-emerald-400">10% Platform Fee</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400 font-sans">Total Commission Ledger:</span>
                  <span className="font-bold text-emerald-400 text-sm">₹{totalCommissionEarned.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-sans">Total Booking Transactions:</span>
                  <span className="font-bold text-white">{bookings.length} Bookings</span>
                </div>
              </div>

              {/* Status summary */}
              <div className="pt-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Booking Status Pipeline</h4>
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-2xl">
                    Pending ({bookings.filter(b => b.bookingStatus === 'pending').length})
                  </div>
                  <div className="p-3 bg-blue-500/10 border border-blue-500/30 text-blue-300 rounded-2xl">
                    Confirmed ({bookings.filter(b => b.bookingStatus === 'confirmed').length})
                  </div>
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-2xl">
                    Completed ({bookings.filter(b => b.bookingStatus === 'completed').length})
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Vendor Verification Manager */}
        {activeTab === 'vendors' && (
          <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">Vendor Directory & Verification Manager</h3>
                <p className="text-xs text-slate-400">Toggle verification badges to build trust across the marketplace</p>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={vendorSearch}
                  onChange={e => setVendorSearch(e.target.value)}
                  placeholder="Filter vendor name or city..."
                  className="pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300 font-medium">
                <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700">
                  <tr>
                    <th className="p-4">Vendor</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Starting Price</th>
                    <th className="p-4">Rating</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {filteredVendors.map(v => (
                    <tr key={v.id} className="hover:bg-slate-700/40 transition-colors">
                      <td className="p-4 font-bold text-white flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-700">
                          <img src={v.photos[0]} alt="" className="w-full h-full object-cover" />
                        </div>
                        <span>{v.name}</span>
                      </td>
                      <td className="p-4 capitalize">{v.category}</td>
                      <td className="p-4">{v.location}, {v.city}</td>
                      <td className="p-4 font-bold text-white">₹{v.startingPrice.toLocaleString()}</td>
                      <td className="p-4 text-amber-400 font-bold">⭐ {v.rating} ({v.reviewCount})</td>
                      <td className="p-4">
                        {v.verified ? (
                          <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full text-[11px] font-bold border border-emerald-500/30">
                            Verified ✓
                          </span>
                        ) : (
                          <span className="bg-slate-700 text-slate-400 px-2.5 py-1 rounded-full text-[11px] font-bold">
                            Standard
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => toggleVendorVerification(v.id)}
                          className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                            v.verified
                              ? 'bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md'
                          }`}
                        >
                          {v.verified ? 'Revoke Verification' : 'Verify Vendor'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Commission & Financial Ledger */}
        {activeTab === 'commission' && (
          <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white">Commission & Financial Ledger</h3>
              <p className="text-xs text-slate-400">Itemized breakdown of gross booking amounts and Eventify 10% platform commission</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300 font-medium">
                <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700">
                  <tr>
                    <th className="p-4">Booking ID</th>
                    <th className="p-4">Vendor Name</th>
                    <th className="p-4">Package</th>
                    <th className="p-4">Gross Amount</th>
                    <th className="p-4">Paid Deposit</th>
                    <th className="p-4">Eventify Commission (10%)</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {bookings.map(b => (
                    <tr key={b.id} className="hover:bg-slate-700/40 transition-colors">
                      <td className="p-4 font-mono text-slate-400">{b.id}</td>
                      <td className="p-4 font-bold text-white">{b.vendorName}</td>
                      <td className="p-4">{b.packageTier} - {b.packageName}</td>
                      <td className="p-4 font-bold text-white">₹{b.totalAmount.toLocaleString()}</td>
                      <td className="p-4 text-emerald-400 font-bold">₹{b.paidAmount.toLocaleString()} ({b.paymentType})</td>
                      <td className="p-4 font-black text-emerald-400">₹{b.commissionAmount.toLocaleString()}</td>
                      <td className="p-4 uppercase font-bold text-[11px]">
                        <span className={`px-2.5 py-1 rounded-full ${
                          b.bookingStatus === 'confirmed' ? 'bg-blue-500/20 text-blue-300' : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          {b.bookingStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Platform Events */}
        {activeTab === 'events' && (
          <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white">Platform User Events Moderation</h3>
              <p className="text-xs text-slate-400">View events created across the Eventify platform</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {events.map(ev => (
                <div key={ev.id} className="bg-slate-900 p-5 rounded-2xl border border-slate-700 space-y-2">
                  <span className="text-[10px] font-extrabold uppercase bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full">
                    {ev.type}
                  </span>
                  <h4 className="text-base font-bold text-white">{ev.title}</h4>
                  <p className="text-xs text-slate-400">Location: {ev.location} • Date: {ev.date}</p>
                  <div className="text-xs text-indigo-300 font-semibold pt-1">
                    Guests Invited: {ev.guests?.length || 0}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
