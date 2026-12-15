import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, CheckCircle2, XCircle, Clock3, Sparkles, Download, ExternalLink } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { Event, Guest } from '../types/eventTypes';
import { getGoogleCalendarUrl, getOutlookCalendarUrl, downloadIcsFile } from '../lib/calendar';

export default function RSVPPage() {
  const { eventId, guestId } = useParams<{ eventId: string; guestId: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [guest, setGuest] = useState<Guest | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [eventId, guestId]);

  const fetchData = async () => {
    if (!eventId || !guestId) {
      setError('Invalid RSVP link.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // Fetch event
      const { data: eventData, error: eventErr } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .single();

      if (eventErr || !eventData) {
        throw new Error('Event not found or link has expired.');
      }
      setEvent(eventData);

      // Fetch guest
      const { data: guestData, error: guestErr } = await supabase
        .from('guests')
        .select('*')
        .eq('id', guestId)
        .eq('event_id', eventId)
        .single();

      if (guestErr || !guestData) {
        throw new Error('Guest record not found.');
      }
      setGuest(guestData);
    } catch (err: any) {
      console.error('Error fetching RSVP details:', err);
      setError(err.message || 'Failed to load event details.');
    } finally {
      setLoading(false);
    }
  };

  const handleRSVP = async (newStatus: 'confirmed' | 'declined') => {
    if (!guest || !eventId || !guestId) return;

    setSubmitting(true);
    try {
      const { error: updateErr } = await supabase
        .from('guests')
        .update({ status: newStatus })
        .eq('id', guestId)
        .eq('event_id', eventId);

      if (updateErr) throw updateErr;

      setGuest(prev => (prev ? { ...prev, status: newStatus } : null));

      if (newStatus === 'confirmed') {
        toast.success(`Awesome! You've confirmed your attendance for ${event?.title}!`);
      } else {
        toast.success(`You have declined the invitation to ${event?.title}.`);
      }
    } catch (err: any) {
      console.error('Error updating RSVP:', err);
      toast.error('Failed to submit your RSVP. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400 text-sm">Loading invitation details...</p>
        </div>
      </div>
    );
  }

  if (error || !event || !guest) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl max-w-md w-full text-center shadow-2xl">
          <div className="w-16 h-16 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold mb-2">Invitation Not Found</h2>
          <p className="text-gray-400 text-sm mb-6">{error || 'This invitation link is invalid or may have expired.'}</p>
          <Link
            to="/"
            className="inline-flex items-center justify-center px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-all"
          >
            Go to Eventify Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 py-12">
      <div className="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        {/* Cover / Header */}
        <div
          className="h-48 sm:h-56 bg-cover bg-center relative flex items-end p-6"
          style={{ backgroundImage: `url(${event.image_url || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1200'})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent"></div>
          <div className="relative z-10">
            <span className="px-3 py-1 bg-indigo-500/30 backdrop-blur-md border border-indigo-400/30 text-indigo-300 text-xs font-semibold rounded-full uppercase tracking-wider mb-2 inline-block">
              {event.type} Invitation
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">{event.title}</h1>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Greeting */}
          <div className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-2xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center font-bold text-lg">
              {guest.guest_name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-xs text-gray-400">Invited Guest</p>
              <p className="text-sm font-semibold text-white">{guest.guest_name}</p>
            </div>
          </div>

          {/* Event Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-800/40 border border-slate-800 p-3.5 rounded-2xl flex flex-col items-start gap-1">
              <Calendar className="w-4 h-4 text-indigo-400 mb-1" />
              <span className="text-xs text-gray-400">Date</span>
              <span className="text-xs font-bold text-slate-100">{event.date}</span>
            </div>

            <div className="bg-slate-800/40 border border-slate-800 p-3.5 rounded-2xl flex flex-col items-start gap-1">
              <Clock className="w-4 h-4 text-indigo-400 mb-1" />
              <span className="text-xs text-gray-400">Time</span>
              <span className="text-xs font-bold text-slate-100">{event.time || 'TBD'}</span>
            </div>

            <div className="bg-slate-800/40 border border-slate-800 p-3.5 rounded-2xl flex flex-col items-start gap-1 sm:col-span-1">
              <MapPin className="w-4 h-4 text-indigo-400 mb-1" />
              <span className="text-xs text-gray-400">Location</span>
              <span className="text-xs font-bold text-slate-100 truncate w-full" title={event.location}>{event.location || 'TBD'}</span>
            </div>
          </div>

          {/* Description */}
          {event.description && (
            <div className="bg-slate-800/20 border border-slate-800/60 p-4 rounded-2xl">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">About the Event</h4>
              <p className="text-sm text-gray-300 whitespace-pre-line leading-relaxed">{event.description}</p>
            </div>
          )}

          {/* RSVP Status Banner */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Will you be attending?
              </h3>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                  guest.status === 'confirmed'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : guest.status === 'declined'
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}
              >
                {guest.status === 'confirmed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                {guest.status === 'declined' && <XCircle className="w-3.5 h-3.5" />}
                {guest.status === 'pending' && <Clock3 className="w-3.5 h-3.5 animate-pulse" />}
                Status: {guest.status.charAt(0).toUpperCase() + guest.status.slice(1)}
              </span>
            </div>

            {/* Response Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleRSVP('confirmed')}
                disabled={submitting}
                className={`py-3.5 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                  guest.status === 'confirmed'
                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-400 ring-offset-2 ring-offset-slate-900'
                    : 'bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {guest.status === 'confirmed' ? 'Attending ✓' : 'Yes, I will attend'}
              </button>

              <button
                onClick={() => handleRSVP('declined')}
                disabled={submitting}
                className={`py-3.5 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                  guest.status === 'declined'
                    ? 'bg-rose-600 text-white ring-2 ring-rose-400 ring-offset-2 ring-offset-slate-900'
                    : 'bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40'
                }`}
              >
                <XCircle className="w-4 h-4" />
                {guest.status === 'declined' ? 'Declined' : 'Sorry, I can\'t make it'}
              </button>
            </div>
          </div>

          {/* Add to Calendar Options if Confirmed */}
          {guest.status === 'confirmed' && (
            <div className="bg-indigo-950/40 border border-indigo-900/50 p-4 rounded-2xl space-y-3 animate-in fade-in slide-in-from-bottom-2">
              <p className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">Add to your calendar</p>
              <div className="grid grid-cols-3 gap-2">
                <a
                  href={getGoogleCalendarUrl(event)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 p-2.5 bg-slate-800 hover:bg-indigo-900/50 border border-slate-700 rounded-xl text-xs font-semibold text-gray-200 transition-colors"
                >
                  Google <ExternalLink className="w-3 h-3 text-gray-400" />
                </a>
                <a
                  href={getOutlookCalendarUrl(event)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 p-2.5 bg-slate-800 hover:bg-indigo-900/50 border border-slate-700 rounded-xl text-xs font-semibold text-gray-200 transition-colors"
                >
                  Outlook <ExternalLink className="w-3 h-3 text-gray-400" />
                </a>
                <button
                  onClick={() => downloadIcsFile(event)}
                  className="flex items-center justify-center gap-1.5 p-2.5 bg-slate-800 hover:bg-indigo-900/50 border border-slate-700 rounded-xl text-xs font-semibold text-gray-200 transition-colors"
                >
                  <Download className="w-3 h-3 text-indigo-400" /> .ics File
                </button>
              </div>
            </div>
          )}

          {/* Footer note */}
          <div className="text-center pt-2">
            <p className="text-xs text-gray-500">
              Powered by <span className="font-semibold text-gray-400">Eventify</span>. You can update your response at any time using this link.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
