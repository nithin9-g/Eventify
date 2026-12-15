import React, { useState } from 'react';
import { X, Send, MessageSquare, CheckCheck, User, Store } from 'lucide-react';
import { VendorBooking } from '../../types/vendorTypes';
import { useVendor } from '../../context/VendorContext';

interface VendorChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: VendorBooking;
}

export default function VendorChatModal({ isOpen, onClose, booking }: VendorChatModalProps) {
  const { chatMessages, sendChatMessage } = useVendor();
  const [inputText, setInputText] = useState('');
  const [senderMode, setSenderMode] = useState<'organizer' | 'vendor'>('organizer');

  if (!isOpen) return null;

  const messages = chatMessages[booking.id] || [];

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    sendChatMessage(booking.id, inputText, senderMode);
    setInputText('');
  };

  const quickPrompts = [
    'Can we customize the menu options?',
    'What time will your team arrive for setup?',
    'Are sound/lighting power backups provided?',
    'Could you share photos of past setups?'
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 flex flex-col h-[600px] max-h-[90vh] animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-white text-base">
              {booking.vendorName.charAt(0)}
            </div>
            <div>
              <h3 className="text-sm font-bold">{booking.vendorName}</h3>
              <p className="text-[11px] text-blue-100 font-medium">
                Booking #{booking.id.slice(-6).toUpperCase()} • {booking.packageTier} Package
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* View Toggle Bar (Organizer vs Vendor perspective simulation) */}
        <div className="bg-gray-100 px-4 py-1.5 flex items-center justify-between text-xs text-gray-600 font-medium border-b border-gray-200">
          <span>Role mode:</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSenderMode('organizer')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                senderMode === 'organizer'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-gray-200'
              }`}
            >
              <User className="h-3 w-3 inline mr-1" />
              Organizer
            </button>
            <button
              onClick={() => setSenderMode('vendor')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                senderMode === 'vendor'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Store className="h-3 w-3 inline mr-1" />
              Vendor
            </button>
          </div>
        </div>

        {/* Chat Messages List */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-xs">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
              No messages yet. Send a message to coordinate requirements with {booking.vendorName}.
            </div>
          ) : (
            messages.map(msg => {
              const isMe = msg.sender === senderMode;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[10px] text-gray-400 mb-0.5 px-1 font-semibold">
                    {msg.senderName} • {msg.timestamp}
                  </span>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs font-medium leading-relaxed shadow-sm ${
                      isMe
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Quick Prompts Bar */}
        <div className="px-3 py-2 bg-white border-t border-gray-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => {
                sendChatMessage(booking.id, qp, senderMode);
              }}
              className="text-[11px] bg-gray-100 hover:bg-blue-50 hover:text-blue-600 text-gray-600 whitespace-nowrap px-2.5 py-1 rounded-full transition-colors border border-gray-200 flex-shrink-0"
            >
              "{qp}"
            </button>
          ))}
        </div>

        {/* Message Input Form */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-200 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder={`Message as ${senderMode === 'organizer' ? 'Organizer' : 'Vendor'}...`}
            className="flex-1 px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-md transition-colors flex items-center justify-center"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
