import React from 'react';

export function BrandLeafIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19.5 3.5C12.5 3.5 6.5 7.5 4.5 14.5C3.9 16.6 4 18.8 4.4 20.4C4.6 20.8 5 21 5.4 20.8C7.1 20.2 9.4 19.6 11.7 19.2C17.2 18.2 20.5 12.9 20.5 4.5C20.5 3.9 20.1 3.5 19.5 3.5ZM8.2 16.5C10.5 13.6 13.7 10.6 17.2 8.2C14.1 11.1 11.4 14 9.5 16.9L8.2 16.5Z" />
    </svg>
  );
}

export function LeafBulletIcon({ className = 'w-4 h-4 shrink-0' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M10 2C6 4.8 4 8.2 4 11.5C4 14.8 6.7 17.5 10 17.5C13.3 17.5 16 14.8 16 11.5C16 8.2 14 4.8 10 2Z"
        fill="#3B7735"
      />
      <path
        d="M10 17.5V7"
        stroke="#E6F1D8"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const LEAF_PATTERN = [
  { color: '#3E7A38', rotate: -35 },
  { color: '#93BE77', rotate: 30 },
  { color: '#3E7A38', rotate: 45 },
  { color: '#3E7A38', rotate: -30 },
  { color: '#93BE77', rotate: 35 },
  { color: '#3E7A38', rotate: 45 },
  { color: '#3E7A38', rotate: -35 },
  { color: '#93BE77', rotate: 30 },
  { color: '#3E7A38', rotate: 48 },
];

export function LeafDivider({ centered = false }: { centered?: boolean }) {
  return (
    <div
      className={`flex items-center gap-3 my-3.5 ${centered ? 'justify-center' : ''}`}
      aria-hidden="true"
    >
      {LEAF_PATTERN.map((leaf, idx) => (
        <svg
          key={idx}
          viewBox="0 0 18 18"
          className="w-3.5 h-3.5"
          style={{ transform: `rotate(${leaf.rotate}deg)` }}
        >
          <path
            d="M9 1.5C5.2 4 3 7.5 3 10.8C3 14.1 5.7 16.5 9 16.5C12.3 16.5 15 14.1 15 10.8C15 7.5 12.8 4 9 1.5Z"
            fill={leaf.color}
          />
        </svg>
      ))}
    </div>
  );
}
