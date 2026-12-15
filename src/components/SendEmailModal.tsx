import { useState, useEffect } from 'react';
import { X, Mail, Send, ExternalLink, Copy, Check, Sparkles, MessageSquare, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  SendEmailParams,
  sendGuestInvitation,
  isEmailJSConfigured,
  getGmailWebComposeUrl,
  getOutlookWebComposeUrl,
  getEmailBodyText,
  getEmailSubject
} from '../lib/emailService';

interface SendEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: {
    id: string;
    title: string;
    description?: string;
    location?: string;
    date: string;
    time?: string;
  };
  defaultRecipientName?: string;
  defaultRecipientEmail?: string;
  guestId?: string;
}

export default function SendEmailModal({
  isOpen,
  onClose,
  event,
  defaultRecipientName = '',
  defaultRecipientEmail = '',
  guestId
}: SendEmailModalProps) {
  const [recipientName, setRecipientName] = useState(defaultRecipientName);
  const [recipientEmail, setRecipientEmail] = useState(defaultRecipientEmail);
  const [customMessage, setCustomMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setRecipientName(defaultRecipientName);
    setRecipientEmail(defaultRecipientEmail);
  }, [defaultRecipientName, defaultRecipientEmail, isOpen]);

  if (!isOpen) return null;

  const rsvpLink = guestId
    ? `${window.location.origin}/rsvp/${event.id}/${guestId}`
    : `${window.location.origin}/event/${event.id}`;

  const emailParams: SendEmailParams = {
    to_name: recipientName,
    to_email: recipientEmail,
    event_title: event.title,
    event_date: event.date,
    event_time: event.time,
    event_location: event.location,
    event_description: event.description,
    rsvp_link: rsvpLink,
    message: customMessage,
  };

  const handleSendDirect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientEmail) {
      toast.error('Please enter a recipient email address.');
      return;
    }

    setSending(true);
    try {
      const result = await sendGuestInvitation(emailParams);

      if (result.success && result.method === 'emailjs') {
        toast.success(`Invitation email sent directly to ${recipientEmail}!`);
        onClose();
      } else if (result.method === 'gmail_web') {
        toast.success(`Opening Gmail to send invitation to ${recipientEmail}...`);
        onClose();
      } else {
        toast.error(`Could not send directly: ${result.error || 'EmailJS configured improperly'}. Opening Gmail Web instead.`);
        window.open(getGmailWebComposeUrl(emailParams), '_blank');
        onClose();
      }
    } catch (err: any) {
      console.error('Failed to send email:', err);
      toast.error('Failed to send email automatically. Opening Gmail Compose...');
      window.open(getGmailWebComposeUrl(emailParams), '_blank');
    } finally {
      setSending(false);
    }
  };

  const handleOpenGmail = () => {
    if (!recipientEmail) {
      toast.error('Please enter recipient email.');
      return;
    }
    window.open(getGmailWebComposeUrl(emailParams), '_blank');
    toast.success('Opened Gmail Compose in new tab!');
  };

  const handleOpenOutlook = () => {
    if (!recipientEmail) {
      toast.error('Please enter recipient email.');
      return;
    }
    window.open(getOutlookWebComposeUrl(emailParams), '_blank');
    toast.success('Opened Outlook Compose in new tab!');
  };

  const handleCopyText = () => {
    const textToCopy = getEmailBodyText(emailParams);
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    toast.success('Invitation email text copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-blue-600 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-white/20 rounded-lg">
              <Mail className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold leading-tight">Send Email Invitation</h3>
              <p className="text-xs text-blue-100">{event.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSendDirect} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Inputs */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Recipient Name
            </label>
            <input
              type="text"
              placeholder="e.g. John Doe"
              value={recipientName}
              onChange={e => setRecipientName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Recipient Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              required
              placeholder="john@example.com"
              value={recipientEmail}
              onChange={e => setRecipientEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5 text-blue-600" /> Personal Note (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Hope to see you there! Let me know if you need a ride."
              value={customMessage}
              onChange={e => setCustomMessage(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Configuration Status Notice */}
          {!isEmailJSConfigured() && (
            <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <div className="text-xs text-amber-800">
                <p className="font-semibold">Direct Email status:</p>
                <p>
                  EmailJS keys are not yet configured in <code className="bg-amber-100 px-1 rounded">.env</code>. You can click <strong>Send Email</strong> to open Gmail Web directly, or choose a 1-click web option below!
                </p>
              </div>
            </div>
          )}

          {/* Primary Direct Action */}
          <button
            type="submit"
            disabled={sending}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
          >
            <Send className="h-4 w-4" />
            {sending ? 'Sending...' : 'Send Invitation Email'}
          </button>

          {/* Web Mail Compose Shortcuts */}
          <div className="pt-2 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2.5 flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Instant Web Mail Options
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleOpenGmail}
                className="flex items-center justify-center gap-1.5 p-2.5 border border-gray-200 hover:border-red-300 hover:bg-red-50/50 rounded-xl text-xs font-semibold text-gray-700 transition-colors"
              >
                <span className="font-bold text-red-600 text-sm">M</span>
                Gmail Web <ExternalLink className="h-3 w-3 text-gray-400" />
              </button>

              <button
                type="button"
                onClick={handleOpenOutlook}
                className="flex items-center justify-center gap-1.5 p-2.5 border border-gray-200 hover:border-sky-300 hover:bg-sky-50/50 rounded-xl text-xs font-semibold text-gray-700 transition-colors"
              >
                <span className="font-bold text-sky-600 text-sm">O</span>
                Outlook Web <ExternalLink className="h-3 w-3 text-gray-400" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyText}
              className="mt-2 w-full flex items-center justify-center gap-2 p-2.5 border border-gray-200 hover:bg-gray-50 rounded-xl text-xs font-semibold text-gray-700 transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5 text-gray-500" />}
              {copied ? 'Copied to Clipboard!' : 'Copy Full Email Text'}
            </button>
          </div>

          {/* Preview Box */}
          <div className="bg-gray-50 border border-gray-200 p-3 rounded-xl">
            <p className="text-[11px] font-bold text-gray-500 uppercase mb-1">Subject Preview:</p>
            <p className="text-xs font-semibold text-gray-800 mb-2">{getEmailSubject(emailParams)}</p>
            <p className="text-[11px] font-bold text-gray-500 uppercase mb-1">Invitation Text Preview:</p>
            <p className="text-[11px] text-gray-600 font-mono whitespace-pre-line bg-white p-2 rounded border border-gray-200 max-h-28 overflow-y-auto">
              {getEmailBodyText(emailParams)}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
