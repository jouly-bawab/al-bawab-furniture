import { useEffect, useState } from 'react';
import { sanitizeImageUrl } from '../lib/validation';

interface FurnitureArtworkProps {
  imageUrl?: string;
  artworkKey?: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
}

/**
 * Renders a verified generated/HTTPS furniture photo with a resilient fallback,
 * OR a distinct architectural carpentry elevation illustration for secondary catalog slots.
 */
export function FurnitureArtwork({
  imageUrl,
  artworkKey = 'coffee-table',
  alt,
  className = '',
  aspectClassName = 'aspect-[4/3]',
}: FurnitureArtworkProps) {
  const [imgError, setImgError] = useState(false);
  const safeUrl = sanitizeImageUrl(imageUrl || '');

  useEffect(() => {
    setImgError(false);
  }, [safeUrl]);

  if (safeUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#EDE6DA] ${aspectClassName} ${className}`}>
        <img
          src={safeUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#EFE8DC] flex items-center justify-center ${aspectClassName} ${className}`}
      role="img"
      aria-label={alt}
    >
      <ArchitecturalElevation artworkKey={artworkKey} />
    </div>
  );
}

function ArchitecturalElevation({ artworkKey }: { artworkKey: string }) {
  const woodGradId = `wood-${artworkKey}`;

  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`${woodGradId}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5EFE6" />
          <stop offset="100%" stopColor="#E6DBC9" />
        </linearGradient>
        <linearGradient id={`${woodGradId}-walnut`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6D4B34" />
          <stop offset="55%" stopColor="#4F3423" />
          <stop offset="100%" stopColor="#3B2619" />
        </linearGradient>
        <linearGradient id={`${woodGradId}-oak`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C4A073" />
          <stop offset="100%" stopColor="#936D46" />
        </linearGradient>
        <linearGradient id={`${woodGradId}-linen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FAF6EF" />
          <stop offset="100%" stopColor="#E4DACB" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#${woodGradId}-bg)`} />
      <line x1="28" y1="238" x2="372" y2="238" stroke="#CBBCA5" strokeWidth="1" />
      <ellipse cx="200" cy="240" rx="126" ry="10" fill="#3E2A1E" opacity="0.08" />
      <path d="M 100 238 L 100 112 A 100 88 0 0 1 300 112 L 300 238" fill="#FAF7F2" opacity="0.55" />

      {artworkKey === 'coffee-table' && (
        <g>
          <path d="M 118 168 L 146 232 L 176 232 L 160 168 Z" fill={`url(#${woodGradId}-walnut)`} />
          <path d="M 244 168 L 234 232 L 268 232 L 284 168 Z" fill={`url(#${woodGradId}-walnut)`} />
          <path d="M 76 154 C 95 138, 165 134, 210 144 C 258 154, 305 138, 326 156 C 334 164, 322 174, 294 176 L 108 176 C 82 174, 68 164, 76 154 Z" fill={`url(#${woodGradId}-walnut)`} />
          <ellipse cx="200" cy="152" rx="108" ry="10" fill="#8A6345" opacity="0.35" />
          <path d="M 184 148 Q 178 122 192 114 L 208 114 Q 222 122 216 148 Z" fill={`url(#${woodGradId}-linen)`} stroke="#CBBCA5" strokeWidth="1" />
        </g>
      )}

      {artworkKey === 'chandelier-wood' && (
        <g>
          <line x1="200" y1="0" x2="200" y2="80" stroke="#9C7847" strokeWidth="2" />
          <rect x="180" y="0" width="40" height="10" fill="#9C7847" />
          <ellipse cx="200" cy="126" rx="76" ry="42" fill="#F2CB85" opacity="0.35" />
          <ellipse cx="200" cy="126" rx="72" ry="38" fill="none" stroke={`url(#${woodGradId}-walnut)`} strokeWidth="7" />
          <ellipse cx="200" cy="126" rx="54" ry="39" fill="none" stroke={`url(#${woodGradId}-oak)`} strokeWidth="5" />
          <ellipse cx="200" cy="126" rx="34" ry="39" fill="none" stroke={`url(#${woodGradId}-walnut)`} strokeWidth="4" />
          <circle cx="200" cy="126" r="14" fill="#FFF3D6" opacity="0.9" />
        </g>
      )}

      {artworkKey === 'chandelier-linear' && (
        <g>
          <line x1="120" y1="0" x2="120" y2="115" stroke="#9C7847" strokeWidth="1.5" />
          <line x1="280" y1="0" x2="280" y2="115" stroke="#9C7847" strokeWidth="1.5" />
          <rect x="70" y="114" width="260" height="22" rx="3" fill={`url(#${woodGradId}-oak)`} />
          <rect x="78" y="136" width="244" height="6" rx="3" fill="#FFF0C8" />
          <polygon points="78,142 322,142 350,238 50,238" fill="#F5D799" opacity="0.22" />
        </g>
      )}

      {artworkKey === 'shelves-floating' && (
        <g>
          <rect x="74" y="102" width="252" height="14" rx="2" fill={`url(#${woodGradId}-oak)`} />
          <rect x="74" y="176" width="252" height="14" rx="2" fill={`url(#${woodGradId}-oak)`} />
          <rect x="110" y="64" width="16" height="38" fill="#6D4B34" />
          <rect x="129" y="70" width="14" height="32" fill="#8C6643" />
          <rect x="146" y="60" width="18" height="42" fill="#E4DACB" stroke="#CBBCA5" />
          <path d="M 164 102 L 164 74 A 18 28 0 0 1 182 102 Z" fill={`url(#${woodGradId}-walnut)`} />
          <rect x="234" y="142" width="38" height="34" rx="2" fill={`url(#${woodGradId}-linen)`} stroke="#CBBCA5" />
          <path d="M 122 176 L 122 150 A 16 26 0 0 1 138 176 Z" fill={`url(#${woodGradId}-walnut)`} />
        </g>
      )}

      {artworkKey === 'entry-rack' && (
        <g>
          <rect x="86" y="106" width="228" height="36" rx="2" fill={`url(#${woodGradId}-walnut)`} />
          <rect x="86" y="96" width="228" height="10" rx="1" fill={`url(#${woodGradId}-oak)`} />
          {[122, 161, 200, 239, 278].map((x) => (
            <g key={x}>
              <circle cx={x} cy="126" r="5" fill="#C4A574" />
              <circle cx={x} cy="126" r="2" fill="#6E4E2E" />
            </g>
          ))}
          <rect x="130" y="64" width="30" height="32" fill="#FAF6EF" stroke="#CBBCA5" />
          <rect x="220" y="54" width="46" height="42" fill="#8C6643" opacity="0.25" />
        </g>
      )}

      {artworkKey === 'wall-relief' && (
        <g>
          <rect x="132" y="42" width="136" height="168" fill={`url(#${woodGradId}-walnut)`} stroke="#2A1B12" strokeWidth="2" />
          <polygon points="132,42 200,126 268,42" fill="#7D563B" opacity="0.65" />
          <polygon points="132,210 200,126 268,210" fill="#2F1E14" opacity="0.65" />
          <polygon points="132,42 200,126 132,210" fill="#5D3D29" opacity="0.6" />
          <polygon points="268,42 200,126 268,210" fill="#926845" opacity="0.55" />
          <line x1="112" y1="224" x2="288" y2="224" stroke={`url(#${woodGradId}-walnut)`} strokeWidth="6" />
        </g>
      )}

      {artworkKey === 'book-holder' && (
        <g>
          <rect x="116" y="216" width="168" height="12" rx="2" fill={`url(#${woodGradId}-walnut)`} />
          <rect x="188" y="168" width="24" height="50" fill="#3B2619" />
          <polygon points="108,82 292,82 276,184 124,184" fill={`url(#${woodGradId}-oak)`} stroke="#6D4B34" strokeWidth="2" />
          <rect x="128" y="92" width="144" height="80" fill={`url(#${woodGradId}-linen)`} stroke="#D4C7B2" />
          <line x1="200" y1="92" x2="200" y2="172" stroke="#D4C7B2" strokeWidth="1.5" />
          <rect x="148" y="176" width="22" height="4" rx="2" fill="#C4A574" />
          <rect x="230" y="176" width="22" height="4" rx="2" fill="#C4A574" />
        </g>
      )}

      {artworkKey === 'olive-tray' && (
        <g>
          <ellipse cx="200" cy="184" rx="116" ry="38" fill={`url(#${woodGradId}-oak)`} stroke="#6D4B34" strokeWidth="2" />
          <ellipse cx="200" cy="179" rx="100" ry="29" fill="#B58C59" opacity="0.65" />
          <path d="M 122 178 Q 200 160 278 182" stroke="#6D4B34" strokeWidth="1.6" fill="none" opacity="0.5" />
          <path d="M 134 190 Q 210 174 268 190" stroke="#4F3423" strokeWidth="1.2" fill="none" opacity="0.4" />
          <rect x="172" y="128" width="26" height="44" rx="4" fill={`url(#${woodGradId}-linen)`} stroke="#CBBCA5" />
          <circle cx="228" cy="156" r="14" fill="#3E2A1E" opacity="0.7" />
        </g>
      )}

      {artworkKey === 'gift-birdhouse' && (
        <g>
          <rect x="108" y="168" width="96" height="60" rx="2" fill={`url(#${woodGradId}-walnut)`} />
          <rect x="146" y="192" width="20" height="8" rx="1" fill="#C4A574" />
          <polygon points="222,124 274,78 326,124" fill={`url(#${woodGradId}-walnut)`} />
          <rect x="234" y="122" width="80" height="82" fill={`url(#${woodGradId}-oak)`} />
          <circle cx="274" cy="154" r="14" fill="#2B1C13" />
          <circle cx="274" cy="178" r="4" fill="#3B2619" />
          <rect x="242" y="204" width="64" height="6" fill="#6D4B34" />
        </g>
      )}

      {artworkKey === 'birdhouse-only' && (
        <g>
          <line x1="200" y1="0" x2="200" y2="66" stroke="#9C7847" strokeWidth="2.5" strokeDasharray="4 3" />
          <polygon points="122,128 200,64 278,128" fill={`url(#${woodGradId}-walnut)`} />
          <rect x="140" y="126" width="120" height="106" fill={`url(#${woodGradId}-oak)`} stroke="#7A5936" strokeWidth="1.5" />
          <circle cx="200" cy="164" r="20" fill="#2B1C13" />
          <rect x="195" y="194" width="10" height="6" rx="3" fill="#3B2619" />
        </g>
      )}

      {artworkKey === 'outdoor-planter' && (
        <g>
          <rect x="64" y="146" width="56" height="92" fill={`url(#${woodGradId}-oak)`} stroke="#6E4E2E" />
          <rect x="280" y="146" width="56" height="92" fill={`url(#${woodGradId}-oak)`} stroke="#6E4E2E" />
          <rect x="118" y="178" width="164" height="16" fill={`url(#${woodGradId}-walnut)`} />
          <rect x="120" y="194" width="12" height="44" fill="#4E3423" />
          <rect x="268" y="194" width="12" height="44" fill="#4E3423" />
          <path d="M 92 146 Q 76 116 88 94 Q 100 120 92 146 Z" fill="#6F805D" />
          <path d="M 92 146 Q 112 114 106 98 Q 92 122 92 146 Z" fill="#536544" />
          <path d="M 308 146 Q 290 116 300 94 Q 312 120 308 146 Z" fill="#6F805D" />
          <path d="M 308 146 Q 326 118 320 100 Q 306 122 308 146 Z" fill="#536544" />
        </g>
      )}

      {artworkKey === 'library-wall' && (
        <g>
          <rect x="74" y="48" width="252" height="190" fill={`url(#${woodGradId}-walnut)`} />
          {[90, 134, 178].map((y) => (
            <rect key={y} x="84" y={y} width="232" height="6" fill="#2B1C13" />
          ))}
          {[156, 244].map((x) => (
            <rect key={x} x={x} y="48" width="6" height="190" fill="#2B1C13" />
          ))}
          <rect x="94" y="60" width="12" height="30" fill="#E4DACB" opacity="0.7" />
          <rect x="110" y="65" width="10" height="25" fill="#C4A574" opacity="0.75" />
          <rect x="174" y="102" width="14" height="32" fill="#E4DACB" opacity="0.7" />
          <rect x="262" y="146" width="16" height="32" fill="#C4A574" opacity="0.7" />
        </g>
      )}

      {artworkKey === 'kitchen-walnut' && (
        <g>
          <rect x="56" y="68" width="288" height="56" fill={`url(#${woodGradId}-linen)`} stroke="#CBBCA5" strokeWidth="1.2" />
          <line x1="128" y1="68" x2="128" y2="124" stroke="#CBBCA5" strokeWidth="1.2" />
          <line x1="200" y1="68" x2="200" y2="124" stroke="#CBBCA5" strokeWidth="1.2" />
          <line x1="272" y1="68" x2="272" y2="124" stroke="#CBBCA5" strokeWidth="1.2" />
          <rect x="56" y="124" width="288" height="40" fill="#E3D9C9" />
          <rect x="52" y="164" width="296" height="9" fill="#FAF7F2" stroke="#C9B9A2" strokeWidth="1" />
          <rect x="56" y="173" width="288" height="65" fill={`url(#${woodGradId}-walnut)`} />
          <line x1="128" y1="173" x2="128" y2="238" stroke="#2B1C13" strokeWidth="1.4" />
          <line x1="200" y1="173" x2="200" y2="238" stroke="#2B1C13" strokeWidth="1.4" />
          <line x1="272" y1="173" x2="272" y2="238" stroke="#2B1C13" strokeWidth="1.4" />
          <rect x="108" y="182" width="14" height="3" fill="#C4A574" />
          <rect x="180" y="182" width="14" height="3" fill="#C4A574" />
          <rect x="252" y="182" width="14" height="3" fill="#C4A574" />
          <rect x="324" y="182" width="14" height="3" fill="#C4A574" />
        </g>
      )}

      {artworkKey === 'vanity-oval' && (
        <g>
          <ellipse cx="200" cy="134" rx="54" ry="82" fill={`url(#${woodGradId}-walnut)`} />
          <ellipse cx="200" cy="134" rx="45" ry="73" fill="#FAF7F2" opacity="0.88" />
          <path d="M 176 92 L 222 174" stroke="#FFFFFF" strokeWidth="8" opacity="0.45" />
        </g>
      )}

      {!['coffee-table', 'chandelier-wood', 'chandelier-linear', 'shelves-floating', 'entry-rack', 'wall-relief', 'book-holder', 'olive-tray', 'gift-birdhouse', 'birdhouse-only', 'outdoor-planter', 'library-wall', 'kitchen-walnut', 'vanity-oval'].includes(artworkKey) && (
        <g>
          <rect x="110" y="150" width="180" height="32" rx="4" fill={`url(#${woodGradId}-walnut)`} />
          <rect x="126" y="182" width="14" height="56" fill={`url(#${woodGradId}-oak)`} />
          <rect x="260" y="182" width="14" height="56" fill={`url(#${woodGradId}-oak)`} />
        </g>
      )}
    </svg>
  );
}
