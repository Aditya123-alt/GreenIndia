import React from 'react';
import type { TreeSpecies } from '../data/greenIndiaData';

export function TreeIllustration({ id }: { id: TreeSpecies['id'] }) {
  switch (id) {
    case 'banyan':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#E8F1E7" />
          <rect y="128" width="240" height="37" fill="#89B46F" />
          <rect y="128" width="240" height="3" fill="#77A35D" />
          {/* Aerial roots */}
          <rect x="64" y="84" width="3" height="44" fill="#6F4B2C" />
          <rect x="88" y="88" width="3" height="40" fill="#6F4B2C" />
          <rect x="148" y="88" width="3" height="40" fill="#6F4B2C" />
          <rect x="172" y="84" width="3" height="44" fill="#6F4B2C" />
          {/* Main trunk */}
          <rect x="114" y="82" width="12" height="46" fill="#684326" />
          {/* Wide banyan canopy */}
          <ellipse cx="120" cy="60" rx="84" ry="34" fill="#3D7838" />
          <ellipse cx="96" cy="54" rx="42" ry="18" fill="#4D8A46" />
        </svg>
      );

    case 'peepal':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#E8F1E7" />
          <rect y="128" width="240" height="37" fill="#89B46F" />
          <rect y="128" width="240" height="3" fill="#77A35D" />
          <rect x="113" y="88" width="14" height="40" fill="#684326" />
          <circle cx="120" cy="64" r="46" fill="#4E8E43" />
          {/* 3 Heart-shaped lighter leaves */}
          <path
            d="M126 30 C126 25, 134 25, 134 31 C134 36, 126 42, 126 42 C126 42, 118 36, 118 31 C118 25, 126 25, 126 30 Z"
            fill="#81BB66"
          />
          <path
            d="M96 52 C96 47, 104 47, 104 53 C104 58, 96 64, 96 64 C96 64, 88 58, 88 53 C88 47, 96 47, 96 52 Z"
            fill="#81BB66"
          />
          <path
            d="M138 66 C138 61, 146 61, 146 67 C146 72, 138 78, 138 78 C138 78, 130 72, 130 67 C130 61, 138 61, 138 66 Z"
            fill="#81BB66"
          />
        </svg>
      );

    case 'neem':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#E8F1E7" />
          <rect y="128" width="240" height="37" fill="#89B46F" />
          <rect y="128" width="240" height="3" fill="#77A35D" />
          <rect x="114" y="86" width="12" height="42" fill="#684326" />
          {/* Lobed cloud canopy */}
          <circle cx="90" cy="68" r="24" fill="#549547" />
          <circle cx="150" cy="68" r="24" fill="#549547" />
          <circle cx="120" cy="48" r="26" fill="#549547" />
          <circle cx="120" cy="74" r="26" fill="#549547" />
          {/* Light leaf highlights */}
          <circle cx="114" cy="42" r="7" fill="#79B461" />
          <circle cx="144" cy="64" r="5" fill="#79B461" />
          <circle cx="96" cy="70" r="5" fill="#79B461" />
        </svg>
      );

    case 'mango':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#E8F1E7" />
          <rect y="128" width="240" height="37" fill="#89B46F" />
          <rect y="128" width="240" height="3" fill="#77A35D" />
          <rect x="113" y="88" width="14" height="40" fill="#684326" />
          <ellipse cx="120" cy="64" rx="52" ry="42" fill="#2F6637" />
          <ellipse cx="105" cy="50" rx="28" ry="18" fill="#417845" />
          {/* Golden mangoes */}
          <circle cx="95" cy="70" r="4.5" fill="#E5A225" />
          <circle cx="136" cy="80" r="4.5" fill="#E5A225" />
          <circle cx="142" cy="56" r="4" fill="#E5A225" />
        </svg>
      );

    case 'ashoka':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#E8F1E7" />
          <rect y="128" width="240" height="37" fill="#89B46F" />
          <rect y="128" width="240" height="3" fill="#77A35D" />
          <rect x="113" y="88" width="14" height="40" fill="#684326" />
          <ellipse cx="120" cy="62" rx="52" ry="38" fill="#3E7C3A" />
          {/* Orange-red Ashoka flower clusters */}
          <circle cx="116" cy="40" r="9" fill="#E3592B" />
          <circle cx="94" cy="58" r="7" fill="#E3592B" />
          <circle cx="138" cy="55" r="7" fill="#E3592B" />
          <circle cx="108" cy="74" r="6" fill="#E3592B" />
          <circle cx="132" cy="78" r="6.5" fill="#E3592B" />
        </svg>
      );

    case 'mangrove':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#E8F1E7" />
          <rect y="120" width="240" height="45" fill="#67AEC2" />
          <rect y="120" width="240" height="3" fill="#5197AC" />
          {/* Arched stilt roots */}
          <path
            d="M120 82 Q96 105 84 140 M120 82 Q108 110 104 140 M120 82 Q132 110 136 140 M120 82 Q144 105 156 140"
            stroke="#684326"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse cx="120" cy="60" rx="46" ry="28" fill="#3E8242" />
        </svg>
      );
  }
}

