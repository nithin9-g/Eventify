import { useEffect, useState } from 'react';

interface QRCodeDisplayProps {
  eventId: string;
  eventTitle: string;
}

const QRCodeDisplay = ({ eventId, eventTitle }: QRCodeDisplayProps) => {
  const [qrUrl, setQrUrl] = useState('');
  
  useEffect(() => {
    // In a real application, you would generate a proper QR code here
    // For this demo, we'll use a placeholder API
    const eventData = encodeURIComponent(`Event ID: ${eventId} - ${eventTitle}`);
    setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${eventData}`);
  }, [eventId, eventTitle]);
  
  return (
    <div className="flex flex-col items-center">
      {qrUrl ? (
        <div className="p-4 bg-white rounded-lg border-2 border-gray-200 inline-block">
          <img src={qrUrl} alt="Event QR Code" className="w-48 h-48" />
        </div>
      ) : (
        <div className="w-48 h-48 bg-gray-100 flex items-center justify-center rounded-lg">
          <span className="text-gray-400">Loading QR Code...</span>
        </div>
      )}
      <p className="text-sm text-gray-600 mt-2 text-center">{eventTitle}</p>
    </div>
  );
};

export default QRCodeDisplay;