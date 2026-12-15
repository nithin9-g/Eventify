import emailjs from '@emailjs/browser';

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || '';
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '';
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '';

export interface SendEmailParams {
  to_name: string;
  to_email: string;
  event_title: string;
  event_date: string;
  event_time?: string;
  event_location?: string;
  event_description?: string;
  rsvp_link?: string;
  organizer_name?: string;
  message?: string;
}

export const isEmailJSConfigured = (): boolean => {
  return (
    Boolean(EMAILJS_SERVICE_ID?.trim()) &&
    Boolean(EMAILJS_TEMPLATE_ID?.trim()) &&
    Boolean(EMAILJS_PUBLIC_KEY?.trim())
  );
};

export const getEmailSubject = (params: SendEmailParams): string => {
  return `🎉 Invitation: ${params.event_title}`;
};

export const getEmailBodyText = (params: SendEmailParams): string => {
  const customMessage = params.message ? `${params.message}\n\n` : '';
  const descriptionText = params.event_description ? `Description:\n${params.event_description}\n\n` : '';
  
  return `Hi ${params.to_name || 'Guest'},\n\n${customMessage}You are cordially invited to ${params.event_title}!\n\n📅 Date: ${params.event_date}\n⏰ Time: ${params.event_time || 'TBD'}\n📍 Location: ${params.event_location || 'TBD'}\n\n${descriptionText}👉 Please click the link below to view details and submit your RSVP:\n${params.rsvp_link || window.location.href}\n\nWe look forward to seeing you there!`;
};

// Web Gmail compose URL (opens directly in browser without relying on desktop mail app)
export const getGmailWebComposeUrl = (params: SendEmailParams): string => {
  const subject = getEmailSubject(params);
  const body = getEmailBodyText(params);
  return `https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=${encodeURIComponent(params.to_email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

// Web Outlook compose URL
export const getOutlookWebComposeUrl = (params: SendEmailParams): string => {
  const subject = getEmailSubject(params);
  const body = getEmailBodyText(params);
  return `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(params.to_email)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

// Web Yahoo compose URL
export const getYahooWebComposeUrl = (params: SendEmailParams): string => {
  const subject = getEmailSubject(params);
  const body = getEmailBodyText(params);
  return `https://compose.mail.yahoo.com/?to=${encodeURIComponent(params.to_email)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

// Mailto URL
export const getMailtoUrl = (params: SendEmailParams): string => {
  const subject = getEmailSubject(params);
  const body = getEmailBodyText(params);
  return `mailto:${encodeURIComponent(params.to_email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

export const sendGuestInvitation = async (
  params: SendEmailParams
): Promise<{ success: boolean; method: 'emailjs' | 'gmail_web' | 'mailto'; error?: string }> => {
  if (isEmailJSConfigured()) {
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          to_name: params.to_name,
          to_email: params.to_email,
          event_title: params.event_title,
          event_date: params.event_date,
          event_time: params.event_time || 'TBD',
          event_location: params.event_location || 'TBD',
          event_description: params.event_description || '',
          rsvp_link: params.rsvp_link || window.location.href,
          message: params.message || `You're invited to ${params.event_title}!`,
        },
        EMAILJS_PUBLIC_KEY
      );
      return { success: true, method: 'emailjs' };
    } catch (error: any) {
      console.error('EmailJS send error:', error);
      // If EmailJS failed, return false with error details so caller can handle web compose fallback
      return { success: false, method: 'emailjs', error: error?.text || error?.message || 'EmailJS service error' };
    }
  }

  // Open Gmail web compose in a new tab as the most reliable browser fallback
  window.open(getGmailWebComposeUrl(params), '_blank');
  return { success: true, method: 'gmail_web' };
};

export const sendShareEmail = async (params: SendEmailParams) => {
  return sendGuestInvitation(params);
};
