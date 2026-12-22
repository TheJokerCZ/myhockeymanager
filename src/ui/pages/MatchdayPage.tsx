import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  Megaphone,
  Pause,
  Play,
  Sliders,
  X,
} from 'lucide-react';
import { INITIAL_STANDINGS } from '../../data/fm27WorldData';
import { useGameStore } from '../../store/useGameStore';
import { usePreferencesStore } from '../../store/usePreferencesStore';
import { ClubCrest } from '../brand/ClubCrest';

interface SimDisc {
  num: number;
  name: string;
  pos: string;
  team: 'edm' | 'bos';
  bx: number;
  by: number;
  ax: number;
  ay: number;
  ph: number;
  toi: string;
  sog: number;
  xg: string;
  fo: string;
  hits: number;
  blk: number;
  rat: number;
}

const BASE_DISCS: SimDisc[] = [
  { num: 1, name: 'T. Kovář', pos: 'G', team: 'edm', bx: 68, by: 150, ax: 2, ay: 14, ph: 0.2, toi: '34:37', sog: 0, xg: '0.00', fo: '—', hits: 0, blk: 0, rat: 8.1 },
  { num: 97, name: 'C. McDairmid', pos: 'C', team: 'edm', bx: 486, by: 112, ax: 24, ay: 24, ph: 0.0, toi: '12:48', sog: 4, xg: '0.72', fo: '62%', hits: 1, blk: 0, rat: 8.4 },
  { num: 18, name: 'K. Dvořák', pos: 'LW', team: 'edm', bx: 554, by: 78, ax: 18, ay: 14, ph: 1.4, toi: '11:52', sog: 3, xg: '0.54', fo: '—', hits: 0, blk: 1, rat: 7.8 },
  { num: 89, name: 'R. Lindholm', pos: 'RW', team: 'edm', bx: 540, by: 204, ax: 20, ay: 18, ph: 2.3, toi: '12:04', sog: 2, xg: '0.31', fo: '—', hits: 3, blk: 0, rat: 7.5 },
  { num: 4, name: 'A. Lindqvist', pos: 'LD', team: 'edm', bx: 432, by: 148, ax: 14, ay: 32, ph: 3.1, toi: '14:22', sog: 2, xg: '0.18', fo: '—', hits: 0, blk: 2, rat: 7.7 },
  { num: 30, name: 'N. Halvorsen', pos: 'G', team: 'bos', bx: 612, by: 150, ax: 2, ay: 16, ph: 1.1, toi: '34:37', sog: 0, xg: '0.00', fo: '—', hits: 0, blk: 0, rat: 7.1 },
  { num: 73, name: 'C. McCall', pos: 'RD', team: 'bos', bx: 562, by: 132, ax: 14, ay: 18, ph: 0.7, toi: '15:10', sog: 1, xg: '0.09', fo: '—', hits: 3, blk: 3, rat: 6.7 },
  { num: 25, name: 'B. Callahan', pos: 'LD', team: 'bos', bx: 564, by: 176, ax: 12, ay: 16, ph: 2.2, toi: '13:45', sog: 0, xg: '0.02', fo: '—', hits: 2, blk: 2, rat: 6.9 },
  { num: 37, name: 'P. Berglund', pos: 'C', team: 'bos', bx: 492, by: 168, ax: 16, ay: 22, ph: 1.8, toi: '11:30', sog: 2, xg: '0.24', fo: '48%', hits: 1, blk: 1, rat: 6.8 },
];

const EXTRA_ATTACKER: SimDisc = {
  num: 98,
  name: 'J. Král',
  pos: 'EX',
  team: 'edm',
  bx: 525,
  by: 148,
  ax: 15,
  ay: 18,
  ph: 4.0,
  toi: '09:12',
  sog: 2,
  xg: '0.28',
  fo: '—',
  hits: 1,
  blk: 0,
  rat: 7.4,
};

