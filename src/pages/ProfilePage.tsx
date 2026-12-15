import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, ShieldCheck, Copy, Check, LogOut, Edit3, Save, KeyRound, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useEvent } from '../context/EventContext';
import { useVendor } from '../context/VendorContext';
import { toast } from 'react-hot-toast';

const ProfilePage = () => {
  const { currentUser } = useEvent();
  const { isAdminLoggedIn } = useVendor();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [savingName, setSavingName] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    if (currentUser) {
      const storedName = currentUser.user_metadata?.full_name || currentUser.user_metadata?.name || '';
      setDisplayName(storedName);
    }
  }, [currentUser]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast.error('Display name cannot be empty');
      return;
    }

    setSavingName(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: displayName.trim() }
      });

      if (error) throw error;

      toast.success('Profile name updated successfully!');
      setIsEditingName(false);
    } catch (error: any) {
      console.error('Error updating profile name:', error);
      toast.error(error.message || 'Failed to update name');
    } finally {
      setSavingName(false);
    }
  };

  const handleCopyUserId = () => {
    if (currentUser?.id) {
      navigator.clipboard.writeText(currentUser.id);
      setCopiedId(true);
      toast.success('User ID copied to clipboard');
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      toast.success('Successfully logged out');
      navigate('/login');
    } catch (error: any) {
      toast.error(error.message || 'Error logging out');
    }
  };

  const email = currentUser?.email || 'user@example.com';
  const displayTitle = displayName || email.split('@')[0];
  const userInitials = displayTitle
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
          <User className="h-8 w-8 text-purple-600" />
          My Profile
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Manage your account details, user profile information, and security settings.
        </p>
      </div>

      {/* Main Profile Card */}
      <div className="bg-white/85 backdrop-blur-md rounded-2xl shadow-xl border border-gray-100/80 overflow-hidden mb-8">
        {/* Banner */}
        <div className="h-32 bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-500 relative">
          <div className="absolute -bottom-10 left-6 sm:left-8">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-tr from-purple-700 to-indigo-500 p-1 shadow-lg flex items-center justify-center">
              <div className="h-full w-full rounded-xl bg-white flex items-center justify-center text-purple-700 font-bold text-2xl shadow-inner">
                {userInitials}
              </div>
            </div>
          </div>
        </div>

        {/* User Quick Info Header */}
        <div className="pt-12 px-6 sm:px-8 pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-gray-900">{displayTitle}</h2>
              {isAdminLoggedIn ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                  Admin
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                  <Sparkles className="w-3.5 h-3.5 mr-1" />
                  User
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-0.5">{email}</p>
          </div>

          <button
            onClick={handleLogout}
            className="inline-flex items-center justify-center px-4 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-xl font-medium text-sm transition-all duration-200 shadow-sm hover:shadow"
          >
            <LogOut className="w-4 h-4 mr-2 text-rose-600" />
            Log Out
          </button>
        </div>

        {/* User Details Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
            Account Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Display Name Box */}
            <div className="bg-gray-50/80 rounded-xl p-4 border border-gray-200/60">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Display Name
              </label>

              {isEditingName ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Enter your name"
                    className="flex-grow px-3 py-1.5 bg-white border border-purple-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-800"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={savingName}
                    className="inline-flex items-center px-3 py-1.5 bg-purple-600 text-white rounded-lg text-xs font-semibold hover:bg-purple-700 transition-colors shadow-sm disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5 mr-1" />
                    {savingName ? 'Saving...' : 'Save'}
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-base font-medium text-gray-900">
                    {displayName || <span className="text-gray-400 italic">Not set</span>}
                  </span>
                  <button
                    onClick={() => setIsEditingName(true)}
                    className="inline-flex items-center text-xs font-medium text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-md transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5 mr-1" />
                    Edit
                  </button>
                </div>
              )}
            </div>

            {/* Email Address Box */}
            <div className="bg-gray-50/80 rounded-xl p-4 border border-gray-200/60">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-base font-medium text-gray-900 overflow-hidden">
                  <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="truncate">{email}</span>
                </div>
                <span className="inline-flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex-shrink-0">
                  <Check className="w-3 h-3 mr-1" />
                  Verified
                </span>
              </div>
            </div>

            {/* User Role Box */}
            <div className="bg-gray-50/80 rounded-xl p-4 border border-gray-200/60">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Account Role
              </label>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-purple-600" />
                <span className="text-base font-semibold text-gray-900">
                  {isAdminLoggedIn ? 'Administrator' : 'Standard User'}
                </span>
              </div>
            </div>

            {/* User Unique ID Box */}
            <div className="bg-gray-50/80 rounded-xl p-4 border border-gray-200/60">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                User ID
              </label>
              <div className="flex items-center justify-between font-mono text-xs text-gray-600 bg-white p-2 rounded border border-gray-200">
                <span className="truncate mr-2">{currentUser?.id || 'N/A'}</span>
                <button
                  onClick={handleCopyUserId}
                  className="text-gray-500 hover:text-purple-600 transition-colors flex-shrink-0"
                  title="Copy User ID"
                >
                  {copiedId ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Security & Action Section */}
        <div className="bg-gray-50/70 p-6 sm:p-8 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900">Authentication & Security</h4>
              <p className="text-xs text-gray-500">Your session is secured with Supabase Auth.</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white rounded-xl font-semibold text-sm transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Log Out Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
