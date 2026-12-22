export interface ClubCrestProps {
  clubId: string;
  size?: number;
  className?: string;
}

export function ClubCrest({ clubId, size = 32, className = '' }: ClubCrestProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 48 48',
    'aria-hidden': true as const,
    className: `shrink-0 ${className}`,
  };

  switch (clubId) {
    case 'oilmen':
    case 'edm':
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="22" fill="#0B192B" stroke="#E05A2B" strokeWidth="2.6" />
          <circle cx="24" cy="24" r="17.5" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <path d="M24 9 C24 9 31.5 18.5 31.5 24.5 A7.5 7.5 0 0 1 16.5 24.5 C16.5 18.5 24 9 24 9 Z" fill="#E05A2B" stroke="#FFFFFF" strokeWidth="1" />
          <text x="24" y="39" textAnchor="middle" fill="#FFFFFF" fontSize="9.2" fontWeight="700" letterSpacing="1" fontFamily="Barlow Condensed, sans-serif">EDM</text>
        </svg>
      );
    case 'grizzlies':
    case 'bos':
      return (
        <svg {...common}>
          <path d="M24 3 L42 9 V24 C42 34 34 41 24 45 C14 41 6 34 6 24 V9 Z" fill="#0F1F1A" stroke="#D99B26" strokeWidth="2.5" />
          <polygon points="24,12 28.5,19.5 24,23 19.5,19.5" fill="#D99B26" />
          <text x="24" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700" letterSpacing="1" fontFamily="Barlow Condensed, sans-serif">BOS</text>
        </svg>
      );
    case 'royals':
    case 'kin':
      return (
        <svg {...common}>
          <path d="M24 3 L41 11 L37 34 L24 45 L11 34 L7 11 Z" fill="#173D8C" stroke="#CBD5E1" strokeWidth="2.4" />
          <path d="M15 21 L18 14 L24 19 L30 14 L33 21 Z" fill="#FDE047" />
          <text x="24" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" letterSpacing="1" fontFamily="Barlow Condensed, sans-serif">KIN</text>
        </svg>
      );
    case 'bears':
    case 'prv':
      return (
        <svg {...common}>
          <polygon points="15,4 33,4 44,15 44,33 33,44 15,44 4,33 4,15" fill="#1F1912" stroke="#D97706" strokeWidth="2.5" />
          <text x="24" y="29" textAnchor="middle" fill="#FDE68A" fontSize="13.5" fontWeight="700" letterSpacing="1" fontFamily="Barlow Condensed, sans-serif">PRV</text>
        </svg>
      );
    case 'demons':
    case 'njd':
      return (
        <svg {...common}>
          <path d="M24 3 L42 8 V25 C42 35 33 42 24 45 C15 42 6 35 6 25 V8 Z" fill="#181014" stroke="#DC2626" strokeWidth="2.5" />
          <polygon points="13,18 24,11 35,18 24,16" fill="#DC2626" />
          <text x="24" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" letterSpacing="1" fontFamily="Barlow Condensed, sans-serif">NJD</text>
        </svg>
      );
    case 'voyagers':
    case 'van':
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="21" fill="#0B2229" stroke="#14B8A6" strokeWidth="2.5" />
          <path d="M12 20 L24 11 L36 20" fill="none" stroke="#14B8A6" strokeWidth="2.4" />
          <text x="24" y="34" textAnchor="middle" fill="#F0FDFA" fontSize="12" fontWeight="700" letterSpacing="1" fontFamily="Barlow Condensed, sans-serif">VAN</text>
        </svg>
      );
    case 'flamesmen':
    case 'cgy':
      return (
        <svg {...common}>
          <polygon points="24,3 43,14 43,34 24,45 5,34 5,14" fill="#2A0F12" stroke="#F59E0B" strokeWidth="2.4" />
          <text x="24" y="29" textAnchor="middle" fill="#FDE68A" fontSize="12.5" fontWeight="700" letterSpacing="1" fontFamily="Barlow Condensed, sans-serif">CGY</text>
        </svg>
      );
    case 'mariners':
    case 'sea':
      return (
        <svg {...common}>
          <path d="M24 3 L42 10 V26 C42 35 33 41 24 45 C15 41 6 35 6 26 V10 Z" fill="#0D212F" stroke="#38BDF8" strokeWidth="2.4" />
          <text x="24" y="30" textAnchor="middle" fill="#E0F2FE" fontSize="12" fontWeight="700" letterSpacing="1" fontFamily="Barlow Condensed, sans-serif">SEA</text>
        </svg>
      );
    case 'towers':
    case 'tor':
      return (
        <svg {...common}>
          <path d="M24 4 L41 11 V26 C41 34 33 41 24 44 C15 41 7 34 7 26 V11 Z" fill="#0F2142" stroke="#93C5FD" strokeWidth="2.4" />
          <text x="24" y="30" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" letterSpacing="1" fontFamily="Barlow Condensed, sans-serif">TOR</text>
        </svg>
      );
    case 'halifax':
    case 'hfx':
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="21" fill="#0B1B2E" stroke="#38BDF8" strokeWidth="2.4" />
          <text x="24" y="29" textAnchor="middle" fill="#E0F2FE" fontSize="12.5" fontWeight="700" letterSpacing="1" fontFamily="Barlow Condensed, sans-serif">HFX</text>
        </svg>
      );
    case 'syracuse':
    case 'syr':
      return (
        <svg {...common}>
          <polygon points="24,3 42,12 40,36 24,45 8,36 6,12" fill="#192136" stroke="#818CF8" strokeWidth="2.4" />
          <text x="24" y="29" textAnchor="middle" fill="#E0E7FF" fontSize="12.5" fontWeight="700" letterSpacing="1" fontFamily="Barlow Condensed, sans-serif">SYR</text>
        </svg>
      );
    case 'cze':
      return (
        <svg {...common}>
          <path d="M24 3 L42 9 V24 C42 34 33 41 24 45 C15 41 6 34 6 24 V9 Z" fill="#0B1F4E" stroke="#E2E8F0" strokeWidth="2.2" />
          <path d="M24 5.5 L39.5 10.7 V24 H24 Z" fill="#FFFFFF" />
          <path d="M24 24 H39.5 C39 32.5 31.8 38.6 24 42.2 Z" fill="#DC2626" />
          <path d="M24 5.5 V42.2 C16.2 38.6 9 32.5 8.5 24 V10.7 Z" fill="#1D4ED8" />
          <text x="24" y="29" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="700" letterSpacing="1.2" stroke="#090D16" strokeWidth="0.6" fontFamily="Barlow Condensed, sans-serif">CZE</text>
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="20" fill="#1E2430" stroke="#64748B" strokeWidth="2" />
          <text x="24" y="29" textAnchor="middle" fill="#F1F5F9" fontSize="12" fontWeight="700" fontFamily="Barlow Condensed, sans-serif">
            {clubId.toUpperCase().slice(0, 3)}
          </text>
        </svg>
      );
  }
}

