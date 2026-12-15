import { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { Event, Guest } from '../types/eventTypes';
import { useNavigate } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';

interface EventContextType {
  events: Event[];
  addEvent: (event: Omit<Event, 'id' | 'organizer_id' | 'created_at'>) => Promise<void>;
  updateEvent: (id: string, updatedEvent: Partial<Event>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  addGuest: (eventId: string, guest: Omit<Guest, 'id' | 'event_id' | 'created_at'>) => Promise<Guest | null>;
  updateGuestStatus: (eventId: string, guestId: string, status: 'confirmed' | 'declined' | 'pending') => Promise<void>;
  removeGuest: (eventId: string, guestId: string) => Promise<void>;
  loading: boolean;
  currentUser: User | null;
}

const EventContext = createContext<EventContextType | undefined>(undefined);

export const useEvent = () => {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEvent must be used within an EventProvider');
  }
  return context;
};

export const EventProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();

    // Listen for auth state changes (login, logout, account switch)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user ?? null);
      if (session?.user) {
        fetchEvents();
      }
    });

    // Subscribe to realtime guest status updates so counts update live across devices
    const channel = supabase
      .channel('public:guests_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'guests' },
        () => {
          fetchEvents();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, []);

  const checkAuth = async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {
      toast.error('Please sign in to continue');
      navigate('/login');
      return null;
    }
    setCurrentUser(user);
    return user;
  };

  const fetchEvents = async () => {
    try {
      const user = await checkAuth();
      if (!user) return;

      const { data: eventsData, error } = await supabase
        .from('events')
        .select(`
          *,
          guests (*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setEvents(eventsData || []);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const addEvent = async (event: Omit<Event, 'id' | 'organizer_id' | 'created_at'>) => {
    try {
      const user = await checkAuth();
      if (!user) return;

      const { data, error } = await supabase
        .from('events')
        .insert([{
          organizer_id: user.id,
          title: event.title,
          type: event.type,
          date: event.date,
          time: event.time,
          location: event.location,
          description: event.description,
          image_url: event.image_url,
          is_multi_day: event.is_multi_day || false,
          payment_enabled: event.payment_enabled || false,
          weather_alert: event.weather_alert || false
        }])
        .select()
        .single();

      if (error) throw error;

      setEvents(prev => [data, ...prev]);
      toast.success('Event created successfully');
    } catch (error) {
      console.error('Error adding event:', error);
      toast.error('Failed to create event');
      throw error;
    }
  };

  const updateEvent = async (id: string, updatedEvent: Partial<Event>) => {
    try {
      const user = await checkAuth();
      if (!user) return;

      const { error } = await supabase
        .from('events')
        .update({
          title: updatedEvent.title,
          type: updatedEvent.type,
          date: updatedEvent.date,
          time: updatedEvent.time,
          location: updatedEvent.location,
          description: updatedEvent.description,
          image_url: updatedEvent.image_url,
          is_multi_day: updatedEvent.is_multi_day,
          payment_enabled: updatedEvent.payment_enabled,
          weather_alert: updatedEvent.weather_alert
        })
        .eq('id', id);

      if (error) throw error;

      setEvents(prev => prev.map(event => 
        event.id === id ? { ...event, ...updatedEvent } : event
      ));
      toast.success('Event updated successfully');
    } catch (error) {
      console.error('Error updating event:', error);
      toast.error('Failed to update event');
      throw error;
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      const user = await checkAuth();
      if (!user) return;

      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setEvents(prev => prev.filter(event => event.id !== id));
      toast.success('Event deleted successfully');
    } catch (error) {
      console.error('Error deleting event:', error);
      toast.error('Failed to delete event');
      throw error;
    }
  };

  const addGuest = async (eventId: string, guest: Omit<Guest, 'id' | 'event_id' | 'created_at'>): Promise<Guest | null> => {
    try {
      const user = await checkAuth();
      if (!user) return null;

      const normalizedEmail = guest.guest_email.trim().toLowerCase();

      // Check for duplicate guest in state
      const targetEvent = events.find(e => e.id === eventId);
      const existingGuest = targetEvent?.guests?.find(
        g => g.guest_email.trim().toLowerCase() === normalizedEmail
      );

      if (existingGuest) {
        toast.error(`Guest with email "${guest.guest_email}" is already in the guest list.`);
        return null;
      }

      const { data, error } = await supabase
        .from('guests')
        .insert([{
          event_id: eventId,
          guest_name: guest.guest_name,
          guest_email: normalizedEmail,
          status: guest.status,
          payment_status: guest.payment_status || 'pending',
          gift_amount: guest.gift_amount || 0
        }])
        .select()
        .single();

      if (error) throw error;

      setEvents(prev => prev.map(event => {
        if (event.id === eventId) {
          return {
            ...event,
            guests: [...(event.guests || []), data]
          };
        }
        return event;
      }));
      toast.success('Guest added successfully');
      return data;
    } catch (error) {
      console.error('Error adding guest:', error);
      toast.error('Failed to add guest');
      throw error;
    }
  };

  const updateGuestStatus = async (eventId: string, guestId: string, status: 'confirmed' | 'declined' | 'pending') => {
    try {
      const user = await checkAuth();
      if (!user) return;

      const { error } = await supabase
        .from('guests')
        .update({ status })
        .eq('id', guestId);

      if (error) throw error;

      setEvents(prev => prev.map(event => {
        if (event.id === eventId) {
          return {
            ...event,
            guests: event.guests?.map(g => g.id === guestId ? { ...g, status } : g)
          };
        }
        return event;
      }));
      toast.success('Guest status updated');
    } catch (error) {
      console.error('Error updating guest:', error);
      toast.error('Failed to update guest status');
      throw error;
    }
  };

  const removeGuest = async (eventId: string, guestId: string) => {
    try {
      const user = await checkAuth();
      if (!user) return;

      const { error } = await supabase
        .from('guests')
        .delete()
        .eq('id', guestId);

      if (error) throw error;

      setEvents(prev => prev.map(event => {
        if (event.id === eventId) {
          return {
            ...event,
            guests: event.guests?.filter(g => g.id !== guestId)
          };
        }
        return event;
      }));
      toast.success('Guest removed successfully');
    } catch (error) {
      console.error('Error removing guest:', error);
      toast.error('Failed to remove guest');
      throw error;
    }
  };

  return (
    <EventContext.Provider value={{ 
      events, addEvent, updateEvent, deleteEvent, 
      addGuest, updateGuestStatus, removeGuest,
      loading, currentUser 
    }}>
      {children}
    </EventContext.Provider>
  );
};