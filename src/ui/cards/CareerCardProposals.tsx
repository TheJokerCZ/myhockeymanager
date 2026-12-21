import { useState } from 'react';
import { Columns2, RefreshCw } from 'lucide-react';
import type { SupportedLanguage } from '../../i18n';
import { CardJerseyArt } from './CardJerseyArt';
import { FlagBadge } from './FlagBadge';
import type { NationCode } from '../../engine';

interface SkaterSeasonRow {
  season: string;
  tm: string;
  gp: number;
  g: number;
  a: number;
  p: number;
  pm: string;
  ppp: number;
  sog: number;
  spct: string;
}

interface GoalieSeasonRow {
  season: string;
  tm: string;
  gp: number;
  w: number;
  gaa: string;
  sv: string;
  so: number;
}

interface CareerProposal {
  id: string;
  numLabel: string;
  designNameCs: string;
  designNameEn: string;
  designNoteCs: string;
  designNoteEn: string;
  variant: 'colorblock' | 'ceramic' | 'diagonal' | 'prism' | 'heritage';
  imageUrl: string;
  playerName: string;
  lastName: string;
  clubName: string;
  clubCode: string;
  clubColorPrimary: string;
  clubColorSecondary: string;
  position: string;
  positionFullCs: string;
  positionFullEn: string;
  number: number;
  ovr: number;
  nation: NationCode;
  serial: string;
  birthdate: string;
  birthplace: string;
  age: number;
  draft: string;
  shootsCs: string;
  shootsEn: string;
  height: string;
  weight: string;
  isGoalie?: boolean;
  skaterReg?: SkaterSeasonRow[];
  skaterPost?: SkaterSeasonRow[];
  goalieReg?: GoalieSeasonRow[];
  goaliePost?: GoalieSeasonRow[];
}