export function TrophyVector({
  kind,
  size = 68,
}: {
  kind: 'cup' | 'shield' | 'classic';
  size?: number;
}) {
  if (kind === 'cup') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <rect x="18" y="48" width="28" height="10" rx="2" fill="#272d3a" stroke="#64748B" strokeWidth="1" />
        <rect x="21" y="41" width="22" height="7" rx="1" fill="#CBD5E1" />
        <path d="M25 28 H39 L37 41 H27 Z" fill="#94A3B8" />
        <path d="M18 11 H46 C46 23 39 29 32 29 C25 29 18 23 18 11 Z" fill="#E2E8F0" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="0.8" />
        <ellipse cx="32" cy="11" rx="14" ry="3" fill="#94A3B8" />
      </svg>
    );
  }
  if (kind === 'shield') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="21" fill="#1E2430" stroke="#EAB308" strokeWidth="3.5" />
        <circle cx="32" cy="32" r="14" fill="none" stroke="rgba(253,224,71,0.5)" strokeWidth="1" />
        <polygon points="32,20 35.5,27.5 43.5,28.5 37.5,34 39,42 32,38 25,42 26.5,34 20.5,28.5 28.5,27.5" fill="#FACC15" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="20" y="50" width="24" height="7" rx="1.5" fill="#1F242E" stroke="#64748B" strokeWidth="1" />
      <path d="M27 32 H37 L35 50 H29 Z" fill="#CBD5E1" />
      <path d="M16 14 H48 L43 27 C40 31 36 33 32 33 C28 33 24 31 21 27 Z" fill="#E2E8F0" />
      <path d="M16 16 C11 16 11 25 18 25" fill="none" stroke="#CBD5E1" strokeWidth="2" />
      <path d="M48 16 C53 16 53 25 46 25" fill="none" stroke="#CBD5E1" strokeWidth="2" />
    </svg>
  );
}
