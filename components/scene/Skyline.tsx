/** Hills, the bridge tower, cables and deck lights, all as silhouettes in the fog. Decorative. */
export function Skyline() {
  const lampXs = Array.from({ length: 24 }, (_, i) => -20 + i * 62);
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sil-tower" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#100a2e" />
          <stop offset="0.7" stopColor="#24185a" />
          <stop offset="1" stopColor="#4a2f78" />
        </linearGradient>
        <linearGradient id="sil-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1142" />
          <stop offset="1" stopColor="#3b2468" />
        </linearGradient>
        <radialGradient id="halo">
          <stop offset="0" stopColor="#ff5a2c" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff5a2c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lamp">
          <stop offset="0" stopColor="#ffd2a1" />
          <stop offset="0.35" stopColor="#ffb36b" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffb36b" stopOpacity="0" />
        </radialGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>

      {/* far hills */}
      <path d="M0 455 C110 420 250 448 360 500 C430 532 480 552 540 560 L0 560Z" fill="url(#sil-hill)" />
      <path d="M0 455 C110 420 250 448 360 500 C430 532 480 552 540 560" fill="none" stroke="#ff8a5c" strokeOpacity="0.35" strokeWidth="2" filter="url(#soft)" />
      <path d="M940 560 C1060 525 1240 498 1440 508 L1440 560Z" fill="url(#sil-hill)" opacity="0.9" />

      {/* main cables */}
      <path d="M-260 108 Q430 900 1127 112" fill="none" stroke="#2a1d5e" strokeWidth="4" />
      <path d="M-260 108 Q430 900 1127 112" fill="none" stroke="#ff7a4f" strokeOpacity="0.28" strokeWidth="1.5" />
      <path d="M1213 112 Q1390 430 1700 520" fill="none" stroke="#2a1d5e" strokeWidth="4" />

      {/* tower */}
      <g fill="url(#sil-tower)">
        <rect x="1108" y="150" width="36" height="410" rx="3" />
        <rect x="1196" y="150" width="36" height="410" rx="3" />
        <rect x="1113" y="108" width="26" height="46" rx="3" />
        <rect x="1201" y="108" width="26" height="46" rx="3" />
        <rect x="1118" y="92" width="16" height="20" rx="3" />
        <rect x="1206" y="92" width="16" height="20" rx="3" />
        <rect x="1108" y="150" width="124" height="30" rx="3" />
        <rect x="1108" y="252" width="124" height="20" rx="3" />
        <rect x="1108" y="362" width="124" height="18" rx="3" />
        <rect x="1108" y="468" width="124" height="16" rx="3" />
      </g>
      <g fill="#ff8a5c" opacity="0.45" filter="url(#soft)">
        <rect x="1107" y="150" width="3" height="400" />
        <rect x="1195" y="150" width="3" height="400" />
      </g>

      {/* deck and lamps */}
      <rect x="-10" y="528" width="1460" height="9" fill="#1d1446" />
      <g>
        {lampXs.map((x) => (
          <circle key={x} cx={x} cy="526" r="9" fill="url(#lamp)" />
        ))}
      </g>

      {/* aviation lights */}
      <g className="aviation-light">
        <circle cx="1126" cy="88" r="22" fill="url(#halo)" />
        <circle cx="1214" cy="88" r="22" fill="url(#halo)" />
        <circle cx="1126" cy="88" r="3.5" fill="#ffd0c0" />
        <circle cx="1214" cy="88" r="3.5" fill="#ffd0c0" />
      </g>
    </svg>
  );
}
