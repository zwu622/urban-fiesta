export default function FrogCharacter() {
  return (
    <svg
      width="120"
      height="140"
      viewBox="0 0 120 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Straw hat */}
      <ellipse cx="60" cy="38" rx="50" ry="10" fill="#D4A574" />
      <ellipse cx="60" cy="36" rx="50" ry="10" fill="#E8C49A" />
      <path
        d="M30 36 Q60 -5 90 36"
        fill="#D4A574"
        stroke="#C4956A"
        strokeWidth="1"
      />
      <path
        d="M32 36 Q60 -2 88 36"
        fill="#E8C49A"
      />
      <line x1="35" y1="30" x2="85" y2="30" stroke="#D4A574" strokeWidth="0.5" opacity="0.5" />
      <ellipse cx="60" cy="36" rx="30" ry="3" fill="#C4956A" opacity="0.3" />
      {/* Hat band */}
      <rect x="35" y="32" width="50" height="4" rx="2" fill="#E85D4A" opacity="0.8" />

      {/* Body */}
      <ellipse cx="60" cy="95" rx="35" ry="30" fill="#7BC67E" />

      {/* Head */}
      <ellipse cx="60" cy="65" rx="30" ry="24" fill="#8DD88F" />

      {/* Eyes */}
      <circle cx="45" cy="52" r="10" fill="#8DD88F" />
      <circle cx="75" cy="52" r="10" fill="#8DD88F" />
      <circle cx="45" cy="52" r="7" fill="white" />
      <circle cx="75" cy="52" r="7" fill="white" />
      <circle cx="46" cy="51" r="4" fill="#333" />
      <circle cx="76" cy="51" r="4" fill="#333" />
      <circle cx="47.5" cy="49.5" r="1.5" fill="white" />
      <circle cx="77.5" cy="49.5" r="1.5" fill="white" />

      {/* Cheeks */}
      <ellipse cx="38" cy="64" rx="6" ry="4" fill="#F5A0A0" opacity="0.4" />
      <ellipse cx="82" cy="64" rx="6" ry="4" fill="#F5A0A0" opacity="0.4" />

      {/* Mouth - happy smile */}
      <path
        d="M48 68 Q60 78 72 68"
        stroke="#5A9E5C"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />

      {/* Belly */}
      <ellipse cx="60" cy="98" rx="22" ry="18" fill="#A8E6AA" opacity="0.5" />

      {/* Arms */}
      <ellipse cx="28" cy="88" rx="8" ry="12" fill="#7BC67E" transform="rotate(-15, 28, 88)" />
      <ellipse cx="92" cy="88" rx="8" ry="12" fill="#7BC67E" transform="rotate(15, 92, 88)" />

      {/* Feet */}
      <ellipse cx="45" cy="122" rx="12" ry="6" fill="#7BC67E" />
      <ellipse cx="75" cy="122" rx="12" ry="6" fill="#7BC67E" />
    </svg>
  );
}