export function BeachCleanupIllustration() {
  return (
    <svg viewBox="0 0 560 300" className="w-full h-full block" aria-hidden="true">
      {/* Sky */}
      <rect width="560" height="150" fill="#DFEEF3" />
      {/* Sun */}
      <circle cx="96" cy="68" r="32" fill="#F0BD59" />
      {/* Ocean */}
      <rect y="145" width="560" height="65" fill="#569FB5" />
      {/* Stylized white wave lines */}
      <path
        d="M0 162 Q45 152 90 162 T180 162 T270 162 T360 162 T450 162 T540 162 L560 162"
        fill="none"
        stroke="#D4ECEF"
        strokeWidth="3"
      />
      <path
        d="M0 185 Q45 175 90 185 T180 185 T270 185 T360 185 T450 185 T540 185 L560 185"
        fill="none"
        stroke="#D4ECEF"
        strokeWidth="3"
      />
      {/* Sandy shoreline */}
      <path d="M0 205 Q280 182 560 205 L560 300 L0 300 Z" fill="#EAD79F" />
      {/* Coastal tree on right */}
      <rect x="508" y="168" width="12" height="54" fill="#6D4A2C" />
      <circle cx="514" cy="148" r="32" fill="#468342" />
      <circle cx="496" cy="154" r="20" fill="#468342" />
      {/* Volunteer 1 (Orange shirt) */}
      <circle cx="176" cy="215" r="10" fill="#F2BA93" />
      <rect x="167" y="227" width="18" height="28" rx="4" fill="#D56C35" />
      <rect x="171" y="255" width="4" height="16" fill="#2F3B36" />
      <rect x="178" y="255" width="4" height="16" fill="#2F3B36" />
      {/* Bag 1 */}
      <ellipse cx="204" cy="264" rx="16" ry="12" fill="#2F6636" />
      {/* Volunteer 2 (Blue shirt) */}
      <circle cx="256" cy="224" r="10" fill="#F2BA93" />
      <rect x="247" y="236" width="18" height="26" rx="4" fill="#4884A3" />
      <rect x="251" y="262" width="4" height="16" fill="#2F3B36" />
      <rect x="258" y="262" width="4" height="16" fill="#2F3B36" />
      {/* Bag 2 */}
      <ellipse cx="283" cy="272" rx="16" ry="12" fill="#2F6636" />
      {/* Volunteer 3 (Magenta shirt) */}
      <circle cx="348" cy="218" r="10" fill="#F2BA93" />
      <rect x="339" y="230" width="18" height="28" rx="4" fill="#A63F64" />
      <rect x="343" y="258" width="4" height="16" fill="#2F3B36" />
      <rect x="350" y="258" width="4" height="16" fill="#2F3B36" />
    </svg>
  );
}
