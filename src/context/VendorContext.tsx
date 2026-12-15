import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import {
  Vendor,
  VendorBooking,
  VendorReview,
  VendorChatMessage,
  AIVendorMatchResult,
} from '../types/vendorTypes';
import { MOCK_VENDORS } from '../data/mockVendors';
import { aiVendorMatch } from '../lib/gemini';

interface VendorContextType {
  vendors: Vendor[];
  shortlist: string[];
  bookings: VendorBooking[];
  chatMessages: Record<string, VendorChatMessage[]>;
  adminMode: boolean;
  isAdminLoggedIn: boolean;

  toggleShortlist: (vendorId: string) => void;
  clearShortlist: () => void;
  isShortlisted: (vendorId: string) => boolean;

  createBooking: (
    booking: Omit<VendorBooking, 'id' | 'createdAt' | 'commissionAmount'>
  ) => Promise<VendorBooking>;
  updateBookingStatus: (
    bookingId: string,
    status: VendorBooking['bookingStatus']
  ) => void;
  payRemainingBalance: (bookingId: string) => void;

  addVendorReview: (
    vendorId: string,
    review: Omit<VendorReview, 'id' | 'date'>
  ) => void;
  toggleVendorVerification: (vendorId: string) => void;

  sendChatMessage: (
    bookingId: string,
    text: string,
    sender?: 'organizer' | 'vendor'
  ) => void;
  toggleAdminMode: () => void;
  setAdminAuthenticated: (status: boolean) => void;
  logoutAdmin: () => void;

  matchVendorsWithAI: (promptText: string) => Promise<AIVendorMatchResult>;
}

const VendorContext = createContext<VendorContextType | undefined>(undefined);

export const useVendor = () => {
  const context = useContext(VendorContext);
  if (!context) {
    throw new Error('useVendor must be used within a VendorProvider');
  }
  return context;
};

const STORAGE_KEYS = {
  VENDORS: 'eventify_vendors_v1',
  SHORTLIST: 'eventify_vendor_shortlist_v1',
  BOOKINGS: 'eventify_vendor_bookings_v1',
  CHAT: 'eventify_vendor_chat_v1',
  ADMIN: 'eventify_vendor_admin_v1',
};

