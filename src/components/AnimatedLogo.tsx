import { useState } from 'react';
import { Calendar } from 'lucide-react';

interface AnimatedLogoProps {
  className?: string;
}

const AnimatedLogo = ({ className = '' }: AnimatedLogoProps) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`flex items-center justify-center py-6 ${className}`}>
      <div className="relative group animate-float">
        {/* Soft Ambient Backdrop Glow */}
        <div className="absolute inset-0 bg-blue-400/30 rounded-full blur-3xl transform group-hover:scale-110 transition-transform duration-700"></div>

        {/* Clean Animated Logo Badge - Precision Squircle Clipped */}
        {!imgError ? (
          <div className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-[54px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.4)] border border-white/20 transform transition-transform duration-500 hover:scale-105">
            <img
              src="/logo.png"
              alt="Eventify Logo"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover scale-[1.08]"
            />
          </div>
        ) : (
          <div className="relative w-48 h-48 sm:w-56 sm:h-56 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-2xl border border-white/20">
            <Calendar className="w-24 h-24 stroke-[1.5]" />
          </div>
        )}
      </div>
    </div>
  );
};

export default AnimatedLogo;
