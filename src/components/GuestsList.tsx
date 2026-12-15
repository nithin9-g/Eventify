import { useState, useMemo } from 'react';
import { User, X, Check, UserPlus, ChevronDown, Trash2, Mail, Send, Copy, Link2, MessageCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useEvent } from '../context/EventContext';
import { sendGuestInvitation, isEmailJSConfigured, getGmailWebComposeUrl } from '../lib/emailService';
import SendEmailModal from './SendEmailModal';

interface GuestsListProps {
  eventId: string;
}

const GuestsList = ({ eventId }: GuestsListProps) => {
  const { events, addGuest: addGuestToDb, updateGuestStatus: updateStatusInDb, removeGuest: removeGuestFromDb } = useEvent();
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestEmail, setNewGuestEmail] = useState('');
  const [showForm, setShowForm] = useState(false);

  // State for opening SendEmailModal for a specific guest
  const [selectedGuestForEmail, setSelectedGuestForEmail] = useState<{ id: string; name: string; email: string } | null>(null);

  const event = events.find(e => e.id === eventId);

  // Deduplicate guests list by lowercase email so no duplicates are rendered
  const guests = useMemo(() => {
    if (!event?.guests) return [];
    const seen = new Set<string>();
    return event.guests.filter(guest => {
      const email = guest.guest_email.trim().toLowerCase();
      if (seen.has(email)) return false;
      seen.add(email);
      return true;
    });
  }, [event?.guests]);

  if (!event) return null;

  const addGuest = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newGuestName || !newGuestEmail) return;

    const normalizedEmail = newGuestEmail.trim().toLowerCase();

    // Check if guest already exists in guest list
    const isDuplicate = guests.some(g => g.guest_email.trim().toLowerCase() === normalizedEmail);
    if (isDuplicate) {
      toast.error(`"${newGuestEmail}" is already in the guest list! Duplicate guests are not allowed.`);
      return;
    }

    const newGuestData = {
      guest_name: newGuestName.trim(),
      guest_email: normalizedEmail,
      status: 'pending' as const,
    };

    try {
      const createdGuest = await addGuestToDb(eventId, newGuestData);

      if (createdGuest) {
        const rsvpUrl = `${window.location.origin}/rsvp/${eventId}/${createdGuest.id}`;
        const emailParams = {
          to_name: createdGuest.guest_name,
          to_email: createdGuest.guest_email,
          event_title: event.title,
          event_date: event.date,
          event_time: event.time,
          event_location: event.location,
          event_description: event.description,
          rsvp_link: rsvpUrl,
        };

        if (isEmailJSConfigured()) {
          toast.loading('Sending invitation email...', { id: 'invite-toast' });
          const res = await sendGuestInvitation(emailParams);
          if (res.success && res.method === 'emailjs') {
            toast.success(`Invitation email sent directly to ${createdGuest.guest_email}!`, { id: 'invite-toast' });
          } else {
            toast.error(`EmailJS error: ${res.error || 'Failed to send directly'}. Opening Gmail...`, { id: 'invite-toast' });
            window.open(getGmailWebComposeUrl(emailParams), '_blank');
          }
        } else {
          toast.success(`Guest added! Opening email options for ${createdGuest.guest_email}...`);
          setSelectedGuestForEmail({
            id: createdGuest.id,
            name: createdGuest.guest_name,
            email: createdGuest.guest_email
          });
        }
      }

      setNewGuestName('');
      setNewGuestEmail('');
      setShowForm(false);
    } catch (err) {
      console.error('Error adding guest or sending invitation:', err);
    }
  };

  const copyGuestRsvpLink = (guestId: string, guestName: string) => {
    const rsvpUrl = `${window.location.origin}/rsvp/${eventId}/${guestId}`;
    navigator.clipboard.writeText(rsvpUrl);
    toast.success(`Copied RSVP link for ${guestName}!`);
  };

  const sendWhatsAppGuestInvite = (guestId: string, guestName: string) => {
    const rsvpUrl = `${window.location.origin}/rsvp/${eventId}/${guestId}`;
    const text = `🎉 *Invitation: ${event.title}*\n\nHi ${guestName}! You are cordially invited to *${event.title}*.\n\n📅 *Date:* ${event.date}\n⏰ *Time:* ${event.time || 'TBD'}\n📍 *Location:* ${event.location || 'TBD'}\n\n${event.description ? `*Details:* ${event.description}\n\n` : ''}👉 *Please click the link below to confirm your RSVP:* \n${rsvpUrl}\n\nWe look forward to seeing you there!`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    toast.success(`Opening WhatsApp to send invite to ${guestName}...`);
  };

  const updateGuestStatus = (guestId: string, status: 'confirmed' | 'declined' | 'pending') => {
    updateStatusInDb(eventId, guestId, status);
  };

  const removeGuest = (guestId: string) => {
    removeGuestFromDb(eventId, guestId);
  };

  const confirmedCount = guests.filter(g => g.status === 'confirmed').length;
  const declinedCount = guests.filter(g => g.status === 'declined').length;
  const pendingCount = guests.filter(g => g.status === 'pending').length;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold">Guest List</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Send invitations via Email or WhatsApp. Each guest gets a personal RSVP link to confirm attendance.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Add Guest
        </button>
      </div>

      {showForm && (
        <div className="bg-blue-50/70 border border-blue-100 p-5 rounded-xl mb-6 shadow-sm">
          <h3 className="text-sm font-bold text-blue-900 mb-3 flex items-center gap-1.5">
            <Mail className="h-4 w-4 text-blue-600" />
            Add New Guest & Send Invitation
          </h3>
          <form onSubmit={addGuest}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="guestName" className="block text-xs font-semibold text-gray-700 mb-1">
                  Guest Name
                </label>
                <input
                  type="text"
                  id="guestName"
                  value={newGuestName}
                  onChange={e => setNewGuestName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                  placeholder="e.g. Sarah Jenkins"
                  required
                />
              </div>
              <div>
                <label htmlFor="guestEmail" className="block text-xs font-semibold text-gray-700 mb-1">
                  Guest Email
                </label>
                <input
                  type="email"
                  id="guestEmail"
                  value={newGuestEmail}
                  onChange={e => setNewGuestEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                  placeholder="sarah@example.com"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg text-sm hover:bg-blue-700 transition-colors flex items-center gap-1.5"
              >
                <Send className="h-3.5 w-3.5" />
                Add & Send Invite
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Guest Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">Confirmed Attending</p>
              <p className="text-2xl font-bold text-emerald-600">{confirmedCount}</p>
            </div>
            <Check className="h-7 w-7 text-emerald-500" />
          </div>
        </div>

        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-rose-800 uppercase tracking-wider">Declined</p>
              <p className="text-2xl font-bold text-rose-600">{declinedCount}</p>
            </div>
            <X className="h-7 w-7 text-rose-500" />
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-amber-800 uppercase tracking-wider">Pending Response</p>
              <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
            </div>
            <ChevronDown className="h-7 w-7 text-amber-500" />
          </div>
        </div>
      </div>

      {/* Guest List Table */}
      {guests.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl">
          <User className="h-12 w-12 text-gray-400 mx-auto mb-2" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">No guests added yet</h3>
          <p className="text-gray-500 text-sm">
            Add guests above. Each guest gets a personal RSVP link to confirm their status.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden border border-gray-200 rounded-xl shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Guest Name
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Attending Status
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {guests.map(guest => (
                <tr key={guest.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 font-bold text-xs flex items-center justify-center mr-3">
                        {guest.guest_name.charAt(0).toUpperCase()}
                      </div>
                      <div className="text-sm font-semibold text-gray-900">{guest.guest_name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600 font-mono">{guest.guest_email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${guest.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 
                        guest.status === 'declined' ? 'bg-rose-100 text-rose-800 border border-rose-200' : 
                        'bg-amber-100 text-amber-800 border border-amber-200'}`}>
                      {guest.status === 'confirmed' ? '✓ Attending' : guest.status === 'declined' ? '✕ Declined' : '⏳ Pending RSVP'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2 items-center">
                      <button
                        onClick={() => sendWhatsAppGuestInvite(guest.id, guest.guest_name)}
                        className="text-emerald-600 hover:text-emerald-800 p-1.5 rounded-lg hover:bg-emerald-50 transition-colors flex items-center gap-1 text-xs font-semibold"
                        title="Send WhatsApp Invitation"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                        <span>WhatsApp</span>
                      </button>
                      <button
                        onClick={() => setSelectedGuestForEmail({ id: guest.id, name: guest.guest_name, email: guest.guest_email })}
                        className="text-blue-600 hover:text-blue-900 p-1.5 rounded-lg hover:bg-blue-50 transition-colors flex items-center gap-1 text-xs font-semibold"
                        title="Send Email Invitation"
                      >
                        <Mail className="h-3.5 w-3.5 text-blue-600" />
                        <span>Email</span>
                      </button>
                      <button
                        onClick={() => copyGuestRsvpLink(guest.id, guest.guest_name)}
                        className="text-gray-600 hover:text-indigo-600 p-1.5 rounded-lg hover:bg-indigo-50 transition-colors flex items-center gap-1 text-xs"
                        title="Copy Guest RSVP Link"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        <span>Copy Link</span>
                      </button>
                      <button
                        onClick={() => updateGuestStatus(guest.id, 'confirmed')}
                        className="text-emerald-600 hover:text-emerald-900 p-1.5 rounded-lg hover:bg-emerald-50 transition-colors"
                        title="Mark as Attending"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => updateGuestStatus(guest.id, 'declined')}
                        className="text-rose-600 hover:text-rose-900 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                        title="Mark as Declined"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => removeGuest(guest.id)}
                        className="text-gray-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                        title="Remove guest"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Dedicated Send Email Modal for a specific guest */}
      {selectedGuestForEmail && (
        <SendEmailModal
          isOpen={Boolean(selectedGuestForEmail)}
          onClose={() => setSelectedGuestForEmail(null)}
          event={event}
          defaultRecipientName={selectedGuestForEmail.name}
          defaultRecipientEmail={selectedGuestForEmail.email}
          guestId={selectedGuestForEmail.id}
        />
      )}
    </div>
  );
};

export default GuestsList;