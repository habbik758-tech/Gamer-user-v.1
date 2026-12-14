import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  COIN_PACKS,
  formatMatchTime,
  getMatchPrizeDetails,
  TOURNAMENT_RULES,
} from '../data/tournaments';
import type { ActiveModal, TournamentMatch, UserProfile } from '../types';

interface ActionSheetModalProps {
  modal: ActiveModal;
  user: UserProfile;
  coins: number;
  depositCoins: number;
  winningCoins: number;
  onClose: () => void;
  onJoinMatch: (match: TournamentMatch) => { ok: boolean; err?: string };
  onAddCoins: (coinsAmount: number, label: string) => string | null;
  onRedeemCoins: (amt: string, via: string, upi: string) => string | null;
  onSaveProfile: (ign: string, uid: string, gameName: string, wa: string) => string | null;
}

export function ActionSheetModal({
  modal,
  user,
  coins,
  depositCoins,
  winningCoins,
  onClose,
  onJoinMatch,
  onAddCoins,
  onRedeemCoins,
  onSaveProfile,
}: ActionSheetModalProps) {
  const [via, setVia] = useState('Redeem Code');
  const [amt, setAmt] = useState('');
  const [upi, setUpi] = useState('');
  const [ign, setIgn] = useState(user.ign);
  const [uid, setUid] = useState(user.uid);
  const [gameName, setGameName] = useState(user.gameName || user.ign);
  const [wa, setWa] = useState(user.wa);
  const [err, setErr] = useState('');

  useEffect(() => {
    setErr('');
    setAmt('');
    setVia('Redeem Code');
    setUpi('');
    setIgn(user.ign);
    setUid(user.uid);
    setGameName(user.gameName || user.ign);
    setWa(user.wa);
  }, [modal, user.ign, user.uid, user.gameName, user.wa]);

  useEffect(() => {
    if (!modal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modal, onClose]);

  if (!modal) return null;

  const titles: Record<NonNullable<ActiveModal>['type'], string> = {
    join: 'Join Match',
    addCoins: 'Deposit Battle Coins',
    redeem: 'Redeem Winning Coins',
    edit: 'Edit Profile',
    rules: 'Rules & Regulations',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={titles[modal.type]}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#151B2B] border-t-2 border-[#FF3B5C] sm:border sm:border-[#263049] sm:border-t-2 sm:border-t-[#FF3B5C] rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 space-y-4 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="w-10 h-1 bg-[#263049] rounded-full mx-auto sm:hidden" aria-hidden="true" />

        <div className="flex items-center justify-between gap-4">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#EEF2FF]">
            {titles[modal.type]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Band karein"
            className="min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-[#8B95AD] hover:text-[#EEF2FF] hover:bg-[#263049]/50 transition-colors cursor-pointer"
          >
            <span>Band karein</span>
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Join Match */}
        {modal.type === 'join' && (() => {
          const entry = modal.match.coins;
          const fromDeposit = Math.min(depositCoins, entry);
          const fromWinning = Math.max(0, entry - fromDeposit);
          const canAfford = coins >= entry;
          const { perKillCoins, rankPrizes } = getMatchPrizeDetails(modal.match);

          return (
            <div className="space-y-4">
              <div className="space-y-3">
                <p className="text-sm text-[#8B95AD]">
                  <span className="font-bold text-[#EEF2FF]">{modal.match.title}</span>{' '}
                  <span aria-hidden="true">·</span> {formatMatchTime(modal.match.at)}
                </p>

                {/* Prize Breakdown */}
                <div className="rounded-xl bg-[#0B0F19] border border-[#263049] p-3 space-y-2 text-xs tabular-nums">
                  <div className="flex items-center justify-between pb-1.5 border-b border-[#263049]">
                    <span className="font-semibold text-[#EEF2FF]">Prize Breakdown</span>
                    <span className="font-[family-name:var(--font-mono)] font-bold text-[#FFC53D]">
                      {modal.match.prizeCoins.toLocaleString('en-IN')} Coins
                    </span>
                  </div>
                  <div className="space-y-1">
                    {rankPrizes.map((item) => (
                      <div key={item.rank} className="flex items-center justify-between">
                        <span className="text-[#8B95AD]">{item.rank}</span>
                        <span className="font-[family-name:var(--font-mono)] font-semibold text-[#EEF2FF]">
                          {item.coins.toLocaleString('en-IN')} Coins
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between pt-1 border-t border-[#263049]/60">
                      <span className="text-[#8B95AD]">Per Kill</span>
                      <span className="font-[family-name:var(--font-mono)] font-bold text-[#34D399]">
                        {perKillCoins > 0
                          ? `${perKillCoins.toLocaleString('en-IN')} Coins / kill`
                          : 'Winner team prize'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0B0F19] border border-[#263049] p-3 space-y-1.5 text-xs tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="text-[#8B95AD]">Total Balance</span>
                    <span className="font-[family-name:var(--font-mono)] font-bold text-[#FFC53D]">
                      {coins.toLocaleString('en-IN')} Coins
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#8B95AD]">
                    <span>Deposit: {depositCoins.toLocaleString('en-IN')}</span>
                    <span>Winning: {winningCoins.toLocaleString('en-IN')}</span>
                  </div>
                  {canAfford && (
                    <div className="pt-1.5 border-t border-[#263049] flex items-center justify-between text-[#EEF2FF]">
                      <span className="text-[#8B95AD]">Entry deduction</span>
                      <span className="font-[family-name:var(--font-mono)] font-semibold">
                        {fromDeposit > 0 ? `-${fromDeposit} Deposit` : ''}
                        {fromDeposit > 0 && fromWinning > 0 ? ' · ' : ''}
                        {fromWinning > 0 ? `-${fromWinning} Winning` : ''}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              {err && <p className="text-xs font-medium text-[#FF3B5C]">{err}</p>}
              <button
                type="button"
                onClick={() => {
                  const res = onJoinMatch(modal.match);
                  if (res.ok) onClose();
                  else if (res.err) setErr(res.err);
                }}
                className="w-full min-h-[48px] rounded-xl bg-[#FFC53D] hover:bg-[#f5b92a] text-[#1A1300] font-bold text-sm transition-colors cursor-pointer"
              >
                Join with {entry.toLocaleString('en-IN')} Coins
              </button>
            </div>
          );
        })()}

        {/* Add / Deposit Coins */}
        {modal.type === 'addCoins' && (
          <div className="space-y-4">
            <p className="text-xs text-[#8B95AD]">
              Add kiye gaye coins aapke <span className="text-[#EEF2FF] font-semibold">Deposit Coins</span> me judenge.
            </p>
            <div className="space-y-2.5">
              {COIN_PACKS.map((pack) => (
                <button
                  key={pack.coins}
                  type="button"
                  onClick={() => {
                    const errorMsg = onAddCoins(pack.coins, `Deposit: ${pack.label}`);
                    if (errorMsg) setErr(errorMsg);
                    else onClose();
                  }}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#FFC53D] hover:bg-[#f5b92a] text-[#1A1300] font-bold text-sm flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>
                    {pack.label} {pack.bonus ? `(${pack.bonus})` : ''}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] tabular-nums">
                    +{pack.coins.toLocaleString('en-IN')} Coins
                  </span>
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-[#263049] space-y-3">
              <div className="space-y-1.5">
                <label htmlFor="custom-coins" className="block text-xs text-[#8B95AD]">
                  Ya custom Deposit Coins likhein (1 se 50,000)
                </label>
                <input
                  id="custom-coins"
                  type="text"
                  inputMode="numeric"
                  value={amt}
                  onChange={(e) => setAmt(e.target.value.replace(/\D/g, ''))}
                  placeholder="10"
                  className="w-full min-h-[46px] bg-[#0B0F19] border border-[#263049] rounded-xl px-3.5 text-sm text-[#EEF2FF] font-[family-name:var(--font-mono)] tabular-nums"
                />
              </div>

              {err && <p className="text-xs font-medium text-[#FF3B5C]">{err}</p>}

              <button
                type="button"
                onClick={() => {
                  const errorMsg = onAddCoins(Number(amt), 'Deposit Coins');
                  if (errorMsg) setErr(errorMsg);
                  else onClose();
                }}
                className="w-full min-h-[46px] rounded-xl bg-[#FF3B5C] hover:bg-[#ff264b] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Deposit Coins add karein
              </button>
            </div>
          </div>
        )}

        {/* Redeem Winning Coins */}
        {modal.type === 'redeem' && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#0B0F19] border border-[#263049] p-3 space-y-1 text-xs tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-[#8B95AD]">Redeemable Winning Coins</span>
                <span className="text-[#34D399] font-[family-name:var(--font-mono)] font-bold">
                  {winningCoins.toLocaleString('en-IN')} Coins
                </span>
              </div>
              <p className="text-[11px] text-[#8B95AD]">
                Sirf Winning Coins redeem ho sakte hain. Deposit Coins sirf match entry ke liye hain.
              </p>
            </div>

            <div className="flex gap-2">
              {['Redeem Code', 'UPI'].map((channel) => (
                <button
                  key={channel}
                  type="button"
                  onClick={() => setVia(channel)}
                  className={`min-h-[40px] px-4 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    via === channel
                      ? 'bg-[#FF3B5C] border-[#FF3B5C] text-white'
                      : 'border-[#263049] text-[#8B95AD] hover:text-[#EEF2FF]'
                  }`}
                >
                  {channel}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rd-amt" className="block text-xs text-[#8B95AD]">
                Kitne Winning Coins redeem karne hain (min 100)
              </label>
              <input
                id="rd-amt"
                type="text"
                inputMode="numeric"
                value={amt}
                onChange={(e) => setAmt(e.target.value.replace(/\D/g, ''))}
                placeholder="100"
                className="w-full min-h-[46px] bg-[#0B0F19] border border-[#263049] rounded-xl px-3.5 text-sm text-[#EEF2FF] font-[family-name:var(--font-mono)] tabular-nums"
              />
            </div>

            {via === 'UPI' && (
              <div className="space-y-1.5">
                <label htmlFor="rd-upi" className="block text-xs text-[#8B95AD]">
                  UPI ID
                </label>
                <input
                  id="rd-upi"
                  type="text"
                  autoCapitalize="none"
                  value={upi}
                  onChange={(e) => setUpi(e.target.value)}
                  placeholder="naam@bank"
                  className="w-full min-h-[46px] bg-[#0B0F19] border border-[#263049] rounded-xl px-3.5 text-sm text-[#EEF2FF]"
                />
              </div>
            )}

            {err && <p className="text-xs font-medium text-[#FF3B5C]">{err}</p>}

            <button
              type="button"
              onClick={() => {
                const errorMsg = onRedeemCoins(amt, via, upi);
                if (errorMsg) setErr(errorMsg);
                else onClose();
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#FF3B5C] hover:bg-[#ff264b] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Redeem request bhejein
            </button>
          </div>
        )}

        {/* Edit Profile */}
        {modal.type === 'edit' && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="edit-ign" className="block text-xs text-[#8B95AD]">
                In-Game Name
              </label>
              <input
                id="edit-ign"
                type="text"
                value={ign}
                onChange={(e) => setIgn(e.target.value)}
                className="w-full min-h-[46px] bg-[#0B0F19] border border-[#263049] rounded-xl px-3.5 text-sm text-[#EEF2FF]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-uid" className="block text-xs text-[#8B95AD]">
                Free Fire UID
              </label>
              <input
                id="edit-uid"
                type="text"
                inputMode="numeric"
                maxLength={12}
                value={uid}
                onChange={(e) => setUid(e.target.value.replace(/\D/g, '').slice(0, 12))}
                className="w-full min-h-[46px] bg-[#0B0F19] border border-[#263049] rounded-xl px-3.5 text-sm text-[#EEF2FF] font-[family-name:var(--font-mono)] tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-game-name" className="block text-xs text-[#8B95AD]">
                Free Fire Game Name
              </label>
              <input
                id="edit-game-name"
                type="text"
                value={gameName}
                onChange={(e) => setGameName(e.target.value)}
                placeholder="Aapka Free Fire Game Name"
                className="w-full min-h-[46px] bg-[#0B0F19] border border-[#263049] rounded-xl px-3.5 text-sm text-[#EEF2FF]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-wa" className="block text-xs text-[#8B95AD]">
                WhatsApp number
              </label>
              <input
                id="edit-wa"
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={wa}
                onChange={(e) => setWa(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className="w-full min-h-[46px] bg-[#0B0F19] border border-[#263049] rounded-xl px-3.5 text-sm text-[#EEF2FF] font-[family-name:var(--font-mono)] tabular-nums"
              />
            </div>

            {err && <p className="text-xs font-medium text-[#FF3B5C]">{err}</p>}

            <button
              type="button"
              onClick={() => {
                const errorMsg = onSaveProfile(ign, uid, gameName, wa);
                if (errorMsg) setErr(errorMsg);
                else onClose();
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#FF3B5C] hover:bg-[#ff264b] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Save karein
            </button>
          </div>
        )}

        {/* Rules & Regulations */}
        {modal.type === 'rules' && (
          <ol className="space-y-2.5 text-sm text-[#EEF2FF]">
            {TOURNAMENT_RULES.map((rule, index) => (
              <li key={rule} className="flex gap-2.5 leading-relaxed">
                <span className="font-[family-name:var(--font-mono)] text-xs font-bold text-[#FF3B5C] pt-1 tabular-nums">
                  {index + 1}.
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
