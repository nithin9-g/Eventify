import { Calendar, Clock, MapPin, Users, ChevronRight, Star, Check, X, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Event } from '../types/eventTypes';
import { useEvent } from '../context/EventContext';
import { toast } from 'react-hot-toast';

interface EventCardProps {
  event: Event;
}

const EventCard = ({ event }: EventCardProps) => {
  const { currentUser, updateGuestStatus } = useEvent();
  
  const userEmail = currentUser?.email?.trim().toLowerCase();
  const isOrganizer = currentUser ? event.organizer_id === currentUser.id : false;
  
  // Find guest record for current user
  const guestRecord = currentUser && event.guests
    ? event.guests.find(g => g.guest_email.trim().toLowerCase() === userEmail)
    : null;

  const handleStatusChange = async (e: React.MouseEvent, status: 'confirmed' | 'declined') => {
    e.preventDefault();
    e.stopPropagation();
    if (!guestRecord) return;

    try {
      await updateGuestStatus(event.id, guestRecord.id, status);
      if (status === 'confirmed') {
        toast.success(`Confirmed attendance for "${event.title}"!`);
      } else {
        toast.success(`Updated status to Declined for "${event.title}".`);
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 border border-gray-100 flex flex-col justify-between">
      <div>
        <div className="h-40 overflow-hidden relative">
          <img 
            src={event.image_url || 'https://cdn.dorahacks.io/static/files/18782344902425831ed226c41509b6a3.png'} 
            alt={event.title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute top-0 right-0 bg-blue-600 text-white px-3 py-1 text-xs font-semibold rounded-bl-lg shadow-sm">
            {event.type}
          </div>
          
          {isOrganizer ? (
            <div className="absolute top-0 left-0 bg-emerald-600 text-white px-3 py-1 text-xs font-semibold rounded-br-lg flex items-center shadow-sm">
              <Star className="h-3.5 w-3.5 mr-1" />
              Organizer
            </div>
          ) : guestRecord ? (
            <div className={`absolute top-0 left-0 px-3 py-1 text-xs font-bold rounded-br-lg flex items-center shadow-sm text-white ${
              guestRecord.status === 'confirmed' ? 'bg-emerald-600' :
              guestRecord.status === 'declined' ? 'bg-rose-600' : 'bg-amber-500'
            }`}>
              {guestRecord.status === 'confirmed' && <Check className="h-3.5 w-3.5 mr-1" />}
              {guestRecord.status === 'declined' && <X className="h-3.5 w-3.5 mr-1" />}
              {guestRecord.status === 'pending' && <Clock3 className="h-3.5 w-3.5 mr-1 animate-pulse" />}
              {guestRecord.status === 'confirmed' ? 'Attending' : guestRecord.status === 'declined' ? 'Declined' : 'Pending RSVP'}
            </div>
          ) : null}
        </div>
        
        <div className="p-5">
          <h3 className="text-lg font-bold text-gray-900 mb-3 truncate">{event.title}</h3>
          
          <div className="space-y-2 mb-4">
            <div className="flex items-center text-sm text-gray-600">
              <Calendar className="h-4 w-4 mr-2 text-indigo-500 shrink-0" />
              <span className="font-medium text-gray-800">{event.date}</span>
            </div>
            
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="h-4 w-4 mr-2 text-indigo-500 shrink-0" />
              <span>{event.time || 'TBD'}</span>
            </div>
            
            <div className="flex items-center text-sm text-gray-600">
              <MapPin className="h-4 w-4 mr-2 text-indigo-500 shrink-0" />
              <span className="truncate">{event.location || 'TBD'}</span>
            </div>
            
            <div className="flex items-center text-sm text-gray-600">
              <Users className="h-4 w-4 mr-2 text-indigo-500 shrink-0" />
              <span>
                {(() => {
                  const confirmed = event.guests?.filter(g => g.status === 'confirmed').length || 0;
                  const total = event.guests?.length || 0;
                  return confirmed > 0
                    ? `${confirmed} attending (${total} invited)`
                    : `${total} guests invited`;
                })()}
              </span>
            </div>
          </div>

          {/* Quick RSVP Confirmation Buttons for Guest Attendees */}
          {!isOrganizer && guestRecord && (
            <div className="mb-4 bg-slate-50 border border-slate-200 p-3 rounded-xl">
              <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Confirm Your Attendance:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={(e) => handleStatusChange(e, 'confirmed')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                    guestRecord.status === 'confirmed'
                      ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-400/40'
                      : 'bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  {guestRecord.status === 'confirmed' ? 'Attending ✓' : 'Accept'}
                </button>

                <button
                  type="button"
                  onClick={(e) => handleStatusChange(e, 'declined')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                    guestRecord.status === 'declined'
                      ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-400/40'
                      : 'bg-white hover:bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  <X className="h-3.5 w-3.5" />
                  {guestRecord.status === 'declined' ? 'Declined' : 'Decline'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="px-5 pb-5">
        <Link
          to={`/event/${event.id}`}
          className="flex items-center justify-between text-blue-600 font-semibold text-sm hover:text-blue-800 transition-colors pt-3 border-t border-gray-100"
        >
          <span>{isOrganizer ? 'Manage Event' : 'View Event Details'}</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};

export default EventCard;