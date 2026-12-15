import { useState } from 'react';
import { Calendar } from 'lucide-react';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'icon' | 'full';
}

const Logo = ({ size = 'small' }: LogoProps) => {
  const [imgError, setImgError] = useState(false);

  const sizeMap = {
    small: 'h-10 w-10',
    medium: 'h-12 w-12',
    large: 'h-16 w-16',
  };

  const iconSizeMap = {
    small: 'h-5 w-5',
    medium: 'h-6 w-6',
    large: 'h-8 w-8',
  };

  if (imgError) {
    return (
      <div className={`${sizeMap[size]} bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md inline-flex`}>
        <Calendar className={iconSizeMap[size]} />
      </div>
    );
  }

  return (
    <div className={`${sizeMap[size]} inline-flex rounded-xl overflow-hidden shadow-sm border border-black/5`}>
      <img
        src="/logo.png"
        alt="Eventify Logo"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover scale-[1.1]"
      />
    </div>
  );
};

export default Logo;
