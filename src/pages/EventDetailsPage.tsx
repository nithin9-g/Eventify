import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, Send, QrCode, Share2, Edit, Trash2, Mail, MessageCircle, CreditCard, Check, X } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import GuestsList from '../components/GuestsList';
import QRCodeDisplay from '../components/QRCodeDisplay';
import WeatherDisplay from '../components/WeatherDisplay';
import ShareModal from '../components/ShareModal';
import SendEmailModal from '../components/SendEmailModal';
import PaymentModal from '../components/PaymentModal';

const EventDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { events, deleteEvent, currentUser, updateGuestStatus } = useEvent();
  const [activeTab, setActiveTab] = useState('details');
  const [showQR, setShowQR] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const event = events.find(e => e.id === id);

  useEffect(() => {
    if (!event) {
      navigate('/my-events');
    }
  }, [event, navigate]);

  if (!event) {
    return null;
  }

  const userEmail = currentUser?.email?.trim().toLowerCase();
  const isOrganizer = currentUser ? event.organizer_id === currentUser.id : false;
  const guestRecord = currentUser && event.guests
    ? event.guests.find(g => g.guest_email.trim().toLowerCase() === userEmail)
    : null;

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      deleteEvent(event.id);
      navigate('/my-events');
    }
  };

  const shareViaWhatsApp = () => {
    const message = `🎉 *Invitation: ${event.title}*\n\nYou are cordially invited to *${event.title}*!\n\n📅 *Date:* ${event.date}\n⏰ *Time:* ${event.time || 'TBD'}\n📍 *Location:* ${event.location || 'TBD'}\n\n${event.description ? `*Details:* ${event.description}\n\n` : ''}👉 *Please click the link below to view details and submit your RSVP:* \n${window.location.href}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
        <div
          className="h-64 bg-cover bg-center relative"
          style={{ backgroundImage: `url(${event.image_url || 'https://cdn.dorahacks.io/static/files/18782344902425831ed226c41509b6a3.png'})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          <div className="absolute bottom-0 left-0 p-6 text-white">
            <div className="inline-block bg-blue-600 text-white px-3 py-1 text-sm font-medium rounded-md mb-3">
              {event.type}
            </div>
            <h1 className="text-3xl font-bold">{event.title}</h1>
          </div>
        </div>

        {/* Event Summary */}
        <div className="p-6">
          {/* Guest RSVP Confirmation Banner */}
          {!isOrganizer && guestRecord && (
            <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-sm">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900">Your RSVP Status for this Event</h4>
                  <p className="text-xs text-gray-600">
                    Status: <span className={`font-bold uppercase ${
                      guestRecord.status === 'confirmed' ? 'text-emerald-700' :
                      guestRecord.status === 'declined' ? 'text-rose-700' : 'text-amber-700'
                    }`}>{guestRecord.status === 'confirmed' ? 'Attending ✓' : guestRecord.status === 'declined' ? 'Declined' : 'Pending Response'}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateGuestStatus(event.id, guestRecord.id, 'confirmed')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    guestRecord.status === 'confirmed'
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300'
                  }`}
                >
                  <Check className="h-4 w-4" />
                  Confirm Attending
                </button>
                <button
                  onClick={() => updateGuestStatus(event.id, guestRecord.id, 'declined')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    guestRecord.status === 'declined'
                      ? 'bg-rose-600 text-white shadow-md'
                      : 'bg-white hover:bg-rose-50 text-rose-700 border border-rose-300'
                  }`}
                >
                  <X className="h-4 w-4" />
                  Decline
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-6 mb-6">
            <div className="flex items-center">
              <Calendar className="h-5 w-5 text-blue-600 mr-2" />
              <span>{event.date}</span>
            </div>
            <div className="flex items-center">
              <Clock className="h-5 w-5 text-blue-600 mr-2" />
              <span>{event.time}</span>
            </div>
            <div className="flex items-center">
              <MapPin className="h-5 w-5 text-blue-600 mr-2" />
              <span>{event.location}</span>
            </div>
            <div className="flex items-center">
              <Users className="h-5 w-5 text-blue-600 mr-2" />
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

          <div className="flex flex-wrap justify-between gap-4">
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setShowShareModal(true)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share & Sync
              </button>
              <button
                onClick={() => setShowQR(true)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <QrCode className="h-4 w-4 mr-2" />
                Show QR Code
              </button>
              <button
                onClick={() => setShowPaymentModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Tickets / Pay
              </button>
            </div>

            {isOrganizer && (
              <div className="flex space-x-3">
                <button
                  className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
        <div className="border-b">
          <nav className="flex">
            <button
              onClick={() => setActiveTab('details')}
              className={`px-6 py-4 text-sm font-medium ${
                activeTab === 'details'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Details
            </button>
            <button
              onClick={() => setActiveTab('guests')}
              className={`px-6 py-4 text-sm font-medium ${
                activeTab === 'guests'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Guests
            </button>
            <button
              onClick={() => setActiveTab('location')}
              className={`px-6 py-4 text-sm font-medium ${
                activeTab === 'location'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Location & Weather
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'details' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Event Description</h2>
              <p className="text-gray-600 mb-6">
                {event.description || 'No description provided.'}
              </p>

              <div className="mt-8">
                <h3 className="text-lg font-medium mb-4">Send Invitations</h3>
                <div className="bg-blue-50 p-4 rounded-md">
                  <div className="flex items-center mb-4">
                    <Send className="h-5 w-5 text-blue-600 mr-2" />
                    <h4 className="font-medium">Share this event with your guests</h4>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => setShowEmailModal(true)}
                      className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Send Email Invitation
                    </button>
                    <button
                      onClick={shareViaWhatsApp}
                      className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Share via WhatsApp
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'guests' && (
            <GuestsList eventId={event.id} />
          )}

          {activeTab === 'location' && (
            <div>
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4">Location</h2>
                <div className="h-64 bg-gray-100 border border-gray-200 rounded-lg mb-4 overflow-hidden shadow-sm">
                  <iframe 
                    width="100%" 
                    height="100%" 
                    style={{ border: 0 }}
                    loading="lazy"
                    allowFullScreen
                    title={`Map of ${event.location}`}
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(event.location)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                  />
                </div>
                <p className="text-gray-600">
                  <span className="font-medium">Address:</span> {event.location}
                </p>
              </div>

              <WeatherDisplay location={event.location} date={event.date} />
            </div>
          )}
        </div>
      </div>

      {/* QR Code Modal */}
      {showQR && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
            <h2 className="text-xl font-semibold mb-4">Event QR Code</h2>
            <QRCodeDisplay eventId={event.id} eventTitle={event.title} />
            <p className="text-gray-600 mt-4 mb-6 text-center">
              Guests can scan this QR code for quick check-in at your event
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => setShowQR(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <SendEmailModal event={event} isOpen={showEmailModal} onClose={() => setShowEmailModal(false)} />
      <ShareModal event={event} isOpen={showShareModal} onClose={() => setShowShareModal(false)} />
      <PaymentModal eventTitle={event.title} isOpen={showPaymentModal} onClose={() => setShowPaymentModal(false)} />
    </div>
  );
};

export default EventDetailsPage;