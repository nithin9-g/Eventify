import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MenuIcon, X, PlusCircle, LogOut, Sparkles, Store, Calendar, ShieldCheck, User as UserIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useVendor } from '../context/VendorContext';
import { useEvent } from '../context/EventContext';
import { toast } from 'react-hot-toast';
import Logo from './Logo';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdminLoggedIn } = useVendor();
  const { currentUser } = useEvent();
  
  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };
  
  const isActive = (path: string) => location.pathname === path;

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

  const userDisplayName = currentUser?.user_metadata?.full_name || currentUser?.email?.split('@')[0] || 'Profile';
  const userInitials = userDisplayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  return (
    <nav className="bg-white/90 backdrop-blur-md sticky top-0 z-50 border-b border-gray-200/50 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Logo size="small" />
              <span className="text-xl font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 bg-clip-text text-transparent">Eventify</span>
            </Link>
          </div>
          
          {/* Desktop menu */}
          <div className="hidden sm:ml-6 sm:flex sm:items-center sm:space-x-2 lg:space-x-3">
            <Link 
              to="/" 
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/') 
                ? 'text-purple-700 font-bold bg-purple-50/80' 
                : 'text-gray-700 hover:text-purple-600 hover:bg-gray-50'}`}
            >
              Home
            </Link>

            <Link 
              to="/vendors" 
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all ${isActive('/vendors') 
                ? 'text-purple-700 font-bold bg-purple-50/80' 
                : 'text-gray-700 hover:text-purple-600 hover:bg-gray-50'}`}
            >
              <Store className="h-4 w-4 text-purple-600" />
              Vendor Marketplace
            </Link>

            <Link 
              to="/vendor-bookings" 
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1 transition-all ${isActive('/vendor-bookings') 
                ? 'text-purple-700 font-bold bg-purple-50/80' 
                : 'text-gray-700 hover:text-purple-600 hover:bg-gray-50'}`}
            >
              <Calendar className="h-4 w-4 text-indigo-500" />
              My Bookings
            </Link>

            {isAdminLoggedIn && (
              <Link 
                to="/admin" 
                className={`px-3 py-2 rounded-lg text-sm font-extrabold flex items-center gap-1.5 bg-purple-50 text-purple-700 border border-purple-200 transition-all ${isActive('/admin') 
                  ? 'ring-2 ring-purple-500' 
                  : 'hover:bg-purple-100'}`}
              >
                <ShieldCheck className="h-4 w-4 text-purple-600" />
                Admin Panel
              </Link>
            )}

            <Link 
              to="/my-events" 
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/my-events') 
                ? 'text-purple-700 font-bold bg-purple-50/80' 
                : 'text-gray-700 hover:text-purple-600 hover:bg-gray-50'}`}
            >
              My Events
            </Link>

            <Link 
              to="/ai-assistant" 
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1 transition-all ${isActive('/ai-assistant') 
                ? 'text-purple-700 font-bold bg-purple-50/80' 
                : 'text-gray-700 hover:text-purple-600 hover:bg-gray-50'}`}
            >
              <Sparkles className="h-4 w-4 text-indigo-500" />
              AI Assistant
            </Link>

            <Link 
              to="/create-event" 
              className="px-3.5 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 transition-all flex items-center shadow-sm hover:shadow"
            >
              <PlusCircle className="h-4 w-4 mr-1.5" />
              Create Event
            </Link>

            {/* Profile Section Button */}
            <Link
              to="/profile"
              className={`px-3 py-1.5 rounded-xl text-sm font-semibold flex items-center gap-2 border transition-all ${
                isActive('/profile')
                  ? 'bg-purple-100/80 border-purple-300 text-purple-800 shadow-sm'
                  : 'bg-gray-50/80 border-gray-200/80 text-gray-700 hover:bg-purple-50 hover:border-purple-200 hover:text-purple-700'
              }`}
              title="My Profile"
            >
              <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                {userInitials}
              </div>
              <span className="max-w-[100px] truncate">{userDisplayName}</span>
            </Link>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-gray-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Log out"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
          
          {/* Mobile menu button */}
          <div className="flex items-center sm:hidden">
            <button
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-purple-600 focus:outline-none"
            >
              {isOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <MenuIcon className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile menu */}
      {isOpen && (
        <div className="sm:hidden bg-white/95 backdrop-blur-md border-b border-gray-200">
          <div className="pt-2 pb-4 space-y-1 px-4">
            {/* Mobile Profile Card Link */}
            <Link
              to="/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 p-3 rounded-xl bg-purple-50/70 border border-purple-100 mb-3"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center font-bold text-sm shadow">
                {userInitials}
              </div>
              <div className="overflow-hidden">
                <div className="text-sm font-bold text-gray-900 truncate">{userDisplayName}</div>
                <div className="text-xs text-purple-600 font-medium flex items-center gap-1">
                  <UserIcon className="w-3 h-3" /> View Profile & Details
                </div>
              </div>
            </Link>

            <Link
              to="/"
              className={`block px-3 py-2 rounded-lg text-base font-medium ${
                isActive('/') ? 'text-purple-700 bg-purple-50 font-bold' : 'text-gray-700 hover:text-purple-600'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/vendors"
              className={`block px-3 py-2 rounded-lg text-base font-medium flex items-center gap-2 ${
                isActive('/vendors') ? 'text-purple-700 bg-purple-50 font-bold' : 'text-gray-700 hover:text-purple-600'
              }`}
              onClick={() => setIsOpen(false)}
            >
              <Store className="h-4 w-4 text-purple-600" />
              Vendor Marketplace
            </Link>
            <Link
              to="/vendor-bookings"
              className={`block px-3 py-2 rounded-lg text-base font-medium flex items-center gap-2 ${
                isActive('/vendor-bookings') ? 'text-purple-700 bg-purple-50 font-bold' : 'text-gray-700 hover:text-purple-600'
              }`}
              onClick={() => setIsOpen(false)}
            >
              <Calendar className="h-4 w-4 text-indigo-500" />
              My Vendor Bookings
            </Link>

            {isAdminLoggedIn && (
              <Link
                to="/admin"
                className={`block px-3 py-2 rounded-lg text-base font-bold text-purple-700 bg-purple-50 flex items-center gap-2`}
                onClick={() => setIsOpen(false)}
              >
                <ShieldCheck className="h-4 w-4 text-purple-600" />
                Admin Panel
              </Link>
            )}

            <Link
              to="/my-events"
              className={`block px-3 py-2 rounded-lg text-base font-medium ${
                isActive('/my-events') ? 'text-purple-700 bg-purple-50 font-bold' : 'text-gray-700 hover:text-purple-600'
              }`}
              onClick={() => setIsOpen(false)}
            >
              My Events
            </Link>
            <Link
              to="/ai-assistant"
              className={`block px-3 py-2 rounded-lg text-base font-medium flex items-center gap-1.5 ${
                isActive('/ai-assistant') ? 'text-purple-700 bg-purple-50 font-bold' : 'text-gray-700 hover:text-purple-600'
              }`}
              onClick={() => setIsOpen(false)}
            >
              <Sparkles className="h-4 w-4 text-indigo-500" />
              AI Assistant
            </Link>
            <Link
              to="/create-event"
              className="block px-3 py-2.5 rounded-lg text-base font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-center shadow mt-3"
              onClick={() => setIsOpen(false)}
            >
              Create Event
            </Link>
            <button
              onClick={() => {
                handleLogout();
                setIsOpen(false);
              }}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-base font-medium text-rose-600 hover:bg-rose-50 mt-2 transition-colors"
            >
              <div className="flex items-center">
                <LogOut className="h-4 w-4 mr-2" />
                Logout Account
              </div>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;