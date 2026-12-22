import { useId } from 'react';
import { computeAppearanceSignature } from '../../engine';
import type {
  DistinctiveFeature,
  EyeShape,
  EyebrowStyle,
  FaceShape,
  FacialHairStyle,
  GoalieMaskPattern,
  HairStyle,
  MouthStyle,
  NoseStyle,
  PlayerAppearance,
} from '../../engine';

function shiftHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = Math.min(255, Math.max(0, parseInt(full.slice(0, 2), 16) + amount));
  const g = Math.min(255, Math.max(0, parseInt(full.slice(2, 4), 16) + amount));
  const b = Math.min(255, Math.max(0, parseInt(full.slice(4, 6), 16) + amount));
  if ([r, g, b].some((n) => Number.isNaN(n))) return hex;
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function getFacePath(shape: FaceShape, jawOff: number): string {
  const j = jawOff * 1.1;
  switch (shape) {
    case 'square':
      return `M64 60 C64 38 76 32 90 32 C104 32 116 38 116 60 L${115 + j} 89 C${114 + j} 102 103 110 90 110 C77 110 ${66 - j} 102 ${65 - j} 89 Z`;
    case 'angular':
      return `M63 59 C63 39 76 31 90 31 C104 31 117 39 117 59 L${113 + j} 88 L96 111 L84 111 L${67 - j} 88 Z`;
    case 'round':
      return `M62 64 C62 39 75 32 90 32 C105 32 118 39 118 64 C118 90 107 110 90 110 C73 110 62 90 62 64 Z`;
    case 'heart':
      return `M62 58 C62 38 75 31 90 31 C105 31 118 38 118 58 C117 82 106 101 90 112 C74 101 63 82 62 58 Z`;
    case 'chiseled':
      return `M64 60 C64 39 76 32 90 32 C104 32 116 39 116 60 L${114 + j} 85 C${110 + j} 99 101 110 90 112 C79 110 ${70 - j} 99 ${66 - j} 85 Z`;
    case 'oval':
    default:
      return `M63 62 C63 39 75 31 90 31 C105 31 117 39 117 62 C117 88 105 110 90 110 C75 110 63 88 63 62 Z`;
  }
}

function BackHair({ style, color, shade }: { style: HairStyle; color: string; shade: string }) {
  if (style === 'mullet') {
    return (
      <path
        d="M59 56 Q53 84 57 110 Q67 115 73 108 L107 108 Q113 115 123 110 Q127 84 121 56 Z"
        fill={shade}
        stroke="#0F172A"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    );
  }
  if (style === 'long-flow') {
    return (
      <path
        d="M56 54 Q49 92 55 118 Q68 122 76 112 L104 112 Q112 122 125 118 Q131 92 124 54 Z"
        fill={color}
        stroke="#0F172A"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    );
  }
  if (style === 'messy-flow') {
    return (
      <path
        d="M58 56 Q53 76 58 92 L122 92 Q127 76 122 56 Z"
        fill={shade}
        stroke="#0F172A"
        strokeWidth="1.4"
      />
    );
  }
  return null;
}

