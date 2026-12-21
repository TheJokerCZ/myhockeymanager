import type { NationCode } from '../../engine';

interface FlagBadgeProps {
  nation: NationCode;
  className?: string;
}

export function FlagBadge({ nation, className = 'w-4 h-2.5' }: FlagBadgeProps) {
  const baseCls = `${className} rounded-[2px] border border-slate-300/75 shrink-0 inline-block`;

  switch (nation) {
    case 'CZE':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="6" fill="#FFFFFF" />
          <rect y="6" width="18" height="6" fill="#DC2626" />
          <polygon points="0,0 9,6 0,12" fill="#1D4ED8" />
        </svg>
      );
    case 'SVK':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="4" fill="#FFFFFF" />
          <rect y="4" width="18" height="4" fill="#1D4ED8" />
          <rect y="8" width="18" height="4" fill="#DC2626" />
        </svg>
      );
    case 'CAN':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="4.5" height="12" fill="#DC2626" />
          <rect x="4.5" width="9" height="12" fill="#FFFFFF" />
          <rect x="13.5" width="4.5" height="12" fill="#DC2626" />
          <circle cx="9" cy="6" r="2.1" fill="#DC2626" />
        </svg>
      );
    case 'USA':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="12" fill="#DC2626" />
          <rect y="2" width="18" height="1.8" fill="#FFFFFF" />
          <rect y="6" width="18" height="1.8" fill="#FFFFFF" />
          <rect y="10" width="18" height="2" fill="#FFFFFF" />
          <rect width="8" height="6.2" fill="#1E3A8A" />
        </svg>
      );
    case 'SWE':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="12" fill="#0284C7" />
          <rect x="5" width="2.4" height="12" fill="#FACC15" />
          <rect y="4.8" width="18" height="2.4" fill="#FACC15" />
        </svg>
      );
    case 'FIN':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="12" fill="#FFFFFF" />
          <rect x="5" width="2.6" height="12" fill="#1D4ED8" />
          <rect y="4.7" width="18" height="2.6" fill="#1D4ED8" />
        </svg>
      );
    case 'SUI':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="12" fill="#DC2626" />
          <rect x="7.7" y="2.5" width="2.6" height="7" fill="#FFFFFF" />
          <rect x="5.5" y="4.7" width="7" height="2.6" fill="#FFFFFF" />
        </svg>
      );
    case 'GER':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="4" fill="#0F172A" />
          <rect y="4" width="18" height="4" fill="#DC2626" />
          <rect y="8" width="18" height="4" fill="#EAB308" />
        </svg>
      );
    case 'LAT':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="12" fill="#881337" />
          <rect y="4.8" width="18" height="2.4" fill="#FFFFFF" />
        </svg>
      );
    case 'DEN':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="12" fill="#DC2626" />
          <rect x="5" width="2.2" height="12" fill="#FFFFFF" />
          <rect y="4.9" width="18" height="2.2" fill="#FFFFFF" />
        </svg>
      );
    case 'AUT':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="4" fill="#DC2626" />
          <rect y="4" width="18" height="4" fill="#FFFFFF" />
          <rect y="8" width="18" height="4" fill="#DC2626" />
        </svg>
      );
    case 'NOR':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="12" fill="#DC2626" />
          <rect x="4.6" width="3.2" height="12" fill="#FFFFFF" />
          <rect y="4.4" width="18" height="3.2" fill="#FFFFFF" />
          <rect x="5.4" width="1.6" height="12" fill="#1E3A8A" />
          <rect y="5.2" width="18" height="1.6" fill="#1E3A8A" />
        </svg>
      );
    case 'FRA':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="6" height="12" fill="#1D4ED8" />
          <rect x="6" width="6" height="12" fill="#FFFFFF" />
          <rect x="12" width="6" height="12" fill="#DC2626" />
        </svg>
      );
    case 'KAZ':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="12" fill="#0EA5E9" />
          <circle cx="9" cy="6" r="2.6" fill="#FACC15" />
        </svg>
      );
    case 'SLO':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="4" fill="#FFFFFF" />
          <rect y="4" width="18" height="4" fill="#1D4ED8" />
          <rect y="8" width="18" height="4" fill="#DC2626" />
        </svg>
      );
    case 'GBR':
      return (
        <svg viewBox="0 0 18 12" aria-hidden="true" className={baseCls}>
          <rect width="18" height="12" fill="#1E3A8A" />
          <rect x="7.4" width="3.2" height="12" fill="#FFFFFF" />
          <rect y="4.4" width="18" height="3.2" fill="#FFFFFF" />
          <rect x="8.1" width="1.8" height="12" fill="#DC2626" />
          <rect y="5.1" width="18" height="1.8" fill="#DC2626" />
        </svg>
      );
  }
}