interface BenchUnit {
  id: string;
  label: string;
  rat: number;
  energy: number;
  onIce: boolean;
}

const INITIAL_BENCH: BenchUnit[] = [
  { id: 'L1', label: '1. útok', rat: 8.1, energy: 68, onIce: true },
  { id: 'L2', label: '2. útok', rat: 7.2, energy: 94, onIce: false },
  { id: 'L3', label: '3. útok', rat: 6.9, energy: 98, onIce: false },
  { id: 'L4', label: '4. útok', rat: 6.8, energy: 100, onIce: false },
  { id: 'D1', label: '1. obrana', rat: 7.5, energy: 72, onIce: true },
  { id: 'D2', label: '2. obrana', rat: 7.1, energy: 96, onIce: false },
  { id: 'D3', label: '3. obrana', rat: 6.8, energy: 100, onIce: false },
  { id: 'G1', label: 'Brankář 1', rat: 8.1, energy: 92, onIce: true },
];

export function MatchdayPage() {
  const { matchTab, setMatchTab, navigate, showToast } = useGameStore();
  const { language } = usePreferencesStore();
  const isCs = language === 'cs';

  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [animT, setAnimT] = useState(0);
  const [goaliePulled, setGoaliePulled] = useState(false);
  const [forecheck, setForecheck] = useState('2-1-2 Aktivní');
  const [openPopover, setOpenPopover] = useState<'forecheck' | 'shout' | null>(null);
  const [leftSideTab, setLeftSideTab] = useState<'stats' | 'table'>('stats');
  const [timeoutUsed, setTimeoutUsed] = useState(false);
  const [bench, setBench] = useState<BenchUnit[]>(INITIAL_BENCH);
  const [queuedUnit, setQueuedUnit] = useState<string | null>(null);
  const [selectedDisc, setSelectedDisc] = useState<SimDisc | null>(null);
  const [talkDone, setTalkDone] = useState<string | null>(null);

  useEffect(() => {
    if (!playing || matchTab !== 'live') return;
    const id = window.setInterval(() => {
      setAnimT((t) => t + 0.08 * speed);
    }, 60);
    return () => window.clearInterval(id);
  }, [playing, speed, matchTab]);

  // TAB 2: INTERMISSION
  if (matchTab === 'intermission') {
    return (
      <div className="p-3 max-w-[1760px] mx-auto space-y-3">
        <div
          className="fm-panel px-6 py-5 flex flex-wrap items-center justify-between gap-4"
          style={{ background: 'linear-gradient(90deg, rgba(224,90,43,0.42) 0%, #171b24 44%, #171b24 56%, rgba(217,155,38,0.38) 100%)' }}
        >
          <div className="flex items-center gap-3.5">
            <ClubCrest clubId="oilmen" size={56} />
            <div>
              <div className="font-fm-display text-3xl font-bold text-white leading-none">Edmonton Oilmen</div>
              <div className="text-[11.5px] text-slate-300 mt-1">{isCs ? 'Domácí tým' : 'Home Team'}</div>
            </div>
          </div>
          <div className="text-center">
            <div className="text-[10.5px] text-slate-300 uppercase tracking-wider">{isCs ? 'Přestávka po 2. třetině' : '2nd Intermission'}</div>
            <div className="font-fm-display text-5xl font-bold text-white leading-none my-1">2 - 1</div>
            <div className="text-[11px] text-[#9aa2b1]">SOG 21 : 16 · xG 2.14 : 1.42</div>
          </div>
          <div className="flex items-center gap-3.5 text-right">
            <div>
              <div className="font-fm-display text-3xl font-bold text-white leading-none">Boston Grizzlies</div>
              <div className="text-[11.5px] text-slate-300 mt-1">{isCs ? 'Hosté' : 'Away'}</div>
            </div>
            <ClubCrest clubId="grizzlies" size={56} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="fm-panel p-4 space-y-3">
            <div className="fm-panel-title">{isCs ? 'Srovnání statistik' : 'Stats Comparison'}</div>
            {[
              [isCs ? 'Střely (SOG)' : 'Shots', '21', '16', 57],
              ['xG', '2.14', '1.42', 60],
              [isCs ? 'Vhazování' : 'Faceoffs', '56%', '44%', 56],
              [isCs ? 'Hity' : 'Hits', '14', '19', 42],
              [isCs ? 'Bloky' : 'Blocks', '9', '12', 43],
            ].map(([lbl, l, r, pct]) => (
              <div key={lbl as string} className="text-[11.5px]">
                <div className="flex justify-between mb-1">
                  <span className="font-mono-num font-bold text-white">{l as string}</span>
                  <span className="text-[10.5px] text-[#9aa2b1]">{lbl as string}</span>
                  <span className="font-mono-num font-bold text-[#d6dce6]">{r as string}</span>
                </div>
                <div className="grid h-1.5 gap-0.5" style={{ gridTemplateColumns: `${pct}% 1fr` }}>
                  <div className="bg-[#e05a2b] rounded-sm" />
                  <div className="bg-[#d99b26] rounded-sm" />
                </div>
              </div>
            ))}
          </div>

          <div className="fm-panel p-4 flex flex-col justify-between">
            <div className="fm-panel-title">xG Graph Story</div>
            <svg viewBox="0 0 320 150" className="w-full my-2 bg-[#101319] rounded border border-white/10">
              <line x1="28" y1="130" x2="305" y2="130" stroke="rgba(255,255,255,0.12)" />
              <line x1="120" y1="15" x2="120" y2="130" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
              <line x1="212" y1="15" x2="212" y2="130" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
              <polyline points="28,130 60,122 60,104 95,100 120,84 150,76 150,55 182,48 212,38" fill="none" stroke="#e05a2b" strokeWidth="2.4" />
              <polyline points="28,130 70,126 110,115 120,110 155,100 175,86 212,72" fill="none" stroke="#d99b26" strokeWidth="2.4" />
              <circle cx="60" cy="104" r="3.5" fill="#fff" />
              <circle cx="150" cy="55" r="3.5" fill="#fff" />
              <circle cx="175" cy="86" r="3.5" fill="#facc15" />
            </svg>
            <div className="text-[11.5px] text-[#9aa2b1]">
              {isCs ? 'Podle kvality střeleckých příležitostí kontroluje Edmonton průběh utkání.' : 'Edmonton holds a deserved lead on expected goals.'}
            </div>
          </div>

          <div className="fm-panel p-4 flex flex-col gap-2">
            <div className="fm-panel-title">{isCs ? 'Promluva v kabině' : 'Team Talk'}</div>
            {talkDone ? (
              <div className="p-3 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-xs">
                {talkDone}
              </div>
            ) : (
              <>
                <button type="button" className="btn-flat h-auto py-2 justify-start text-left" onClick={() => setTalkDone(isCs ? 'Kabina reagovala motivovaně — pochvala nasazení.' : 'Motivated response.')}>
                  <span><strong className="block text-emerald-400">{isCs ? 'Pochválit nasazení' : 'Praise Effort'}</strong><span className="text-[10.5px] text-[#9aa2b1]">{isCs ? 'Udržet tempo do 3. třetiny.' : 'Keep the tempo.'}</span></span>
                </button>
                <button type="button" className="btn-flat h-auto py-2 justify-start text-left" onClick={() => setTalkDone(isCs ? 'Tým zpřísnil obranu modré čáry a disciplínu.' : 'Focus tightened.')}>
                  <span><strong className="block text-sky-400">{isCs ? 'Zdůraznit disciplínu' : 'Demand Discipline'}</strong><span className="text-[10.5px] text-[#9aa2b1]">{isCs ? 'Žádné zbytečné fauly.' : 'Stay out of the box.'}</span></span>
                </button>
                <button type="button" className="btn-flat h-auto py-2 justify-start text-left" onClick={() => setTalkDone(isCs ? 'Vyšší tlak v forecheckingu pro 3. třetinu.' : 'Aggressive push.')}>
                  <span><strong className="block text-amber-400">{isCs ? 'Požadovat třetí gól' : 'Push for Goal #3'}</strong><span className="text-[10.5px] text-[#9aa2b1]">{isCs ? 'Rozhodnout duel aktivně.' : 'Put the game away.'}</span></span>
                </button>
              </>
            )}
            <button type="button" className="btn-cta-platinum mt-auto" onClick={() => setMatchTab('live')}>
              {isCs ? 'Zahájit 3. třetinu' : 'Start 3rd Period'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // TAB 3: POST-MATCH SUMMARY (185223.png)
  if (matchTab === 'postmatch') {
    return (
      <div className="p-3 max-w-[1760px] mx-auto space-y-3">
        <div
          className="fm-panel px-6 py-5 flex flex-wrap items-center justify-between gap-4"
          style={{ background: 'linear-gradient(90deg, rgba(224,90,43,0.42) 0%, #171b24 44%, #171b24 56%, rgba(217,155,38,0.38) 100%)' }}
        >
          <div className="flex items-center gap-3"><ClubCrest clubId="oilmen" size={50} /><span className="font-fm-display text-3xl font-bold text-white">Edmonton Oilmen</span></div>
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wider text-emerald-300">{isCs ? 'Konečný výsledek' : 'Final Score'}</div>
            <div className="font-fm-display text-5xl font-bold text-white">4 - 1</div>
          </div>
          <div className="flex items-center gap-3"><span className="font-fm-display text-3xl font-bold text-white">Boston Grizzlies</span><ClubCrest clubId="grizzlies" size={50} /></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-3">
          <div className="fm-panel overflow-x-auto">
            <div className="fm-panel-header"><span className="fm-panel-title">Boxscore — Edmonton Oilmen</span></div>
            <table className="fm-table">
              <thead><tr><th>{isCs ? 'Hráč' : 'Player'}</th><th className="num">G</th><th className="num">A</th><th className="num">SOG</th><th className="num">TOI</th><th className="num">{isCs ? 'Známka' : 'Rat'}</th></tr></thead>
              <tbody>
                {[
                  ['#97 C. McDairmid', 2, 1, 6, '21:14', 9.2],
                  ['#18 K. Dvořák', 1, 2, 5, '19:48', 8.6],
                  ['#4 A. Lindqvist', 1, 0, 3, '23:55', 8.1],
                  ['#89 R. Lindholm', 0, 1, 2, '18:02', 7.4],
                  ['#1 T. Kovář (G)', 0, 0, 0, '60:00', 8.4],
                ].map(([nm, g, a, sog, toi, rat]) => (
                  <tr key={nm as string}>
                    <td className="font-semibold text-white">{nm as string}</td>
                    <td className="num">{g as number}</td>
                    <td className="num">{a as number}</td>
                    <td className="num">{sog as number}</td>
                    <td className="num text-[#9aa2b1]">{toi as string}</td>
                    <td className="num"><span className="rating-pill rating-elite">{(rat as number).toFixed(1)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="fm-panel p-4 space-y-3">
            <div className="fm-panel-title">{isCs ? 'Tři hvězdy utkání' : 'Three Stars of the Game'}</div>
            {[
              ['1.', '#97 Callum McDairmid', '2 G · 1 A · 6 SOG', '9.2'],
              ['2.', '#18 Karel Dvořák', '1 G · 2 A · 5 SOG', '8.6'],
              ['3.', '#1 Tomáš Kovář (G)', '27/28 zásahů (96.4 %)', '8.4'],
            ].map(([rank, name, line, rat]) => (
              <div key={rank} className="p-2.5 rounded bg-[#101319] border border-white/10 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white text-xs"><span className="text-amber-300 font-mono-num mr-1.5">{rank}</span>{name}</div>
                  <div className="text-[10.5px] text-[#7d8797] font-mono-num">{line}</div>
                </div>
                <span className="rating-pill rating-elite">{rat}</span>
              </div>
            ))}
            <button type="button" className="btn-cta-platinum w-full" onClick={() => navigate('portal', { portalTab: 'overview' })}>
              {isCs ? 'Zpět do Centra' : 'Return to Portal'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // TAB 1: LIVE 2D MATCHDAY
  const activeDiscs = goaliePulled
    ? [...BASE_DISCS.filter((d) => !(d.team === 'edm' && d.pos === 'G')), EXTRA_ATTACKER]
    : BASE_DISCS;

  const carrier = activeDiscs[goaliePulled ? 0 : 1];
  const cX = carrier.bx + Math.sin(animT * 0.7 + carrier.ph) * carrier.ax;
  const cY = carrier.by + Math.cos(animT * 0.9 + carrier.ph) * carrier.ay;

  return (
    <div className="p-2.5 max-w-[1760px] mx-auto space-y-2.5">
      {/* Coaching Top Bar */}
      <div className="fm-panel px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 overflow-visible relative z-20">
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" className="btn-flat" onClick={() => navigate('tactics', { tacticsTab: '5v5' })}>
            <Sliders className="w-3 h-3" /> {isCs ? 'Taktika' : 'Tactics'}
          </button>

          <div className="relative">
            <button type="button" className="btn-flat" onClick={() => setOpenPopover((p) => (p === 'forecheck' ? null : 'forecheck'))}>
              <span>{forecheck}</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            {openPopover === 'forecheck' ? (
              <div className="popover-menu">
                {['2-1-2 Aktivní', '1-2-2 Vyvážený', '1-3-1 Past'].map((opt) => (
                  <button key={opt} type="button" className="popover-item" onClick={() => { setForecheck(opt); setOpenPopover(null); showToast(`Forecheck: ${opt}`); }}>
                    <span>{opt}</span>
                    {forecheck === opt ? <Check className="w-3 h-3 text-emerald-400" /> : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button type="button" className="btn-flat" onClick={() => setOpenPopover((p) => (p === 'shout' ? null : 'shout'))}>
              <Megaphone className="w-3 h-3" /> {isCs ? 'Pokřik' : 'Shout'} <ChevronDown className="w-3 h-3" />
            </button>
            {openPopover === 'shout' ? (
              <div className="popover-menu">
                {['Povzbudit tým', 'Vyžádat vyšší důraz', 'Soustředit se v obraně'].map((s) => (
                  <button key={s} type="button" className="popover-item" onClick={() => { setOpenPopover(null); showToast(`Pokřik: ${s}`); }}>{s}</button>
                ))}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            disabled={timeoutUsed}
            className="btn-flat"
            onClick={() => {
              setTimeoutUsed(true);
              setBench((b) => b.map((u) => ({ ...u, energy: Math.min(100, u.energy + 18) })));
              showToast(isCs ? 'Oddechový čas — energie lajn dobita.' : 'Timeout called — energy refilled.');
            }}
          >
            <Clock className="w-3 h-3" /> Timeout ({timeoutUsed ? 0 : 1})
          </button>

          <button
            type="button"
            data-testid="toggle-pull-goalie-btn"
            className={`btn-flat ${goaliePulled ? 'is-active' : ''}`}
            onClick={() => {
              setGoaliePulled((v) => !v);
              showToast(!goaliePulled ? 'Brankář odvolán — hra 6 na 5!' : 'Brankář zpět v brankovišti.');
            }}
          >
            {goaliePulled ? (isCs ? 'Vrátit brankáře' : 'Return Goalie') : (isCs ? 'Odvolat G (6v5)' : 'Pull Goalie (6v5)')}
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="font-mono-num text-xs font-bold text-slate-300">2. TŘ · 14:37</span>
          <div className="inline-flex items-center rounded overflow-hidden border border-white/15 font-fm-display text-base font-bold">
            <span className="px-2 py-0.5 bg-[#e05a2b] text-white">EDM</span>
            <span className="px-2 py-0.5 bg-[#0e1116] text-white font-mono-num">2</span>
            <span className="px-2 py-0.5 bg-[#0e1116] text-white font-mono-num border-l border-white/15">1</span>
            <span className="px-2 py-0.5 bg-[#d99b26] text-[#0b0e12]">BOS</span>
          </div>
          <span className="font-mono-num px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10.5px] font-bold">
            {goaliePulled ? '6v5 EN' : 'PP 1:12'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" className="btn-flat" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{playing ? (isCs ? 'Pauza' : 'Pause') : (isCs ? 'Spustit' : 'Play')}</span>
          </button>
          <div className="seg-group">
            {[1, 2, 4].map((s) => (
              <button key={s} type="button" onClick={() => setSpeed(s)} className={`seg-btn ${speed === s ? 'is-active' : ''}`}>
                {s}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Bento Match Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[255px_minmax(0,1fr)_255px] gap-2.5 items-stretch">
        <div className="fm-panel overflow-hidden flex flex-col">
          <div className="px-2.5 py-1.5 border-b border-white/10 flex items-center justify-between bg-[#1b1f27]">
            <div className="seg-group">
              <button type="button" onClick={() => setLeftSideTab('stats')} className={`seg-btn h-5 text-[10px] ${leftSideTab === 'stats' ? 'is-active' : ''}`}>
                {isCs ? 'Statistiky' : 'Stats'}
              </button>
              <button type="button" onClick={() => setLeftSideTab('table')} className={`seg-btn h-5 text-[10px] ${leftSideTab === 'table' ? 'is-active' : ''}`}>
                {isCs ? 'Živá tabulka' : 'Live Table'}
              </button>
            </div>
          </div>
          {leftSideTab === 'stats' ? (
            <table className="fm-table">
              <tbody>
                <tr><td>SOG</td><td className="num font-bold text-white">21</td></tr>
                <tr><td>xG</td><td className="num text-emerald-400">2.14</td></tr>
                <tr><td>{isCs ? 'Buly %' : 'FO%'}</td><td className="num">56 %</td></tr>
                <tr><td>{isCs ? 'Hity' : 'Hits'}</td><td className="num">14</td></tr>
                <tr><td>{isCs ? 'Bloky' : 'Blocks'}</td><td className="num">9</td></tr>
                <tr><td>PIM</td><td className="num">4</td></tr>
              </tbody>
            </table>
          ) : (
            <table className="fm-table">
              <tbody>
                {INITIAL_STANDINGS.slice(0, 6).map((t) => (
                  <tr key={t.id} className={t.id === 'oilmen' ? 'is-user-team' : ''}>
                    <td className="font-mono-num text-emerald-400 w-5">{t.pos}</td>
                    <td>{t.name.split(' ')[0]}</td>
                    <td className="num font-bold">{t.id === 'oilmen' ? t.pts + 2 : t.pts} B</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Center 2D Broadcast Ice Rink */}
        <div className="space-y-2.5 min-w-0">
          <div className="relative bg-[#0d1016] border border-white/15 rounded p-1.5">
            <svg data-testid="live-2d-rink" viewBox="0 0 680 300" className="w-full block rounded">
              <defs>
                <radialGradient id="iceMatte" cx="50%" cy="50%" r="65%">
                  <stop offset="0%" stopColor="#d5e0ec" />
                  <stop offset="72%" stopColor="#c3d0df" />
                  <stop offset="100%" stopColor="#adbdcf" />
                </radialGradient>
              </defs>
              <rect x="4" y="4" width="672" height="292" rx="44" fill="url(#iceMatte)" stroke="#5b6677" strokeWidth="4" />
              <line x1="56" y1="22" x2="56" y2="278" stroke="#be123c" strokeWidth="1.6" strokeOpacity="0.7" />
              <line x1="624" y1="22" x2="624" y2="278" stroke="#be123c" strokeWidth="1.6" strokeOpacity="0.7" />
              <line x1="340" y1="6" x2="340" y2="294" stroke="#be123c" strokeWidth="3" strokeOpacity="0.65" strokeDasharray="10 6" />
              <line x1="230" y1="6" x2="230" y2="294" stroke="#1d4ed8" strokeWidth="3" strokeOpacity="0.58" />
              <line x1="450" y1="6" x2="450" y2="294" stroke="#1d4ed8" strokeWidth="3" strokeOpacity="0.58" />
              <circle cx="340" cy="150" r="44" fill="none" stroke="#1d4ed8" strokeWidth="1.8" strokeOpacity="0.5" />
              {[[130, 76], [130, 224], [550, 76], [550, 224]].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="36" fill="none" stroke="#be123c" strokeWidth="1.4" strokeOpacity="0.52" />
              ))}
              <path d="M56 126 A24 24 0 0 1 56 174 Z" fill="#93c5fd" fillOpacity="0.55" stroke="#be123c" strokeWidth="1.4" />
              <path d="M624 126 A24 24 0 0 0 624 174 Z" fill="#93c5fd" fillOpacity="0.55" stroke="#be123c" strokeWidth="1.4" />

              {activeDiscs.map((d) => {
                const x = d.bx + Math.sin(animT * 0.7 + d.ph) * d.ax;
                const y = d.by + Math.cos(animT * 0.9 + d.ph) * d.ay;
                return (
                  <g
                    key={`${d.team}-${d.num}`}
                    onClick={() => setSelectedDisc(d)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={12}
                      fill={d.team === 'edm' ? '#e05a2b' : '#182420'}
                      stroke={d.team === 'edm' ? '#0f172a' : '#d99b26'}
                      strokeWidth="2"
                    />
                    <text
                      x={x}
                      y={y + 3.5}
                      textAnchor="middle"
                      fill={d.team === 'edm' ? '#ffffff' : '#fde68a'}
                      fontSize="9.5"
                      fontWeight="700"
                    >
                      {d.num}
                    </text>
                  </g>
                );
              })}

              <circle cx={cX + 12} cy={cY - 6} r="5" fill="#090d16" stroke="#ffffff" strokeWidth="1.2" />
              <g transform={`translate(${cX}, ${cY - 26})`} style={{ pointerEvents: 'none' }}>
                <rect x="-48" y="-11" width="96" height="19" rx="3" fill="rgba(12,14,18,0.9)" stroke="rgba(224,90,43,0.8)" />
                <text x="0" y="2" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="600">
                  #{carrier.num} {carrier.name.split(' ').pop()}
                </text>
              </g>
            </svg>

            {selectedDisc ? (
              <div className="absolute top-3 right-3 w-[220px] rounded bg-[#101319]/95 border border-white/15 p-2.5 shadow-xl">
                <div className="flex justify-between items-center border-b border-white/10 pb-1.5 mb-2">
                  <div>
                    <div className="text-xs font-bold text-white">#{selectedDisc.num} {selectedDisc.name}</div>
                    <div className="font-mono-num text-[9.5px] text-[#7d8797]">{selectedDisc.pos} · TOI {selectedDisc.toi}</div>
                  </div>
                  <button type="button" className="btn-icon w-5 h-5" onClick={() => setSelectedDisc(null)}>
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-center font-mono-num text-[10px]">
                  <div><div className="text-white font-bold">{selectedDisc.sog}</div><div className="text-[#7d8797]">SOG</div></div>
                  <div><div className="text-emerald-400 font-bold">{selectedDisc.xg}</div><div className="text-[#7d8797]">xG</div></div>
                  <div><div className="text-white font-bold">{selectedDisc.fo}</div><div className="text-[#7d8797]">FO%</div></div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="fm-panel p-2.5 flex flex-col justify-between">
              <div className="fm-panel-title mb-1">{isCs ? 'Asistent na střídačce' : 'Bench Advice'}</div>
              <div className="text-[11px] text-[#d6dce6]">
                {isCs ? '1. přesilovka už je na ledě 55 s — po přerušení pošli čerstvou L2.' : 'Send fresh L2 after next whistle.'}
              </div>
              <button
                type="button"
                className="btn-flat mt-2 text-emerald-300 border-emerald-400/35"
                onClick={() => {
                  setQueuedUnit('L2');
                  showToast('L2 připravena na příští střídání.');
                }}
              >
                <Check className="w-3 h-3" /> {isCs ? 'Provést střídání' : 'Apply'}
              </button>
            </div>
            <div className="fm-panel p-2.5">
              <div className="fm-panel-title mb-1">{isCs ? 'Tlak (Momentum)' : 'Momentum'}</div>
              <svg viewBox="0 0 180 62" className="w-full">
                <line x1="0" y1="31" x2="180" y2="31" stroke="rgba(255,255,255,0.14)" />
                {[18, 26, 12, -8, 16, 22, -14, -20, 11, 24, 15, 20].map((v, i) => (
                  <rect key={i} x={8 + i * 14} y={v > 0 ? 31 - v : 31} width="9" height={Math.abs(v)} rx="1" fill={v > 0 ? '#e05a2b' : '#d99b26'} />
                ))}
              </svg>
            </div>
          </div>
        </div>

        <div className="fm-panel overflow-hidden">
          <div className="fm-panel-header">
            <span className="inline-flex items-center gap-1.5 font-bold text-white text-[11px]">
              <ClubCrest clubId="grizzlies" size={16} /> Grizzlies
            </span>
            <span className="font-mono-num text-[10px] text-[#9aa2b1]">PP 0/2</span>
          </div>
          <table className="fm-table">
            <tbody>
              <tr><td>SOG</td><td className="num font-bold text-white">16</td></tr>
              <tr><td>xG</td><td className="num">1.42</td></tr>
              <tr><td>{isCs ? 'Buly %' : 'FO%'}</td><td className="num">44 %</td></tr>
              <tr><td>{isCs ? 'Hity' : 'Hits'}</td><td className="num">19</td></tr>
              <tr><td>{isCs ? 'Bloky' : 'Blocks'}</td><td className="num">12</td></tr>
              <tr><td>PIM</td><td className="num">6</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Live Bench Strip */}
      <div className="fm-panel p-2 flex items-center gap-2 overflow-x-auto">
        <div className="pr-2 border-r border-white/10 shrink-0">
          <div className="text-[10px] font-bold uppercase text-emerald-400">{isCs ? 'Střídačka' : 'Bench'}</div>
          <div className="text-[9.5px] text-[#7d8797]">{isCs ? 'Auto-střídání' : 'Auto lines'}</div>
        </div>
        {bench.map((u) => {
          const isQ = queuedUnit === u.id;
          return (
            <button
              key={u.id}
              type="button"
              onClick={() => {
                setQueuedUnit(u.id);
                showToast(`${u.label} připravena na led.`);
              }}
              className={`bench-unit flex-1 ${u.onIce ? 'is-on-ice' : ''} ${isQ ? 'is-queued' : ''}`}
            >
              <div className="flex justify-between items-center w-full gap-1">
                <span className="text-[10.5px] font-bold text-white">{u.label}</span>
                <span className="rating-pill rating-good w-8 h-4 text-[9.5px]">{u.rat.toFixed(1)}</span>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${u.energy}%`, backgroundColor: u.energy >= 80 ? '#34d399' : '#eab308' }}
                />
              </div>
              <div className="flex justify-between text-[9px] text-[#7d8797] w-full">
                <span>{u.onIce ? (isCs ? 'Na ledě' : 'On Ice') : isQ ? (isCs ? 'Další' : 'Queued') : (isCs ? 'Připraven' : 'Ready')}</span>
                <span className="font-mono-num">{u.energy}%</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
