import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Geometric NetRota "N" monogram mark.
 */
export const NetRotaMonogram: React.FC<BrandMarkProps> = ({ size = 32, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="currentColor" className="text-blue-700 dark:text-blue-600" />
      <path
        d="M11 29V11H15.8L24.5 23.6V11H29V29H24.2L15.5 16.4V29H11Z"
        fill="#FFFFFF"
      />
      <circle cx="29" cy="11" r="2.2" fill="#93C5FD" />
    </svg>
  );
};

interface AvatarDisplayProps {
  fullName: string;
  usePhoto: boolean;
  photoSrc?: string;
  sizeClass?: string;
}

export const AvatarDisplay: React.FC<AvatarDisplayProps> = ({
  fullName,
  usePhoto,
  photoSrc,
  sizeClass = 'w-9 h-9',
}) => {
  const [imgError, setImgError] = React.useState(false);
  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toLocaleUpperCase('tr-TR'))
    .join('');

  if (usePhoto && photoSrc && !imgError) {
    return (
      <img
        src={photoSrc}
        alt={fullName}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeClass} rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-blue-700 text-white font-display font-semibold flex items-center justify-center shrink-0 select-none text-xs`}
      aria-label={fullName}
    >
      {initials || 'N'}
    </div>
  );
};
