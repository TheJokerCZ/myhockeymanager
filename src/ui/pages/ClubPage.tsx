import { useState } from 'react';
import { Activity, Building2, Check, Target } from 'lucide-react';
import { STAFF_MEMBERS, TROPHY_HISTORY } from '../../data/fm27WorldData';
import { useGameStore } from '../../store/useGameStore';
import { usePreferencesStore } from '../../store/usePreferencesStore';
import { TrophyVector } from '../brand/ClubCrest';

export function ClubPage() {
  const { clubTab, players, facilities, clubBalanceUsd, upgradeFacility } = useGameStore();
  const { language } = usePreferencesStore();
  const isCs = language === 'cs';
  const [historyMode, setHistoryMode] = useState<'shelf' | 'timeline'>('shelf');

  const capSpent = players
    .filter((p) => p.playingTeamId === 'oilmen' && p.leagueTier === 'PRO')
    .reduce((sum, p) => sum + p.contract.salaryUsd, 0);
  const capLimit = 88_000_000;
  const capSpace = Math.max(0, capLimit - capSpent);
  const capPct = Math.min(100, Math.round((capSpent / capLimit) * 100));

  if (clubTab === 'facilities') {
    const items: Array<{ key: 'arena' | 'training' | 'scouting'; title: string; effect: string; icon: typeof Building2 }> = [
      { key: 'arena', title: isCs ? 'Domácí aréna' : 'Home Arena', effect: isCs ? 'Vyšší kapacita & příjmy ze vstupného' : 'Higher gate receipts', icon: Building2 },
      { key: 'training', title: isCs ? 'Tréninkové centrum' : 'Training Center', effect: isCs ? 'Rychlejší růst atributů mladých karet' : 'Faster prospect growth', icon: Activity },
      { key: 'scouting', title: isCs ? 'Skautské centrum' : 'Scouting Center', effect: isCs ? 'Přesnější odkrývání stropu potenciálu' : 'Sharper scouting reports', icon: Target },
    ];

    return (
      <div className="p-3 max-w-[1760px] mx-auto space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {items.map((it) => {
            const Icon = it.icon;
            const lvl = facilities[it.key];
            return (
              <div key={it.key} className="fm-panel p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 font-semibold text-white">
                      <Icon className="w-4 h-4 text-sky-400" />
                      {it.title}
                    </span>
                    <span className="font-mono-num text-xs text-amber-300 font-bold">Lvl {lvl} / 5</span>
                  </div>
                  <div className="text-xs text-[#9aa2b1] mt-1">{it.effect}</div>
                  <div className="bar-track mt-3"><div className="bar-fill bg-sky-400" style={{ width: `${lvl * 20}%` }} /></div>
                </div>
                <button
                  type="button"
                  disabled={lvl >= 5}
                  className="btn-cta-platinum w-full disabled:opacity-40"
                  onClick={() => upgradeFacility(it.key)}
                >
                  {lvl >= 5 ? (isCs ? 'Maximální úroveň' : 'Max Level') : (isCs ? 'Vylepšit ($4.50M)' : 'Upgrade ($4.50M)')}
                </button>
              </div>
            );
          })}
        </div>

        {/* 3-Column Staff Overview (185233.png) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(
            [
              [isCs ? 'Trenérský štáb' : 'Coaching Staff', STAFF_MEMBERS.coaching],
              [isCs ? 'Skauting & Analytici' : 'Recruitment & Analytics', STAFF_MEMBERS.scouting],
              [isCs ? 'Lékařský tým' : 'Medical Team', STAFF_MEMBERS.medical],
            ] as const
          ).map(([title, list]) => (
            <div key={title} className="fm-panel overflow-hidden">
              <div className="fm-panel-header">
                <span className="fm-panel-title">{title}</span>
                <span className="font-mono-num text-[10.5px] text-[#9aa2b1]">{list.length}</span>
              </div>
              <table className="fm-table">
                <tbody>
                  {list.map((s) => (
                    <tr key={s.name}>
                      <td className="text-[#9aa2b1] text-[11px]">{s.role}</td>
                      <td className="font-semibold text-white">{s.name}</td>
                      <td className="num text-[#7d8797]">{s.end}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (clubTab === 'trophies') {
    const totalTitles = TROPHY_HISTORY.reduce((sum, t) => sum + t.count, 0);
    return (
      <div className="p-3 max-w-[1760px] mx-auto space-y-3">
        <div className="seg-group">
          <button type="button" onClick={() => setHistoryMode('shelf')} className={`seg-btn ${historyMode === 'shelf' ? 'is-active' : ''}`}>
            {isCs ? 'Vitrína trofejí & Strop arény' : 'Trophy Cabinet'}
          </button>
          <button type="button" onClick={() => setHistoryMode('timeline')} className={`seg-btn ${historyMode === 'timeline' ? 'is-active' : ''}`}>
            {isCs ? 'Roky vítězství' : 'Years Won'}
          </button>
        </div>

        {historyMode === 'shelf' ? (
          <>
            <div className="fm-panel overflow-hidden">
              <div className="fm-panel-header">
                <span className="fm-panel-title">{isCs ? 'Vitrína trofejí — Edmonton Oilmen' : 'Trophy Cabinet'}</span>
                <span className="font-mono-num text-[10.5px] text-amber-300">{totalTitles} {isCs ? 'klubových titulů' : 'titles'}</span>
              </div>
              <div className="trophy-shelf">
                {TROPHY_HISTORY.map((t) => (
                  <div key={t.title} className="text-center flex flex-col items-center gap-2">
                    <TrophyVector kind={t.kind} size={74} />
                    <div className="w-full py-2 px-2 rounded bg-[#101319]/90 border border-white/10">
                      <div className="text-[11.5px] font-bold text-white">{t.title}</div>
                      <div className="font-mono-num text-[10.5px] text-amber-300">({t.count})</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="fm-panel p-4">
              <div className="fm-panel-title mb-3">{isCs ? 'Strop arény — Vyřazená čísla' : 'Retired Numbers'}</div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  ['9', 'K. DVOŘÁK', '2026 · 640 Z', 'VYŘAZENO'],
                  ['19', 'M. HOLMBERG', '2024 · 712 Z', 'VYŘAZENO'],
                  ['44', 'E. CALDER', '2027 · 590 Z', 'VYŘAZENO'],
                  ['1', 'T. KOVÁŘ', 'Aktiv. legenda', 'KLUBOVÁ IKONA'],
                ].map(([num, nm, note, badge]) => (
                  <div
                    key={nm}
                    className="py-4 px-3 rounded-t-[3px] rounded-b-[20px] text-center border border-[#e05a2b]/65"
                    style={{ background: 'linear-gradient(180deg, #173860 0%, #0b192b 100%)' }}
                  >
                    <div className="font-mono-num text-[9px] tracking-[0.12em] text-[#f3a88d]">{badge}</div>
                    <div className="font-fm-display text-[44px] font-bold text-white leading-none my-1">{num}</div>
                    <div className="font-fm-display text-[16px] font-bold text-slate-100 tracking-wider">{nm}</div>
                    <div className="font-mono-num text-[9.5px] text-[#93c5fd] mt-1">{note}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="fm-panel overflow-x-auto">
            <table className="fm-table">
              <thead>
                <tr>
                  <th>{isCs ? 'Soutěž / Trofej' : 'Trophy'}</th>
                  <th className="num">{isCs ? 'Počet' : 'Count'}</th>
                  <th>{isCs ? 'Roky vítězství' : 'Years Won'}</th>
                </tr>
              </thead>
              <tbody>
                {TROPHY_HISTORY.map((t) => (
                  <tr key={t.title}>
                    <td className="font-semibold text-white">{t.title}</td>
                    <td className="num text-amber-300 font-bold">{t.count}</td>
                    <td className="font-mono-num text-[#9aa2b1]">{t.years}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // Finances & Salary Cap
  return (
    <div className="p-3 max-w-[1760px] mx-auto grid grid-cols-1 xl:grid-cols-[280px_minmax(0,1fr)_minmax(0,1fr)_290px] gap-3 items-start">
      <div className="fm-panel p-4 space-y-4">
        <div>
          <div className="text-[10.5px] text-[#7d8797] uppercase tracking-wider">{isCs ? 'Celkový zůstatek' : 'Balance'}</div>
          <div className="font-fm-display text-[38px] font-bold text-white leading-none mt-1">
            ${(clubBalanceUsd / 1_000_000).toFixed(2)}M
          </div>
          <svg viewBox="0 0 240 64" className="w-full mt-2">
            <path d="M0,52 L36,44 L72,48 L108,32 L144,35 L180,20 L216,16 L240,10 L240,64 L0,64 Z" fill="rgba(52,211,153,0.14)" />
            <polyline points="0,52 36,44 72,48 108,32 144,35 180,20 216,16 240,10" fill="none" stroke="#34d399" strokeWidth="2" />
          </svg>
        </div>
        <div className="border-t border-white/10 pt-3">
          <div className="text-[10.5px] text-[#7d8797]">{isCs ? 'Projekce zisku (sezóna)' : 'Projected Profit'}</div>
          <div className="font-fm-display text-2xl font-bold text-emerald-400">+$4.20M</div>
        </div>
      </div>

      <div className="fm-panel overflow-x-auto">
        <div className="fm-panel-header">
          <span className="fm-panel-title">{isCs ? 'Příjmy sezóny' : 'Income'}</span>
          <span className="font-mono-num text-sm font-bold text-emerald-400">$68.40M</span>
        </div>
        <table className="fm-table">
          <thead><tr><th>{isCs ? 'Položka' : 'Source'}</th><th className="num">{isCs ? 'Celkem' : 'Total'}</th><th className="num">%</th></tr></thead>
          <tbody>
            {[
              [isCs ? 'Vstupné (41 dom. zápasů)' : 'Gate Receipts', '$34.20M', '50.0%'],
              [isCs ? 'Podíl z TV práv' : 'TV Revenue', '$18.50M', '27.0%'],
              [isCs ? 'Merch & Dresy' : 'Merchandising', '$9.10M', '13.3%'],
              [isCs ? 'Sponzoři arény' : 'Sponsorship', '$6.60M', '9.7%'],
            ].map(([k, v, p]) => (
              <tr key={k}><td>{k}</td><td className="num text-white">{v}</td><td className="num text-[#7d8797]">{p}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="fm-panel overflow-x-auto">
        <div className="fm-panel-header">
          <span className="fm-panel-title">{isCs ? 'Výdaje sezóny' : 'Expenditure'}</span>
          <span className="font-mono-num text-sm font-bold text-rose-400">$64.20M</span>
        </div>
        <table className="fm-table">
          <thead><tr><th>{isCs ? 'Položka' : 'Item'}</th><th className="num">{isCs ? 'Celkem' : 'Total'}</th><th className="num">%</th></tr></thead>
          <tbody>
            {[
              [isCs ? 'Platy A-týmu (Cap Hit)' : 'Pro Payroll', '$48.00M', '74.8%'],
              [isCs ? 'Farma & 2-Way' : 'Farm Payroll', '$6.40M', '10.0%'],
              [isCs ? 'Realizační tým & Skauti' : 'Staff Wages', '$4.80M', '7.5%'],
              [isCs ? 'Provoz arény a cestování' : 'Arena & Travel', '$5.00M', '7.7%'],
            ].map(([k, v, p]) => (
              <tr key={k}><td>{k}</td><td className="num text-white">{v}</td><td className="num text-[#7d8797]">{p}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="fm-panel p-4 space-y-3">
        <div className="flex justify-between items-center">
          <span className="fm-panel-title">{isCs ? 'Platový strop ligy' : 'Salary Cap'}</span>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
            <Check className="w-3 h-3" /> OK
          </span>
        </div>
        <div className="font-fm-display text-3xl font-bold text-white leading-none">
          ${(capSpace / 1_000_000).toFixed(2)}M <span className="text-xs font-normal text-[#7d8797] font-sans">{isCs ? 'volno' : 'space'}</span>
        </div>
        <div className="bar-track h-1.5"><div className="bar-fill bg-sky-400" style={{ width: `${capPct}%` }} /></div>
        <div className="flex justify-between font-mono-num text-[10px] text-[#9aa2b1]">
          <span>${(capSpent / 1_000_000).toFixed(2)}M</span>
          <span>Strop $88.00M</span>
        </div>
      </div>
    </div>
  );
}
