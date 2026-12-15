import { X, Calendar, MessageCircle, Copy, Share2, Download, ExternalLink } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getGoogleCalendarUrl, getOutlookCalendarUrl, downloadIcsFile } from '../lib/calendar';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: {
    title: string;
    description?: string;
    location?: string;
    date: string;
    time?: string;
  };
}

export default function ShareModal({ isOpen, onClose, event }: ShareModalProps) {
  if (!isOpen) return null;

  const eventUrl = window.location.href;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(eventUrl);
    toast.success('Event link copied to clipboard!');
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: event.title,
          text: `Join me for ${event.title} on ${event.date} at ${event.location || 'Eventify'}!`,
          url: eventUrl,
        });
      } catch (err) {
        // User cancelled or share failed
      }
    } else {
      copyToClipboard();
    }
  };

  const shareViaWhatsApp = () => {
    const text = `🎉 *${event.title}*\n\n📅 Date: ${event.date}\n⏰ Time: ${event.time || 'TBD'}\n📍 Location: ${event.location || 'TBD'}\n\nRSVP & Details: ${eventUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareViaTwitter = () => {
    const text = `Join me at ${event.title}! 📅 ${event.date} 📍 ${event.location || ''}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(eventUrl)}`, '_blank');
  };

  const shareViaFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}`, '_blank');
  };

  const shareViaLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(eventUrl)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 animate-in fade-in zoom-in duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-2">
            <Share2 className="h-5 w-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-gray-900">Share & Sync Event</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Section 1: Add to Calendar */}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-indigo-500" />
              Calendar Integration
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <a
                href={getGoogleCalendarUrl(event)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all text-center group"
              >
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs mb-1.5 group-hover:scale-110 transition-transform">
                  G
                </div>
                <span className="text-xs font-semibold text-gray-700 flex items-center gap-0.5">
                  Google <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                </span>
              </a>

              <a
                href={getOutlookCalendarUrl(event)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all text-center group"
              >
                <div className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-xs mb-1.5 group-hover:scale-110 transition-transform">
                  O
                </div>
                <span className="text-xs font-semibold text-gray-700 flex items-center gap-0.5">
                  Outlook <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                </span>
              </a>

              <button
                onClick={() => downloadIcsFile(event)}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all text-center group"
              >
                <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-xs mb-1.5 group-hover:scale-110 transition-transform">
                  <Download className="h-4 w-4" />
                </div>
                <span className="text-xs font-semibold text-gray-700">iCal (.ics)</span>
              </button>
            </div>
          </div>

          {/* Section 2: Social Media Sharing */}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Social Media Sharing
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={shareViaWhatsApp}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-gray-200 hover:bg-emerald-50 hover:border-emerald-200 text-gray-700 hover:text-emerald-700 text-sm font-medium transition-all"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                WhatsApp
              </button>

              <button
                onClick={shareViaTwitter}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-gray-200 hover:bg-slate-50 hover:border-slate-300 text-gray-700 text-sm font-medium transition-all"
              >
                <span className="font-bold text-slate-800 text-xs px-1">𝕏</span>
                Twitter / X
              </button>

              <button
                onClick={shareViaFacebook}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-gray-200 hover:bg-blue-50 hover:border-blue-200 text-gray-700 hover:text-blue-800 text-sm font-medium transition-all"
              >
                <span className="font-bold text-blue-600 text-xs px-1">f</span>
                Facebook
              </button>

              <button
                onClick={shareViaLinkedIn}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-gray-200 hover:bg-sky-50 hover:border-sky-200 text-gray-700 hover:text-sky-800 text-sm font-medium transition-all"
              >
                <span className="font-bold text-sky-700 text-xs px-1">in</span>
                LinkedIn
              </button>
            </div>
          </div>

          {/* Section 3: Direct Link Copy */}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Event Link
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={eventUrl}
                className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono text-gray-600 focus:outline-none"
              />
              <button
                onClick={copyToClipboard}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </button>
              {typeof navigator.share === 'function' && (
                <button
                  onClick={handleNativeShare}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition-colors"
                  title="More Share Options"
                >
                  <Share2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