export const VendorProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [vendors, setVendors] = useState<Vendor[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.VENDORS);
    return saved ? JSON.parse(saved) : MOCK_VENDORS;
  });

  const [shortlist, setShortlist] = useState<string[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SHORTLIST);
    return saved ? JSON.parse(saved) : [];
  });

  const [bookings, setBookings] = useState<VendorBooking[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    return saved ? JSON.parse(saved) : [];
  });

  const [chatMessages, setChatMessages] = useState<
    Record<string, VendorChatMessage[]>
  >(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CHAT);
    return saved ? JSON.parse(saved) : {};
  });

  const [adminMode, setAdminMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ADMIN);
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VENDORS, JSON.stringify(vendors));
  }, [vendors]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SHORTLIST, JSON.stringify(shortlist));
  }, [shortlist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CHAT, JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(adminMode));
  }, [adminMode]);

  const toggleShortlist = (vendorId: string) => {
    setShortlist((prev) => {
      if (prev.includes(vendorId)) {
        toast.success('Removed vendor from comparison');
        return prev.filter((id) => id !== vendorId);
      } else {
        if (prev.length >= 4) {
          toast.error('You can compare up to 4 vendors at a time');
          return prev;
        }
        toast.success('Added vendor to comparison');
        return [...prev, vendorId];
      }
    });
  };

  const clearShortlist = () => {
    setShortlist([]);
  };

  const isShortlisted = (vendorId: string) => shortlist.includes(vendorId);

  const sendChatMessage = (
    bookingId: string,
    text: string,
    sender: 'organizer' | 'vendor' = 'organizer'
  ) => {
    const newMessage: VendorChatMessage = {
      id: 'msg-' + Date.now(),
      bookingId,
      sender,
      senderName: sender === 'organizer' ? 'Organizer' : 'Vendor',
      text,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setChatMessages((prev) => ({
      ...prev,
      [bookingId]: [...(prev[bookingId] || []), newMessage],
    }));
  };

  const createBooking = async (
    bookingData: Omit<VendorBooking, 'id' | 'createdAt' | 'commissionAmount'>
  ): Promise<VendorBooking> => {
    const commission = Math.round(bookingData.totalAmount * 0.1);
    const newBooking: VendorBooking = {
      ...bookingData,
      id: 'bk-' + Date.now(),
      createdAt: new Date().toISOString(),
      commissionAmount: commission,
    };

    setBookings((prev) => [newBooking, ...prev]);
    toast.success(`Booking request submitted to ${bookingData.vendorName}!`);

    sendChatMessage(
      newBooking.id,
      `Hello! Booking #${newBooking.id.slice(-6).toUpperCase()} created for ${newBooking.packageName} on ${newBooking.bookingDate}. Notes: ${newBooking.notes || 'None'}`,
      'organizer'
    );

    return newBooking;
  };

  const updateBookingStatus = (
    bookingId: string,
    status: VendorBooking['bookingStatus']
  ) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, bookingStatus: status } : b))
    );
    toast.success(`Booking status updated to ${status.toUpperCase()}`);
  };

  const payRemainingBalance = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          return {
            ...b,
            paidAmount: b.totalAmount,
            paymentStatus: 'paid',
          };
        }
        return b;
      })
    );
    toast.success('Remaining balance paid successfully!');
  };

  const addVendorReview = (
    vendorId: string,
    reviewInput: Omit<VendorReview, 'id' | 'date'>
  ) => {
    const newReview: VendorReview = {
      ...reviewInput,
      id: 'rev-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
    };

    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vendorId) {
          const updatedReviews = [newReview, ...v.reviews];
          const avgRating = Number(
            (
              updatedReviews.reduce((sum, r) => sum + r.rating, 0) /
              updatedReviews.length
            ).toFixed(2)
          );
          return {
            ...v,
            reviews: updatedReviews,
            rating: avgRating,
            reviewCount: updatedReviews.length,
          };
        }
        return v;
      })
    );
    toast.success('Thank you! Your review has been published.');
  };

  const toggleVendorVerification = (vendorId: string) => {
    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vendorId) {
          const nextState = !v.verified;
          toast.success(
            `${v.name} is now ${nextState ? 'VERIFIED ✓' : 'UNVERIFIED'}`
          );
          return { ...v, verified: nextState };
        }
        return v;
      })
    );
  };

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem('eventify_admin_auth_v1');
    return saved === 'true';
  });

  const setAdminAuthenticated = (status: boolean) => {
    setIsAdminLoggedIn(status);
    setAdminMode(status);
    localStorage.setItem('eventify_admin_auth_v1', String(status));
    localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(status));
  };

  const logoutAdmin = () => {
    setAdminAuthenticated(false);
    toast.success('Admin logged out successfully');
  };

  const toggleAdminMode = () => {
    setAdminMode((prev) => {
      const next = !prev;
      toast.success(
        next ? 'Switched to Admin Verification Mode' : 'Switched to Organizer View'
      );
      return next;
    });
  };

  const matchVendorsWithAI = async (
    promptText: string
  ): Promise<AIVendorMatchResult> => {
    return aiVendorMatch(promptText, vendors);
  };

  return (
    <VendorContext.Provider
      value={{
        vendors,
        shortlist,
        bookings,
        chatMessages,
        adminMode,
        isAdminLoggedIn,
        toggleShortlist,
        clearShortlist,
        isShortlisted,
        createBooking,
        updateBookingStatus,
        payRemainingBalance,
        addVendorReview,
        toggleVendorVerification,
        sendChatMessage,
        toggleAdminMode,
        setAdminAuthenticated,
        logoutAdmin,
        matchVendorsWithAI,
      }}
    >
      {children}
    </VendorContext.Provider>
  );
};