function FrontHair({
  style,
  color,
  shade,
  highlight,
}: {
  style: HairStyle;
  color: string;
  shade: string;
  highlight: string;
}) {
  const stroke = '#0F172A';
  switch (style) {
    case 'buzz':
      return (
        <path
          d="M64 58 C64 35 76 29 90 29 C104 29 116 35 116 58 C113 48 106 43 90 43 C74 43 67 48 64 58 Z"
          fill={color}
          fillOpacity="0.88"
          stroke={stroke}
          strokeWidth="1.2"
        />
      );
    case 'crew':
      return (
        <g>
          <path
            d="M62 57 C61 32 74 26 90 26 C106 26 119 32 118 57 C114 46 106 41 90 41 C74 41 66 46 62 57 Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M74 34 Q90 29 106 34" fill="none" stroke={highlight} strokeWidth="2.4" strokeLinecap="round" opacity="0.45" />
        </g>
      );
    case 'side-part':
      return (
        <g>
          <path
            d="M61 59 C60 33 72 24 91 24 C108 24 120 33 119 59 C115 47 109 42 98 41 C84 40 73 45 61 59 Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M76 29 Q80 39 74 47" fill="none" stroke={shade} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M84 31 Q98 28 110 37" fill="none" stroke={highlight} strokeWidth="2.6" strokeLinecap="round" opacity="0.42" />
        </g>
      );
    case 'slicked-back':
      return (
        <g>
          <path
            d="M62 59 C60 32 71 23 90 23 C109 23 120 32 118 59 C115 47 109 42 90 42 C71 42 65 47 62 59 Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.6"
          />
          <path d="M74 38 Q78 28 84 26" fill="none" stroke={highlight} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
          <path d="M90 38 Q91 27 92 25" fill="none" stroke={highlight} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
          <path d="M106 38 Q102 28 97 26" fill="none" stroke={highlight} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
        </g>
      );
    case 'messy-flow':
      return (
        <g>
          <path
            d="M58 60 C55 34 70 22 90 22 C110 22 125 34 122 60 L116 50 L108 55 L98 44 L89 51 L78 44 L69 54 L63 48 Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M73 32 Q88 26 105 33" fill="none" stroke={highlight} strokeWidth="2.6" strokeLinecap="round" opacity="0.4" />
        </g>
      );
    case 'curly-top':
      return (
        <g fill={color} stroke={stroke} strokeWidth="1.4">
          <circle cx="71" cy="36" r="10" />
          <circle cx="83" cy="29" r="11" />
          <circle cx="97" cy="29" r="11" />
          <circle cx="109" cy="36" r="10" />
          <circle cx="64" cy="48" r="8" />
          <circle cx="116" cy="48" r="8" />
          <circle cx="90" cy="36" r="10" stroke="none" />
          <circle cx="77" cy="39" r="8" stroke="none" />
          <circle cx="103" cy="39" r="8" stroke="none" />
        </g>
      );
    case 'faux-hawk':
      return (
        <g>
          <path
            d="M63 58 C62 43 68 35 78 33 L82 20 L91 27 L98 18 L104 33 C112 35 118 43 117 58 C113 46 104 42 90 42 C76 42 67 46 63 58 Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M84 26 L90 36" stroke={highlight} strokeWidth="2.2" strokeLinecap="round" opacity="0.42" />
        </g>
      );
    case 'quiff':
      return (
        <g>
          <path
            d="M62 58 C60 36 71 21 92 19 C109 18 120 31 118 58 C114 46 106 41 92 41 C76 41 66 47 62 58 Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M77 32 Q92 22 108 31" fill="none" stroke={highlight} strokeWidth="3" strokeLinecap="round" opacity="0.45" />
        </g>
      );
    case 'mullet':
      return (
        <g>
          <path
            d="M61 59 C60 33 73 24 90 24 C107 24 120 33 119 59 C114 47 105 42 90 42 C75 42 66 47 61 59 Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.6"
          />
          <path d="M75 33 Q90 28 105 33" fill="none" stroke={highlight} strokeWidth="2.4" strokeLinecap="round" opacity="0.4" />
        </g>
      );
    case 'long-flow':
      return (
        <g>
          <path
            d="M58 63 C57 34 71 22 90 22 C109 22 123 34 122 63 C114 52 105 42 90 39 C75 42 66 52 58 63 Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M89 24 L89 39" stroke={shade} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case 'textured-crop':
      return (
        <g>
          <path
            d="M62 57 C61 32 74 25 90 25 C106 25 119 32 118 57 L112 49 L104 53 L95 46 L86 52 L77 47 L69 52 Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M73 34 Q90 28 107 34" fill="none" stroke={highlight} strokeWidth="2.4" strokeLinecap="round" opacity="0.4" />
        </g>
      );
    case 'receding-vet':
    default:
      return (
        <path
          d="M63 60 C63 45 67 36 74 34 C73 41 78 44 82 40 C86 35 94 35 98 40 C102 44 107 41 106 34 C113 36 117 45 117 60 C114 49 109 45 103 44 C97 43 83 43 77 44 C71 45 66 49 63 60 Z"
          fill={color}
          stroke={stroke}
          strokeWidth="1.4"
        />
      );
  }
}

function Eyebrows({ style, color }: { style: EyebrowStyle; color: string }) {
  switch (style) {
    case 'thick':
      return (
        <g stroke={color} strokeWidth="3.6" strokeLinecap="round" fill="none">
          <path d="M70 62 Q77 59.5 83 62" />
          <path d="M97 62 Q103 59.5 110 62" />
        </g>
      );
    case 'arched':
      return (
        <g stroke={color} strokeWidth="2.5" strokeLinecap="round" fill="none">
          <path d="M70 62.5 Q77 57.5 84 61.5" />
          <path d="M96 61.5 Q103 57.5 110 62.5" />
        </g>
      );
    case 'sharp':
      return (
        <g stroke={color} strokeWidth="2.5" strokeLinecap="round" fill="none">
          <path d="M70 60.5 L79 59.5 L84 62.5" />
          <path d="M96 62.5 L101 59.5 L110 60.5" />
        </g>
      );
    case 'furrowed':
      return (
        <g stroke={color} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path d="M70 59.5 L83.5 63" />
          <path d="M110 59.5 L96.5 63" />
        </g>
      );
    case 'soft':
      return (
        <g stroke={color} strokeWidth="2.1" strokeLinecap="round" fill="none">
          <path d="M71 62 Q77 60.5 83 62" />
          <path d="M97 62 Q103 60.5 109 62" />
        </g>
      );
    case 'flat':
    default:
      return (
        <g stroke={color} strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path d="M70 61.5 L83.5 61.5" />
          <path d="M96.5 61.5 L110 61.5" />
        </g>
      );
  }
}

function Eyes({ shape, color }: { shape: EyeShape; color: string }) {
  const ry =
    shape === 'round' ? 3.8 : shape === 'wide' ? 4.1 : shape === 'narrow' ? 2.5 : shape === 'almond' ? 3.1 : 3.2;
  const rx = shape === 'round' ? 4.2 : shape === 'wide' ? 4.6 : 4.7;
  const irisR = shape === 'narrow' ? 2.0 : 2.5;

  return (
    <g>
      {/* Left eye */}
      <ellipse cx="77" cy="69" rx={rx} ry={ry} fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
      <circle cx="77.4" cy="69.2" r={irisR} fill={color} />
      <circle cx="77.4" cy="69.2" r={irisR * 0.48} fill="#0F172A" />
      <circle cx="78.5" cy="68.2" r="0.95" fill="#FFFFFF" />
      {/* Right eye */}
      <ellipse cx="103" cy="69" rx={rx} ry={ry} fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
      <circle cx="102.6" cy="69.2" r={irisR} fill={color} />
      <circle cx="102.6" cy="69.2" r={irisR * 0.48} fill="#0F172A" />
      <circle cx="103.7" cy="68.2" r="0.95" fill="#FFFFFF" />
    </g>
  );
}

function Nose({ style, shade }: { style: NoseStyle; shade: string }) {
  switch (style) {
    case 'broad':
      return (
        <path
          d="M88 70 L86 82 Q90 85 94 82 L92 70"
          fill="none"
          stroke={shade}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'sharp':
      return (
        <path
          d="M90 68 L87.5 82.5 L92.5 82"
          fill="none"
          stroke={shade}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'button':
      return (
        <path
          d="M87.5 81 Q90 84 92.5 81"
          fill="none"
          stroke={shade}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      );
    case 'straight':
    default:
      return (
        <path
          d="M90 69 L89 82 Q91 83.5 93 81.5"
          fill="none"
          stroke={shade}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
  }
}

function Mouth({ style }: { style: MouthStyle }) {
  switch (style) {
    case 'smirk':
      return (
        <path
          d="M82 93.5 Q90 95 98 91"
          fill="none"
          stroke="#472B24"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      );
    case 'smile':
      return (
        <path
          d="M81 91.5 Q90 98 99 91.5"
          fill="none"
          stroke="#472B24"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      );
    case 'grin':
      return (
        <g>
          <path
            d="M80 91 Q90 100 100 91 Z"
            fill="#FFFFFF"
            stroke="#472B24"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <line x1="83" y1="93.5" x2="97" y2="93.5" stroke="#E2E8F0" strokeWidth="0.8" />
        </g>
      );
    case 'determined':
      return (
        <path
          d="M83 94 Q90 91.5 97 94"
          fill="none"
          stroke="#472B24"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      );
    case 'serious':
      return (
        <path
          d="M83.5 93.5 L96.5 93.5"
          fill="none"
          stroke="#472B24"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      );
    case 'focused':
    default:
      return (
        <path
          d="M82.5 93 Q90 94.8 97.5 92.6"
          fill="none"
          stroke="#472B24"
          strokeWidth="2"
          strokeLinecap="round"
        />
      );
  }
}

function FacialHair({ style, color }: { style: FacialHairStyle; color: string }) {
  switch (style) {
    case 'light-stubble':
      return (
        <path
          d="M67 85 Q69 107 90 109 Q111 107 113 85 Q106 96 90 98 Q74 96 67 85 Z"
          fill={color}
          fillOpacity="0.22"
        />
      );
    case 'heavy-stubble':
      return (
        <path
          d="M66 83 Q67 108 90 110 Q113 108 114 83 Q106 95 90 97 Q74 95 66 83 Z"
          fill={color}
          fillOpacity="0.42"
        />
      );
    case 'mustache':
      return (
        <path
          d="M79 89.5 Q85 85 90 88 Q95 85 101 89.5 Q95 91.5 90 89.8 Q85 91.5 79 89.5 Z"
          fill={color}
        />
      );
    case 'goatee':
      return (
        <g fill={color}>
          <path d="M80 89.5 Q85 85.5 90 88 Q95 85.5 100 89.5 Q95 91 90 89.5 Q85 91 80 89.5 Z" />
          <path d="M82 97 Q90 95 98 97 Q97 108 90 109 Q83 108 82 97 Z" />
        </g>
      );
    case 'trimmed-beard':
      return (
        <path
          d="M66 80 L70 84 Q74 99 90 99 Q106 99 110 84 L114 80 Q114 107 90 111 Q66 107 66 80 Z"
          fill={color}
          fillOpacity="0.82"
          stroke="#0F172A"
          strokeWidth="0.9"
        />
      );
    case 'full-beard':
      return (
        <g>
          <path
            d="M64 78 L69 83 Q74 96 90 96 Q106 96 111 83 L116 78 Q119 109 90 117 Q61 109 64 78 Z"
            fill={color}
            stroke="#0F172A"
            strokeWidth="1.3"
          />
          <path
            d="M80 89.5 Q85 86 90 88.2 Q95 86 100 89.5 Q95 91.2 90 90 Q85 91.2 80 89.5 Z"
            fill={shiftHex(color, -18)}
          />
        </g>
      );
    case 'chin-strap':
      return (
        <path
          d="M65 78 L69 81 Q70 103 90 106 Q110 103 111 81 L115 78 Q113 109 90 111 Q67 109 65 78 Z"
          fill={color}
          fillOpacity="0.78"
        />
      );
    case 'clean':
    default:
      return null;
  }
}

function DistinctiveMark({
  feature,
  skinShade,
}: {
  feature: DistinctiveFeature;
  skinShade: string;
}) {
  switch (feature) {
    case 'freckles':
      return (
        <g fill={skinShade} opacity="0.72">
          <circle cx="74" cy="79" r="1" />
          <circle cx="77" cy="81" r="0.9" />
          <circle cx="72" cy="82" r="0.85" />
          <circle cx="106" cy="79" r="1" />
          <circle cx="103" cy="81" r="0.9" />
          <circle cx="108" cy="82" r="0.85" />
        </g>
      );
    case 'brow-notch':
      return (
        <path d="M104.5 58 L103 65" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
      );
    case 'cheek-scar':
      return (
        <path d="M71 80 L78 86" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
      );
    case 'eye-black':
      return (
        <g fill="#0F172A" opacity="0.72">
          <rect x="72" y="75" width="9" height="2.4" rx="1.2" />
          <rect x="99" y="75" width="9" height="2.4" rx="1.2" />
        </g>
      );
    case 'chin-dimple':
      return <path d="M89.5 101 Q90 104 90.5 101" stroke={skinShade} strokeWidth="1.3" fill="none" strokeLinecap="round" />;
    case 'none':
    default:
      return null;
  }
}

function SkaterHelmet({
  primaryColor,
  secondaryColor,
  tintedVisor,
}: {
  primaryColor: string;
  secondaryColor: string;
  tintedVisor: boolean;
}) {
  return (
    <g>
      {/* Sleek modern helmet shell */}
      <path
        d="M58 64 C56 32 71 21 90 21 C109 21 124 32 122 64 L117 61 C116 48 106 43 90 43 C74 43 64 48 63 61 Z"
        fill={primaryColor}
        stroke="#0F172A"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Side ear vents */}
      <path d="M68 46 Q74 36 86 33" fill="none" stroke={secondaryColor} strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
      <path d="M112 46 Q106 36 94 33" fill="none" stroke={secondaryColor} strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
      {/* Center ridge */}
      <path d="M85 23 L95 23 L94 42 L86 42 Z" fill="#0F172A" fillOpacity="0.16" />
      {/* Chin strap */}
      <path d="M64 78 Q66 106 90 109 Q114 106 116 78" fill="none" stroke="#1E293B" strokeWidth="2.1" opacity="0.85" />
      {/* Visor */}
      <path
        d="M62 56 Q90 61 118 56 L116 72 Q90 77 64 72 Z"
        fill={tintedVisor ? '#0F172A' : '#E0F2FE'}
        fillOpacity={tintedVisor ? '0.42' : '0.26'}
        stroke={tintedVisor ? '#334155' : '#94A3B8'}
        strokeWidth="1.1"
      />
      <path d="M69 60 L78 70" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.45" />
    </g>
  );
}

function GoalieMaskOverlay({
  pattern,
  primaryColor,
  secondaryColor,
  eyeColor,
}: {
  pattern: GoalieMaskPattern;
  primaryColor: string;
  secondaryColor: string;
  eyeColor: string;
}) {
  const accentStripe = secondaryColor === '#E2E8F0' ? '#FFFFFF' : secondaryColor;

  return (
    <g>
      {/* Mask outer shell */}
      <path
        d="M57 62 C55 31 70 21 90 21 C110 21 125 31 123 62 L119 95 Q113 113 90 118 Q67 113 61 95 Z"
        fill="#F8FAFC"
        stroke="#0F172A"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Custom club paint patterns */}
      {pattern === 'chevron' ? (
        <g>
          <path d="M62 46 L90 26 L118 46 L113 55 L90 38 L67 55 Z" fill={primaryColor} />
          <path d="M62 94 L90 114 L118 94 L116 102 L90 118 L64 102 Z" fill={primaryColor} />
        </g>
      ) : pattern === 'twin-stripe' ? (
        <g>
          <rect x="83" y="21" width="5.5" height="32" fill={primaryColor} />
          <rect x="91.5" y="21" width="5.5" height="32" fill={accentStripe} />
          <path d="M60 76 L71 84 L68 103 L61 94 Z" fill={primaryColor} />
          <path d="M120 76 L109 84 L112 103 L119 94 Z" fill={primaryColor} />
        </g>
      ) : pattern === 'diagonal-wing' ? (
        <g>
          <path d="M58 55 L92 22 L106 24 L61 65 Z" fill={primaryColor} />
          <path d="M122 55 L88 22 L74 24 L119 65 Z" fill={primaryColor} opacity="0.28" />
          <path d="M65 100 L90 116 L115 100 L111 94 L90 108 L69 94 Z" fill={primaryColor} />
        </g>
      ) : pattern === 'split-crest' ? (
        <g>
          <path d="M90 21 C110 21 125 31 123 62 L119 95 Q113 113 90 118 Z" fill={primaryColor} />
          <path d="M88 21 L92 21 L92 118 L88 118 Z" fill={accentStripe} />
        </g>
      ) : pattern === 'apex-bolt' ? (
        <g>
          <path d="M77 24 L94 24 L86 43 L99 43 L76 58 L83 41 L71 41 Z" fill={primaryColor} />
          <path d="M61 88 L78 96 L90 116 L66 105 Z" fill={primaryColor} />
          <path d="M119 88 L102 96 L90 116 L114 105 Z" fill={primaryColor} opacity="0.6" />
        </g>
      ) : (
        <g>
          <path d="M60 44 Q90 26 120 44 L118 54 Q90 39 62 54 Z" fill={primaryColor} />
          <path d="M60 88 Q90 105 120 88 L118 99 Q90 118 62 99 Z" fill={primaryColor} />
          <circle cx="90" cy="37" r="4" fill={accentStripe} />
        </g>
      )}

      {/* Dark eye window opening */}
      <path
        d="M65 59 Q90 54 115 59 L114 82 Q90 92 66 82 Z"
        fill="#0F172A"
        stroke="#0F172A"
        strokeWidth="1.4"
      />

      {/* Goalie eyes peeking through the mask */}
      <ellipse cx="78" cy="69" rx="4.4" ry="2.9" fill="#FFFFFF" />
      <circle cx="78.5" cy="69.2" r="2.1" fill={eyeColor} />
      <circle cx="79.2" cy="68.3" r="0.8" fill="#FFFFFF" />
      <ellipse cx="102" cy="69" rx="4.4" ry="2.9" fill="#FFFFFF" />
      <circle cx="101.5" cy="69.2" r="2.1" fill={eyeColor} />
      <circle cx="102.2" cy="68.3" r="0.8" fill="#FFFFFF" />

      {/* Minimal steel wire cage */}
      <g stroke="#CBD5E1" strokeWidth="1.35" strokeLinecap="round" fill="none">
        <line x1="90" y1="56" x2="90" y2="87" />
        <line x1="72" y1="59" x2="72" y2="83" />
        <line x1="108" y1="59" x2="108" y2="83" />
        <path d="M65 65 Q90 62 115 65" />
        <path d="M66 75 Q90 79 114 75" />
      </g>

      {/* Chin vent dots */}
      <g fill="#0F172A" opacity="0.4">
        <circle cx="84" cy="102" r="1.4" />
        <circle cx="90" cy="104" r="1.4" />
        <circle cx="96" cy="102" r="1.4" />
        <circle cx="86" cy="108" r="1.2" />
        <circle cx="94" cy="108" r="1.2" />
      </g>
    </g>
  );
}

export interface CardPortraitArtProps {
  appearance: PlayerAppearance;
  primaryColor: string;
  secondaryColor?: string;
}

export function CardPortraitArt({
  appearance,
  primaryColor,
  secondaryColor = '#E2E8F0',
}: CardPortraitArtProps) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const skinShade = shiftHex(appearance.skinTone, -24);
  const hairShade = shiftHex(appearance.hairColor, -24);
  const hairHighlight = shiftHex(appearance.hairColor, 46);
  const facePath = getFacePath(appearance.faceShape, appearance.jawWidthOffset);
  const sig = computeAppearanceSignature(appearance);

  return (
    <div
      data-testid="card-art-portrait"
      data-appearance-sig={sig}
      className="relative w-full h-full flex items-center justify-center overflow-hidden"
    >
      <svg viewBox="0 0 180 156" className="w-full h-full max-h-[156px]">
        <defs>
          <radialGradient id={`halo-${safeId}`} cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.16" />
            <stop offset="68%" stopColor={primaryColor} stopOpacity="0.04" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`jersey-${safeId}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={shiftHex(primaryColor, 14)} />
            <stop offset="100%" stopColor={shiftHex(primaryColor, -26)} />
          </linearGradient>
        </defs>

        {/* Studio ceramic halo */}
        <circle cx="90" cy="74" r="64" fill={`url(#halo-${safeId})`} />
        <circle
          cx="90"
          cy="74"
          r="56"
          fill="none"
          stroke={primaryColor}
          strokeOpacity="0.14"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* Back hair layer (behind ears/neck for long styles) */}
        {appearance.headgear !== 'goalie-mask' && appearance.headgear === 'none' ? (
          <BackHair style={appearance.hairStyle} color={appearance.hairColor} shade={hairShade} />
        ) : null}

        {/* Athletic jersey shoulders bust */}
        <path
          d="M28 156 C30 124 46 112 71 108 L109 108 C134 112 150 124 152 156 Z"
          fill={`url(#jersey-${safeId})`}
          stroke="#0F172A"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* Secondary shoulder yoke trim */}
        <path
          d="M36 131 Q54 116 74 112 L106 112 Q126 116 144 131 L142 138 Q123 125 104 121 L76 121 Q57 125 38 138 Z"
          fill={secondaryColor}
          fillOpacity="0.9"
          stroke="#0F172A"
          strokeWidth="0.9"
          strokeOpacity="0.25"
        />
        {/* V-neck jersey collar */}
        <path
          d="M72 108 L90 128 L108 108 L102 108 L90 120 L78 108 Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Neck & cast shadow */}
        <path
          d="M78 96 L78 111 Q90 119 102 111 L102 96 Z"
          fill={appearance.skinTone}
          stroke="#0F172A"
          strokeWidth="1.4"
        />
        <path d="M78 98 Q90 111 102 98 L102 105 Q90 114 78 105 Z" fill={skinShade} opacity="0.52" />

        {/* Ears & Face */}
        {appearance.headgear === 'goalie-mask' ? (
          <GoalieMaskOverlay
            pattern={appearance.goalieMaskPattern ?? 'chevron'}
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
            eyeColor={appearance.eyeColor}
          />
        ) : (
          <g>
            {/* Ears */}
            <ellipse
              cx="62"
              cy={72 + appearance.earTiltOffset}
              rx="4.8"
              ry="8.2"
              fill={appearance.skinTone}
              stroke="#0F172A"
              strokeWidth="1.4"
            />
            <ellipse
              cx="118"
              cy={72 + appearance.earTiltOffset}
              rx="4.8"
              ry="8.2"
              fill={appearance.skinTone}
              stroke="#0F172A"
              strokeWidth="1.4"
            />

            {/* Head silhouette */}
            <path d={facePath} fill={appearance.skinTone} stroke="#0F172A" strokeWidth="1.7" />
            {/* Subtle editorial cel side-shadow */}
            <path
              d="M92 34 C106 34 116 42 116 64 C116 86 106 104 92 109 C101 100 106 84 106 64 C106 47 101 38 92 34 Z"
              fill={skinShade}
              opacity="0.24"
            />

            <DistinctiveMark feature={appearance.feature} skinShade={skinShade} />
            <FacialHair style={appearance.facialHair} color={appearance.hairColor} />
            <Nose style={appearance.nose} shade={skinShade} />
            <Mouth style={appearance.mouth} />
            <Eyes shape={appearance.eyeShape} color={appearance.eyeColor} />
            <Eyebrows style={appearance.eyebrows} color={hairShade} />

            {/* Front hair or skater helmet */}
            {appearance.headgear === 'none' ? (
              <FrontHair
                style={appearance.hairStyle}
                color={appearance.hairColor}
                shade={hairShade}
                highlight={hairHighlight}
              />
            ) : (
              <SkaterHelmet
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                tintedVisor={appearance.headgear === 'helmet-tinted'}
              />
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