const CAREER_PROPOSALS: readonly CareerProposal[] = [
  {
    id: 'proposal-1',
    numLabel: '01',
    designNameCs: 'Swiss Editorial Color-Block',
    designNameEn: 'Swiss Editorial Color-Block',
    designNoteCs:
      'Přímá pocta tvé referenci: výrazné dvoubarevné bloky klubu, svislé jméno vlevo, výrazné číslo/OVR a rozdělená zadní strana s kompletními tabulkami i dresem.',
    designNoteEn:
      'Direct tribute to your reference: bold two-tone club color blocks, vertical name edge, sharp position/number + OVR, split stat tables and minimalist jersey back.',
    variant: 'colorblock',
    imageUrl: '/assets/cards/career-p1.jpg',
    playerName: 'MARKUS VALTER',
    lastName: 'VALTER',
    clubName: 'EDMONTON OILMEN',
    clubCode: 'EDM',
    clubColorPrimary: '#0B2239',
    clubColorSecondary: '#F04E23',
    position: 'C',
    positionFullCs: 'CENTR',
    positionFullEn: 'CENTER',
    number: 29,
    ovr: 93,
    nation: 'GER',
    serial: '211 / 372',
    birthdate: '14. 11. 1998',
    birthplace: 'Mnichov, GER',
    age: 27,
    draft: '2016 · 1. kolo, 4. celkově',
    shootsCs: 'Levá',
    shootsEn: 'Left',
    height: '189 cm',
    weight: '94 kg',
    skaterReg: [
      { season: '22–23', tm: 'EDM', gp: 82, g: 38, a: 54, p: 92, pm: '+14', ppp: 29, sog: 241, spct: '15.8' },
      { season: '23–24', tm: 'EDM', gp: 80, g: 47, a: 62, p: 109, pm: '+22', ppp: 36, sog: 276, spct: '17.0' },
      { season: '24–25', tm: 'EDM', gp: 78, g: 42, a: 59, p: 101, pm: '+18', ppp: 31, sog: 254, spct: '16.5' },
      { season: '25–26', tm: 'EDM', gp: 82, g: 51, a: 65, p: 116, pm: '+27', ppp: 40, sog: 289, spct: '17.6' },
    ],
    skaterPost: [
      { season: '23–24', tm: 'EDM', gp: 16, g: 9, a: 14, p: 23, pm: '+8', ppp: 9, sog: 54, spct: '16.7' },
      { season: '25–26', tm: 'EDM', gp: 21, g: 13, a: 18, p: 31, pm: '+11', ppp: 12, sog: 69, spct: '18.8' },
    ],
  },
  {
    id: 'proposal-2',
    numLabel: '02',
    designNameCs: 'Arctic Ceramic Minimal',
    designNameEn: 'Arctic Ceramic Minimal',
    designNoteCs:
      'Světlý futuristický styl sladěný s naším desktopovým UI: čistý bílý keramický rám, zarámovaná ilustrace mladé hvězdy, přehledný OVR odznak a vzdušné tabulky statistik.',
    designNoteEn:
      'Light futuristic ceramic slab matching our desktop UI: airy framed rookie artwork, clean Space Grotesk OVR badge, crisp light stat tables and minimalist jersey.',
    variant: 'ceramic',
    imageUrl: '/assets/cards/career-p2.jpg',
    playerName: 'LUKÁŠ VRÁNA',
    lastName: 'VRÁNA',
    clubName: 'KINGSTON ROYALS',
    clubCode: 'KIN',
    clubColorPrimary: '#2563EB',
    clubColorSecondary: '#DBEAFE',
    position: 'RW',
    positionFullCs: 'PRAVÉ KŘÍDLO',
    positionFullEn: 'RIGHT WING',
    number: 88,
    ovr: 84,
    nation: 'CZE',
    serial: '088 / 250',
    birthdate: '03. 04. 2008',
    birthplace: 'Plzeň, CZE',
    age: 18,
    draft: '2026 · 1. kolo, 7. celkově',
    shootsCs: 'Levá',
    shootsEn: 'Left',
    height: '184 cm',
    weight: '82 kg',
    skaterReg: [
      { season: 'J1 U20', tm: 'KIN', gp: 40, g: 28, a: 23, p: 51, pm: '+19', ppp: 14, sog: 148, spct: '18.9' },
      { season: '26–27', tm: 'PRV', gp: 68, g: 31, a: 29, p: 60, pm: '+12', ppp: 16, sog: 196, spct: '15.8' },
      { season: '27–28', tm: 'BOS', gp: 79, g: 34, a: 32, p: 66, pm: '+9', ppp: 19, sog: 224, spct: '15.2' },
      { season: '28–29', tm: 'BOS', gp: 82, g: 43, a: 39, p: 82, pm: '+21', ppp: 24, sog: 263, spct: '16.3' },
    ],
    skaterPost: [
      { season: 'J1 PO', tm: 'KIN', gp: 11, g: 9, a: 7, p: 16, pm: '+7', ppp: 5, sog: 42, spct: '21.4' },
      { season: '28–29', tm: 'BOS', gp: 14, g: 8, a: 6, p: 14, pm: '+5', ppp: 4, sog: 47, spct: '17.0' },
    ],
  },
  {
    id: 'proposal-3',
    numLabel: '03',
    designNameCs: 'Kinetic Diagonal Poster',
    designNameEn: 'Kinetic Diagonal Poster',
    designNoteCs:
      'Dynamický diagonální střih v klubových barvách s velkým průsvitným číslem dresu za ilustrací obránce. Sportovní magazínový vzhled s vysokou čitelností.',
    designNoteEn:
      'Dynamic diagonal slash in club teal & gold with an oversized ghosted number behind the Nordic defenseman. Sharp sports-editorial readability.',
    variant: 'diagonal',
    imageUrl: '/assets/cards/career-p3.jpg',
    playerName: 'ANTON LINDQVIST',
    lastName: 'LINDQVIST',
    clubName: 'SEATTLE SOUND',
    clubCode: 'SEA',
    clubColorPrimary: '#0D9488',
    clubColorSecondary: '#D97706',
    position: 'LD',
    positionFullCs: 'LEVÝ OBRÁNCE',
    positionFullEn: 'LEFT DEFENSE',
    number: 4,
    ovr: 88,
    nation: 'SWE',
    serial: '044 / 199',
    birthdate: '19. 02. 2004',
    birthplace: 'Göteborg, SWE',
    age: 22,
    draft: '2022 · 1. kolo, 5. celkově',
    shootsCs: 'Levá',
    shootsEn: 'Left',
    height: '186 cm',
    weight: '85 kg',
    skaterReg: [
      { season: '22–23', tm: 'SEA', gp: 72, g: 7, a: 31, p: 38, pm: '+6', ppp: 12, sog: 142, spct: '4.9' },
      { season: '23–24', tm: 'SEA', gp: 81, g: 12, a: 44, p: 56, pm: '+15', ppp: 21, sog: 185, spct: '6.5' },
      { season: '24–25', tm: 'SEA', gp: 79, g: 15, a: 49, p: 64, pm: '+19', ppp: 24, sog: 204, spct: '7.4' },
      { season: '25–26', tm: 'SEA', gp: 82, g: 18, a: 55, p: 73, pm: '+25', ppp: 28, sog: 221, spct: '8.1' },
    ],
    skaterPost: [
      { season: '24–25', tm: 'SEA', gp: 12, g: 3, a: 9, p: 12, pm: '+5', ppp: 5, sog: 34, spct: '8.8' },
      { season: '25–26', tm: 'SEA', gp: 18, g: 5, a: 14, p: 19, pm: '+9', ppp: 8, sog: 52, spct: '9.6' },
    ],
  },
  {
    id: 'proposal-4',
    numLabel: '04',
    designNameCs: 'Championship Prism Edition',
    designNameEn: 'Championship Prism Edition',
    designNoteCs:
      'Limitovaná sběratelská karta v jemném křemenném / karmínovém provedení s perleťovým odleskem. Ideální pro edice Playoff Hero a vítěze poháru v Trenérském albu.',
    designNoteEn:
      'Limited collector edition in alabaster rose-quartz & crimson with subtle pearl sheen. Built for Playoff Hero and Cup Champion milestones.',
    variant: 'prism',
    imageUrl: '/assets/cards/career-p4.jpg',
    playerName: 'MASON BRIGGS',
    lastName: 'BRIGGS',
    clubName: 'NEW JERSEY DEMONS',
    clubCode: 'NJD',
    clubColorPrimary: '#E11D48',
    clubColorSecondary: '#0F172A',
    position: 'LW',
    positionFullCs: 'LEVÉ KŘÍDLO',
    positionFullEn: 'LEFT WING',
    number: 24,
    ovr: 86,
    nation: 'USA',
    serial: '007 / 099',
    birthdate: '08. 08. 2001',
    birthplace: 'Detroit, USA',
    age: 24,
    draft: '2019 · 2. kolo, 38. celkově',
    shootsCs: 'Pravá',
    shootsEn: 'Right',
    height: '192 cm',
    weight: '98 kg',
    skaterReg: [
      { season: '22–23', tm: 'NJD', gp: 76, g: 22, a: 21, p: 43, pm: '+9', ppp: 10, sog: 189, spct: '11.6' },
      { season: '23–24', tm: 'NJD', gp: 82, g: 29, a: 25, p: 54, pm: '+14', ppp: 13, sog: 214, spct: '13.6' },
      { season: '24–25', tm: 'NJD', gp: 77, g: 31, a: 28, p: 59, pm: '+17', ppp: 15, sog: 222, spct: '14.0' },
      { season: '25–26', tm: 'NJD', gp: 81, g: 36, a: 33, p: 69, pm: '+23', ppp: 18, sog: 248, spct: '14.5' },
    ],
    skaterPost: [
      { season: '24–25', tm: 'NJD', gp: 15, g: 7, a: 6, p: 13, pm: '+6', ppp: 4, sog: 44, spct: '15.9' },
      { season: '25–26', tm: 'NJD', gp: 22, g: 12, a: 9, p: 21, pm: '+10', ppp: 6, sog: 63, spct: '19.0' },
    ],
  },
  {
    id: 'proposal-5',
    numLabel: '05',
    designNameCs: 'National Heritage (Brankář)',
    designNameEn: 'National Heritage (Goalie)',
    designNoteCs:
      'Reprezentační karta pro Mistrovství světa a Turnaj špiček. Čistý bílý základ s jemnými národními pruhy a brankářskou tabulkou statistik (GP, W, GAA, SV%, SO).',
    designNoteEn:
      'National Team edition for World Championships and Best-on-Best tournaments. Crisp white base with geometric national ribbons and goalie career stat lines.',
    variant: 'heritage',
    imageUrl: '/assets/cards/career-p5.jpg',
    playerName: 'TOMÁŠ KOVÁŘ',
    lastName: 'KOVÁŘ',
    clubName: 'ČESKÁ REPUBLIKA',
    clubCode: 'CZE',
    clubColorPrimary: '#1D4ED8',
    clubColorSecondary: '#DC2626',
    position: 'G',
    positionFullCs: 'BRANKÁŘ',
    positionFullEn: 'GOALIE',
    number: 1,
    ovr: 90,
    nation: 'CZE',
    serial: '001 / 150',
    birthdate: '22. 06. 2001',
    birthplace: 'Brno, CZE',
    age: 24,
    draft: '2019 · 3. kolo, 71. celkově',
    shootsCs: 'Levá',
    shootsEn: 'Left',
    height: '188 cm',
    weight: '85 kg',
    isGoalie: true,
    goalieReg: [
      { season: '22–23', tm: 'NJD', gp: 34, w: 19, gaa: '2.61', sv: '91.4%', so: 2 },
      { season: '23–24', tm: 'NJD', gp: 48, w: 28, gaa: '2.38', sv: '92.1%', so: 4 },
      { season: '24–25', tm: 'NJD', gp: 55, w: 34, gaa: '2.19', sv: '92.7%', so: 5 },
      { season: '25–26', tm: 'NJD', gp: 58, w: 37, gaa: '2.04', sv: '93.2%', so: 7 },
    ],
    goaliePost: [
      { season: '25 MS', tm: 'CZE', gp: 9, w: 7, gaa: '1.78', sv: '93.8%', so: 2 },
      { season: '26 PO', tm: 'NJD', gp: 16, w: 10, gaa: '2.11', sv: '92.9%', so: 2 },
    ],
  },
];

