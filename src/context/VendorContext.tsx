import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import {
  Vendor,
  VendorCategory,
  VendorBooking,
  VendorReview,
  VendorChatMessage,
  AIVendorMatchResult,
} from '../types/vendorTypes';
import { MOCK_VENDORS } from '../data/mockVendors';
import { aiVendorMatch } from '../lib/gemini';
import { getAmplifyDataClient } from '../lib/amplifyClient';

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

  // Sync VendorBookings & VendorChatMessages with AWS AppSync + DynamoDB when Amplify is active
  useEffect(() => {
    const client = getAmplifyDataClient();
    if (!client) return;

    const bookingSub = client.models.VendorBooking.observeQuery().subscribe({
      next: ({ items }) => {
        if (!items) return;
        const mapped: VendorBooking[] = items.map((item) => ({
          id: item.id,
          vendorId: item.vendorId,
          vendorName: item.vendorName,
          vendorCategory: item.vendorCategory as VendorCategory,
          vendorPhoto: item.vendorPhoto || '',
          vendorCity: item.vendorCity || '',
          eventId: item.eventId || undefined,
          eventTitle: item.eventTitle,
          organizerId: item.organizerId,
          organizerName: item.organizerName,
          organizerEmail: item.organizerEmail,
          packageId: item.packageId,
          packageName: item.packageName,
          packageTier: item.packageTier as VendorBooking['packageTier'],
          totalAmount: item.totalAmount,
          advanceAmount: item.advanceAmount,
          paidAmount: item.paidAmount,
          paymentType: item.paymentType as VendorBooking['paymentType'],
          paymentStatus: item.paymentStatus as VendorBooking['paymentStatus'],
          bookingStatus: item.bookingStatus as VendorBooking['bookingStatus'],
          bookingDate: item.bookingDate,
          venueAddress: item.venueAddress || '',
          notes: item.notes || '',
          createdAt: item.createdAt,
          commissionAmount: item.commissionAmount,
        }));
        mapped.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setBookings(mapped);
      },
      error: (err) => {
        console.warn('Amplify VendorBooking subscription error:', err);
      },
    });

    const chatSub = client.models.VendorChatMessage.observeQuery().subscribe({
      next: ({ items }) => {
        if (!items) return;
        const grouped: Record<string, VendorChatMessage[]> = {};
        for (const item of items) {
          const msg: VendorChatMessage = {
            id: item.id,
            bookingId: item.bookingId,
            sender: item.sender as VendorChatMessage['sender'],
            senderName: item.senderName,
            text: item.text,
            timestamp: item.timestamp,
          };
          if (!grouped[msg.bookingId]) {
            grouped[msg.bookingId] = [];
          }
          grouped[msg.bookingId].push(msg);
        }
        setChatMessages(grouped);
      },
      error: (err) => {
        console.warn('Amplify VendorChatMessage subscription error:', err);
      },
    });

    return () => {
      bookingSub.unsubscribe();
      chatSub.unsubscribe();
    };
  }, []);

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

    const client = getAmplifyDataClient();
    if (client) {
      client.models.VendorChatMessage.create({
        id: newMessage.id,
        bookingId: newMessage.bookingId,
        sender: newMessage.sender,
        senderName: newMessage.senderName,
        text: newMessage.text,
        timestamp: newMessage.timestamp,
      }).catch((err) => {
        console.warn('Failed to persist chat message to Amplify DynamoDB:', err);
      });
    }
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

    const client = getAmplifyDataClient();
    if (client) {
      try {
        await client.models.VendorBooking.create({
          id: newBooking.id,
          bookingRef: newBooking.id,
          vendorId: newBooking.vendorId,
          vendorName: newBooking.vendorName,
          vendorCategory: newBooking.vendorCategory,
          vendorPhoto: newBooking.vendorPhoto,
          vendorCity: newBooking.vendorCity,
          eventId: newBooking.eventId,
          eventTitle: newBooking.eventTitle,
          organizerId: newBooking.organizerId,
          organizerName: newBooking.organizerName,
          organizerEmail: newBooking.organizerEmail,
          packageId: newBooking.packageId,
          packageName: newBooking.packageName,
          packageTier: newBooking.packageTier,
          totalAmount: newBooking.totalAmount,
          advanceAmount: newBooking.advanceAmount,
          paidAmount: newBooking.paidAmount,
          paymentType: newBooking.paymentType,
          paymentStatus: newBooking.paymentStatus,
          bookingStatus: newBooking.bookingStatus,
          bookingDate: newBooking.bookingDate,
          venueAddress: newBooking.venueAddress,
          notes: newBooking.notes,
          commissionAmount: newBooking.commissionAmount,
          createdAt: newBooking.createdAt,
        });
      } catch (err) {
        console.warn('Failed to persist booking to Amplify DynamoDB:', err);
      }
    }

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

    const client = getAmplifyDataClient();
    if (client) {
      client.models.VendorBooking.update({
        id: bookingId,
        bookingStatus: status,
      }).catch((err) => {
        console.warn('Failed to update booking status in Amplify DynamoDB:', err);
      });
    }

    toast.success(`Booking status updated to ${status.toUpperCase()}`);
  };

  const payRemainingBalance = (bookingId: string) => {
    let targetTotal = 0;
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          targetTotal = b.totalAmount;
          return {
            ...b,
            paidAmount: b.totalAmount,
            paymentStatus: 'paid',
          };
        }
        return b;
      })
    );

    const client = getAmplifyDataClient();
    if (client && targetTotal > 0) {
      client.models.VendorBooking.update({
        id: bookingId,
        paidAmount: targetTotal,
        paymentStatus: 'paid',
      }).catch((err) => {
        console.warn('Failed to update payment in Amplify DynamoDB:', err);
      });
    }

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
