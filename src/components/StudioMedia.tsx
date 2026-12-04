import { useState } from 'react';
import { Scissors } from 'lucide-react';
import { STUDIO_IMAGE_MAP } from '../data/studioCatalog';

interface StudioMediaProps {
  imageKey: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function StudioMedia({
  imageKey,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}: StudioMediaProps) {
  const [failed, setFailed] = useState(false);
  const src = STUDIO_IMAGE_MAP[imageKey];

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F8F4EE] via-[#EDE3D8] to-[#E8DCD0] text-[#6E645E] p-6 text-center"
      >
        <Scissors className="w-6 h-6 text-[#70243C] mb-3" strokeWidth={1.25} />
        <span className="font-display text-xl text-[#211B1B]">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
