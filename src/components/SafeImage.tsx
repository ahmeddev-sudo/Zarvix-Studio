import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { safeUrl } from '../utils/studioLogic';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  loading?: 'eager' | 'lazy';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'h-full w-full object-cover',
  aspectClassName = '',
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);
  const resolved = safeUrl(src);
  const showFallback = failed || !src || resolved === '#';

  if (showFallback) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#071426] via-[#05080D] to-[#020305] p-6 text-center ${aspectClassName}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="h-7 w-7 text-[#008CFF]/70" aria-hidden="true" />
        <span className="max-w-[22ch] text-xs font-medium text-[#DCE5EF]/75">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