function ClubEmblem({
  code,
  primary,
  secondary,
}: {
  code: string;
  primary: string;
  secondary: string;
}) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="w-8 h-8 shrink-0 drop-shadow-xs">
      <polygon
        points="20,2 36,10 34,29 20,38 6,29 4,10"
        fill={primary}
        stroke={secondary}
        strokeWidth="2.4"
      />
      <text
        x="20"
        y="24"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="10"
        fontWeight="700"
        letterSpacing="0.5"
        fontFamily="Space Grotesk, sans-serif"
      >
        {code}
      </text>
    </svg>
  );
}

function CareerCardFront({
  proposal,
  language,
}: {
  proposal: CareerProposal;
  language: SupportedLanguage;
}) {
  const { variant } = proposal;

  if (variant === 'colorblock') {
    return (
      <div
        className="w-[300px] h-[420px] rounded-[6px] overflow-hidden shadow-xl flex flex-col shrink-0 select-none"
        style={{ backgroundColor: proposal.clubColorSecondary }}
      >
        {/* Deep Navy Top Header Band */}
        <div
          className="px-4 py-3 flex items-center justify-between text-white"
          style={{ backgroundColor: proposal.clubColorPrimary }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <ClubEmblem
              code={proposal.clubCode}
              primary={proposal.clubColorSecondary}
              secondary="#FFFFFF"
            />
            <div className="min-w-0">
              <div className="font-display font-bold text-[11px] leading-tight tracking-wide truncate">
                {proposal.clubName}
              </div>
              <div className="mt-0.5 inline-flex items-center gap-1.5 text-[10px] font-mono-num text-white/80">
                <span>OVR</span>
                <span className="px-1.5 py-0 rounded bg-white/15 font-bold text-white">
                  {proposal.ovr}
                </span>
              </div>
            </div>
          </div>

          <div className="text-right leading-none">
            <div className="font-mono-num text-[9px] text-white/70 uppercase tracking-wider">
              {proposal.position} · #
            </div>
            <div className="font-display font-bold text-[28px] tracking-tight text-white">
              {proposal.number}
            </div>
          </div>
        </div>

        {/* Lower Split: Vertical Name Strip + Full-Bleed Action Art */}
        <div className="flex-1 flex min-h-0 p-2.5 gap-2.5">
          <div className="w-8 flex items-end justify-center pb-2 shrink-0">
            <span
              className="font-display font-bold text-[20px] tracking-wider text-white whitespace-nowrap uppercase"
              style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
            >
              {proposal.playerName}
            </span>
          </div>
          <div className="flex-1 rounded-[4px] overflow-hidden bg-white shadow-inner relative">
            <img
              src={proposal.imageUrl}
              alt={proposal.playerName}
              className="w-full h-full object-cover object-top"
            />
            <span
              className="absolute bottom-2 right-2 px-2 py-0.5 rounded-[3px] font-mono-num text-[10px] font-semibold text-white"
              style={{ backgroundColor: proposal.clubColorPrimary }}
            >
              {proposal.serial}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'ceramic') {
    return (
      <div className="w-[300px] h-[420px] rounded-[18px] overflow-hidden bg-white border border-slate-200 shadow-xl p-3.5 flex flex-col justify-between shrink-0 select-none">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <ClubEmblem
              code={proposal.clubCode}
              primary={proposal.clubColorPrimary}
              secondary={proposal.clubColorSecondary}
            />
            <div>
              <div className="font-display font-bold text-xs text-[#0F172A] leading-tight">
                {proposal.clubName}
              </div>
              <div className="flex items-center gap-1 mt-0.5 text-[10px] font-mono-num text-[#64748B]">
                <FlagBadge nation={proposal.nation} />
                <span>
                  {proposal.position} · #{proposal.number}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-display font-bold text-[34px] leading-none text-[#0F172A]">
              {proposal.ovr}
            </div>
            <div className="font-mono-num text-[9px] text-[#64748B] uppercase tracking-wider">
              OVR
            </div>
          </div>
        </div>

        <div className="flex-1 my-2.5 rounded-xl overflow-hidden border border-slate-200/80 bg-[#F8FAFC] relative">
          <img
            src={proposal.imageUrl}
            alt={proposal.playerName}
            className="w-full h-full object-cover object-top"
          />
          <span
            className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9.5px] font-semibold bg-white/90 border border-slate-200"
            style={{ color: proposal.clubColorPrimary }}
          >
            {language === 'cs' ? 'Kariérní karta' : 'Career Slab'}
          </span>
        </div>

        <div className="flex items-end justify-between">
          <div>
            <div className="font-display font-bold text-[19px] leading-none text-[#0F172A]">
              {proposal.playerName}
            </div>
            <div className="text-[10.5px] text-[#64748B] font-mono-num mt-1">
              {language === 'cs' ? proposal.positionFullCs : proposal.positionFullEn} ·{' '}
              {proposal.age} {language === 'cs' ? 'let' : 'yrs'}
            </div>
          </div>
          <span className="font-mono-num text-[10px] text-[#94A3B8]">{proposal.serial}</span>
        </div>
      </div>
    );
  }

  if (variant === 'diagonal') {
    return (
      <div className="w-[300px] h-[420px] rounded-[14px] overflow-hidden bg-[#F8FAFC] border border-slate-200 shadow-xl relative flex flex-col justify-between p-4 shrink-0 select-none">
        {/* Diagonal Club Slash Background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(128deg, ${proposal.clubColorPrimary} 0%, ${proposal.clubColorPrimary} 34%, ${proposal.clubColorSecondary} 34%, ${proposal.clubColorSecondary} 37.5%, transparent 37.5%)`,
          }}
        />
        <span
          aria-hidden="true"
          className="absolute right-3 top-14 font-display font-bold text-[96px] leading-none pointer-events-none select-none"
          style={{ color: '#0F172A', opacity: 0.06 }}
        >
          {proposal.number}
        </span>

        <div className="relative z-10 flex items-start justify-between">
          <div className="flex items-center gap-2 text-white">
            <ClubEmblem
              code={proposal.clubCode}
              primary={proposal.clubColorSecondary}
              secondary="#FFFFFF"
            />
            <div className="font-display font-bold text-xs tracking-wide drop-shadow-xs">
              {proposal.clubCode}
            </div>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 shadow-xs text-center leading-none">
            <div className="font-display font-bold text-2xl text-[#0F172A]">{proposal.ovr}</div>
            <div className="font-mono-num text-[8.5px] text-[#64748B]">OVR</div>
          </div>
        </div>

        <div className="relative z-10 flex-1 my-2.5 rounded-xl overflow-hidden shadow-md border-2 border-white">
          <img
            src={proposal.imageUrl}
            alt={proposal.playerName}
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="relative z-10 flex items-end justify-between bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-slate-200/80">
          <div>
            <div className="font-display font-bold text-[17px] text-[#0F172A] leading-none">
              {proposal.playerName}
            </div>
            <div className="text-[10px] font-mono-num text-[#475569] mt-1">
              {proposal.position} · #{proposal.number} · {proposal.clubName}
            </div>
          </div>
          <FlagBadge nation={proposal.nation} />
        </div>
      </div>
    );
  }

  if (variant === 'prism') {
    return (
      <div
        className="w-[300px] h-[420px] rounded-[18px] overflow-hidden shadow-xl relative flex flex-col justify-between p-3.5 shrink-0 select-none"
        style={{
          background: 'linear-gradient(148deg, #FFF1F2 0%, #FFFFFF 48%, #FFE4E6 100%)',
          border: '1px solid rgba(225, 29, 72, 0.30)',
        }}
      >
        <div className="hero-sheen" />
        <div className="relative z-10 flex items-center justify-between">
          <span className="px-2.5 py-0.5 rounded-full bg-[#E11D48] text-white text-[10px] font-semibold tracking-wide">
            Playoff Hero
          </span>
          <span className="font-mono-num text-[10px] font-semibold text-[#BE123C]">
            {proposal.serial}
          </span>
        </div>

        <div className="relative z-10 flex-1 my-2 rounded-xl overflow-hidden border border-rose-200/80 shadow-inner bg-white">
          <img
            src={proposal.imageUrl}
            alt={proposal.playerName}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute bottom-2 left-2 w-12 h-12 rounded-xl bg-[#0F172A] text-white flex flex-col items-center justify-center shadow-md leading-none">
            <span className="font-display font-bold text-xl">{proposal.ovr}</span>
            <span className="font-mono-num text-[8px] text-rose-300">OVR</span>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <div className="font-display font-bold text-[19px] text-[#0F172A] leading-tight truncate">
              {proposal.playerName}
            </div>
            <div className="text-[10.5px] font-mono-num text-[#64748B]">
              {proposal.clubName} · {proposal.position} #{proposal.number}
            </div>
          </div>
          <ClubEmblem
            code={proposal.clubCode}
            primary={proposal.clubColorPrimary}
            secondary={proposal.clubColorSecondary}
          />
        </div>
      </div>
    );
  }

  // variant === 'heritage' (National Team Goalie)
  return (
    <div className="w-[300px] h-[420px] rounded-[16px] overflow-hidden bg-white border border-slate-200 shadow-xl flex flex-col shrink-0 select-none">
      {/* Top National Ribbon Bar */}
      <div className="h-2 w-full flex">
        <div className="flex-1 bg-[#1D4ED8]" />
        <div className="flex-1 bg-white" />
        <div className="flex-1 bg-[#DC2626]" />
      </div>

      <div className="flex-1 p-3.5 flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <FlagBadge nation={proposal.nation} className="w-6 h-4" />
            <div>
              <div className="font-display font-bold text-xs text-[#0F172A] leading-none">
                {proposal.clubName}
              </div>
              <div className="text-[10px] font-mono-num text-[#64748B] mt-0.5">
                National Crest · #{proposal.number}
              </div>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-lg bg-[#EFF6FF] border border-blue-200 font-display font-bold text-2xl text-[#1D4ED8] leading-none">
            {proposal.ovr}
          </span>
        </div>

        <div className="flex-1 my-2.5 rounded-xl overflow-hidden border border-slate-200 bg-[#F8FAFC]">
          <img
            src={proposal.imageUrl}
            alt={proposal.playerName}
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200">
          <div>
            <div className="font-display font-bold text-[19px] text-[#0F172A] leading-none">
              {proposal.playerName}
            </div>
            <div className="text-[10px] font-mono-num text-[#64748B] mt-1">
              {language === 'cs' ? proposal.positionFullCs : proposal.positionFullEn} ·{' '}
              {proposal.serial}
            </div>
          </div>
          <ClubEmblem
            code={proposal.clubCode}
            primary={proposal.clubColorPrimary}
            secondary={proposal.clubColorSecondary}
          />
        </div>
      </div>

      <div className="h-1.5 w-full flex">
        <div className="flex-1 bg-[#1D4ED8]" />
        <div className="flex-1 bg-[#DC2626]" />
      </div>
    </div>
  );
}

function CareerCardBack({
  proposal,
  language,
}: {
  proposal: CareerProposal;
  language: SupportedLanguage;
}) {
  const isDarkSide = proposal.variant === 'colorblock';
  const mainBg = isDarkSide ? proposal.clubColorSecondary : '#FFFFFF';
  const sideBg = isDarkSide ? proposal.clubColorPrimary : '#F8FAFC';
  const mainText = isDarkSide ? '#FFFFFF' : '#0F172A';
  const mainMuted = isDarkSide ? 'rgba(255,255,255,0.78)' : '#64748B';
  const sideText = isDarkSide ? '#FFFFFF' : '#0F172A';
  const sideMuted = isDarkSide ? 'rgba(255,255,255,0.65)' : '#64748B';

  return (
    <div
      className="w-[300px] h-[420px] rounded-[12px] overflow-hidden shadow-xl flex flex-col border border-slate-200 shrink-0 select-none"
      style={{
        borderRadius: proposal.variant === 'colorblock' ? '6px' : '18px',
        backgroundColor: '#FFFFFF',
      }}
    >
      {/* Split Body: Left 68% Stats + Jersey, Right 32% Bio Sidebar */}
      <div className="flex-1 flex min-h-0">
        {/* Main Stats Column */}
        <div
          className="w-[69%] p-2.5 flex flex-col justify-between min-w-0"
          style={{ backgroundColor: mainBg, color: mainText }}
        >
          <div>
            <div className="font-display font-bold text-[15px] leading-tight truncate pb-1.5 border-b border-current/20">
              {proposal.playerName}
            </div>

            {/* Regular Season Multi-Year Stats */}
            <div className="mt-2">
              <div
                className="flex items-center justify-between text-[8.5px] font-mono-num uppercase font-semibold mb-1"
                style={{ color: mainMuted }}
              >
                <span>{language === 'cs' ? 'Základní část' : 'Regular season'}</span>
                <span>{language === 'cs' ? 'Posl. 4' : 'Last 4'}</span>
              </div>

              {proposal.isGoalie ? (
                <table className="w-full text-[8px] font-mono-num border-collapse">
                  <thead>
                    <tr className="border-b border-current/25 opacity-75">
                      <th className="text-left py-0.5">SEA</th>
                      <th className="text-right py-0.5">GP</th>
                      <th className="text-right py-0.5">W</th>
                      <th className="text-right py-0.5">GAA</th>
                      <th className="text-right py-0.5">SV%</th>
                      <th className="text-right py-0.5">SO</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-current/10">
                    {(proposal.goalieReg ?? []).map((r) => (
                      <tr key={r.season}>
                        <td className="py-1 font-semibold">{r.season}</td>
                        <td className="text-right">{r.gp}</td>
                        <td className="text-right">{r.w}</td>
                        <td className="text-right">{r.gaa}</td>
                        <td className="text-right font-bold">{r.sv}</td>
                        <td className="text-right">{r.so}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-[8px] font-mono-num border-collapse">
                  <thead>
                    <tr className="border-b border-current/25 opacity-75">
                      <th className="text-left py-0.5">SEA</th>
                      <th className="text-right py-0.5">GP</th>
                      <th className="text-right py-0.5">G</th>
                      <th className="text-right py-0.5">A</th>
                      <th className="text-right py-0.5">P</th>
                      <th className="text-right py-0.5">+/-</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-current/10">
                    {(proposal.skaterReg ?? []).map((r) => (
                      <tr key={r.season}>
                        <td className="py-1 font-semibold">{r.season}</td>
                        <td className="text-right">{r.gp}</td>
                        <td className="text-right">{r.g}</td>
                        <td className="text-right">{r.a}</td>
                        <td className="text-right font-bold">{r.p}</td>
                        <td className="text-right">{r.pm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Postseason Stats */}
            <div className="mt-2.5">
              <div
                className="text-[8.5px] font-mono-num uppercase font-semibold mb-1"
                style={{ color: mainMuted }}
              >
                {language === 'cs' ? 'Play-off / Turnaje' : 'Postseason'}
              </div>
              {proposal.isGoalie ? (
                <table className="w-full text-[8px] font-mono-num border-collapse">
                  <tbody className="divide-y divide-current/10">
                    {(proposal.goaliePost ?? []).map((r) => (
                      <tr key={r.season}>
                        <td className="py-0.5 font-semibold">{r.season}</td>
                        <td className="text-right">{r.gp}</td>
                        <td className="text-right">{r.w}</td>
                        <td className="text-right">{r.gaa}</td>
                        <td className="text-right font-bold">{r.sv}</td>
                        <td className="text-right">{r.so}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-[8px] font-mono-num border-collapse">
                  <tbody className="divide-y divide-current/10">
                    {(proposal.skaterPost ?? []).map((r) => (
                      <tr key={r.season}>
                        <td className="py-0.5 font-semibold">{r.season}</td>
                        <td className="text-right">{r.gp}</td>
                        <td className="text-right">{r.g}</td>
                        <td className="text-right">{r.a}</td>
                        <td className="text-right font-bold">{r.p}</td>
                        <td className="text-right">{r.pm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Minimalist Back-of-Jersey Inset (requested by user!) */}
          <div className="mt-2 rounded-lg bg-white/95 p-1.5 border border-slate-200/80 flex items-center justify-center h-[132px]">
            <CardJerseyArt
              lastName={proposal.lastName}
              jerseyNumber={proposal.number}
              primaryColor={proposal.clubColorPrimary}
              secondaryColor={proposal.clubColorSecondary}
            />
          </div>
        </div>

        {/* Right Bio Sidebar */}
        <div
          className="w-[31%] p-2.5 flex flex-col justify-between text-[9px] leading-snug"
          style={{
            backgroundColor: sideBg,
            color: sideText,
            borderLeft: isDarkSide ? 'none' : '1px solid #E2E8F0',
          }}
        >
          <div className="space-y-2.5">
            <div
              className="font-display font-bold text-[12px] tracking-wide"
              style={{ color: isDarkSide ? proposal.clubColorSecondary : proposal.clubColorPrimary }}
            >
              {language === 'cs' ? proposal.positionFullCs : proposal.positionFullEn}
            </div>

            <div className="flex items-center gap-1.5">
              <FlagBadge nation={proposal.nation} />
              <span className="font-mono-num font-semibold">{proposal.nation}</span>
            </div>

            <div>
              <div className="font-mono-num text-[7.5px] uppercase" style={{ color: sideMuted }}>
                {language === 'cs' ? 'Narození' : 'Born'}
              </div>
              <div className="font-medium mt-0.5">{proposal.birthdate}</div>
              <div style={{ color: sideMuted }}>{proposal.birthplace}</div>
            </div>

            <div>
              <div className="font-mono-num text-[7.5px] uppercase" style={{ color: sideMuted }}>
                {language === 'cs' ? 'Věk' : 'Age'}
              </div>
              <div className="font-mono-num font-semibold mt-0.5">
                {proposal.age} {language === 'cs' ? 'let' : 'yrs'}
              </div>
            </div>

            <div>
              <div className="font-mono-num text-[7.5px] uppercase" style={{ color: sideMuted }}>
                Draft
              </div>
              <div className="mt-0.5">{proposal.draft}</div>
            </div>

            <div>
              <div className="font-mono-num text-[7.5px] uppercase" style={{ color: sideMuted }}>
                {language === 'cs' ? 'Hůl' : 'Shoots'}
              </div>
              <div className="mt-0.5">
                {language === 'cs' ? proposal.shootsCs : proposal.shootsEn}
              </div>
            </div>

            <div>
              <div className="font-mono-num text-[7.5px] uppercase" style={{ color: sideMuted }}>
                {language === 'cs' ? 'Výška / Váha' : 'Size'}
              </div>
              <div className="font-mono-num mt-0.5">{proposal.height}</div>
              <div className="font-mono-num">{proposal.weight}</div>
            </div>
          </div>

          <div className="pt-2 border-t border-current/15 text-center font-mono-num">
            <div className="text-[7.5px] uppercase" style={{ color: sideMuted }}>
              OVR
            </div>
            <div className="font-display font-bold text-xl leading-none mt-0.5">
              {proposal.ovr}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Serial Footer */}
      <div className="px-3 py-1.5 bg-white border-t border-slate-200 flex items-center justify-between text-[9px] font-mono-num text-[#64748B]">
        <span>
          <strong className="text-[#0F172A]">{proposal.serial}</strong>
        </span>
        <span>HM CAREER ARCHIVE</span>
      </div>
    </div>
  );
}

interface CareerCardProposalsProps {
  language: SupportedLanguage;
}

export function CareerCardProposals({ language }: CareerCardProposalsProps) {
  const [displayMode, setDisplayMode] = useState<'pair' | 'flip'>('pair');
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});

  return (
    <section data-testid="career-proposals-section" className="space-y-6">
      <div className="surface-panel p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl text-[#0F172A]">
            {language === 'cs'
              ? 'Kariérní karty — 5 originálních návrhů (Přední + Zadní strana)'
              : 'Career Cards — 5 Original Proposals (Front + Back)'}
          </h2>
          <p className="text-xs text-[#64748B] mt-1">
            {language === 'cs'
              ? 'Po každé sezóně se automaticky doplní nový řádek statistik. Všechny ilustrace i loga jsou 100% originální a právně čisté.'
              : 'Stats append automatically after every season. All stylized illustrations and club crests are 100% original and IP-clean.'}
          </p>
        </div>

        <div className="inline-flex p-0.5 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-medium">
          <button
            type="button"
            data-testid="career-mode-pair"
            onClick={() => setDisplayMode('pair')}
            className={`px-3 py-1.5 rounded-md inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              displayMode === 'pair'
                ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" strokeWidth={1.7} />
            <span>{language === 'cs' ? 'Obě strany vedle sebe' : 'Front & Back Side-by-Side'}</span>
          </button>
          <button
            type="button"
            data-testid="career-mode-flip"
            onClick={() => setDisplayMode('flip')}
            className={`px-3 py-1.5 rounded-md inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              displayMode === 'flip'
                ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.7} />
            <span>{language === 'cs' ? '3D otočení' : '3D Flip'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {CAREER_PROPOSALS.map((proposal) => {
          const isFlipped = Boolean(flippedMap[proposal.id]);

          return (
            <div key={proposal.id} className="surface-panel p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-5 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-2.5">
                  <span
                    className="px-2 py-0.5 rounded-md font-mono-num text-xs font-semibold text-white"
                    style={{ backgroundColor: proposal.clubColorPrimary }}
                  >
                    {language === 'cs' ? `Návrh ${proposal.numLabel}` : `Option ${proposal.numLabel}`}
                  </span>
                  <h3 className="font-display font-bold text-lg text-[#0F172A]">
                    {language === 'cs' ? proposal.designNameCs : proposal.designNameEn}
                  </h3>
                </div>
                <p className="text-xs text-[#64748B] max-w-2xl">
                  {language === 'cs' ? proposal.designNoteCs : proposal.designNoteEn}
                </p>
              </div>

              {displayMode === 'pair' ? (
                <div className="flex flex-wrap items-center justify-center gap-6">
                  <div className="space-y-1.5 text-center">
                    <CareerCardFront proposal={proposal} language={language} />
                    <div className="text-[11px] font-mono-num text-[#64748B]">
                      {language === 'cs' ? 'Přední strana' : 'Front Side'}
                    </div>
                  </div>
                  <div className="space-y-1.5 text-center">
                    <CareerCardBack proposal={proposal} language={language} />
                    <div className="text-[11px] font-mono-num text-[#64748B]">
                      {language === 'cs'
                        ? 'Zadní strana · Kariérní stats + Minimal dres'
                        : 'Back Side · Career Stats + Minimal Jersey'}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div
                    className="perspective-1200 w-[300px] h-[420px]"
                    onClick={() =>
                      setFlippedMap((prev) => ({
                        ...prev,
                        [proposal.id]: !prev[proposal.id],
                      }))
                    }
                  >
                    <div
                      className={`card-tilt w-full h-full cursor-pointer ${
                        isFlipped ? 'is-flipped' : ''
                      }`}
                    >
                      <div className="card-inner">
                        <div
                          className={`card-face ${
                            isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
                          }`}
                          style={{ borderRadius: proposal.variant === 'colorblock' ? '6px' : '18px' }}
                        >
                          <CareerCardFront proposal={proposal} language={language} />
                        </div>
                        <div
                          className={`card-face card-back ${
                            isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
                          }`}
                          style={{ borderRadius: proposal.variant === 'colorblock' ? '6px' : '18px' }}
                        >
                          <CareerCardBack proposal={proposal} language={language} />
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFlippedMap((prev) => ({
                        ...prev,
                        [proposal.id]: !prev[proposal.id],
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-xs font-medium text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.7} />
                    <span>
                      {isFlipped
                        ? language === 'cs'
                          ? 'Otočit na přední stranu'
                          : 'Flip to front'
                        : language === 'cs'
                          ? 'Otočit na kariérní statistiky'
                          : 'Flip to career stats'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
