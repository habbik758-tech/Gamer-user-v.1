import { Clock, Trophy } from 'lucide-react';
import {
  formatMatchTime,
  formatModeTag,
  getMatchPrizeDetails,
  getMatchStatus,
} from '../data/tournaments';
import type { MatchMode, MatchStatus, TournamentMatch } from '../types';

interface MatchesViewProps {
  matches: TournamentMatch[];
  now: number;
  statusFilter: MatchStatus;
  onStatusChange: (status: MatchStatus) => void;
  modeFilter: 'All' | MatchMode;
  onModeChange: (mode: 'All' | MatchMode) => void;
  joinedIds: Record<string, boolean>;
  getFilledSlots: (match: TournamentMatch) => number;
  onJoinPress: (match: TournamentMatch) => void;
}

const STATUS_TABS: MatchStatus[] = ['Live', 'Upcoming', 'Results'];
const MODE_TABS: ('All' | MatchMode)[] = ['All', 'Solo', 'Duo', 'Squad', 'Clash Squad'];

export function MatchesView({
  matches,
  now,
  statusFilter,
  onStatusChange,
  modeFilter,
  onModeChange,
  joinedIds,
  getFilledSlots,
  onJoinPress,
}: MatchesViewProps) {
  const filtered = matches.filter(
    (m) =>
      getMatchStatus(m, now) === statusFilter &&
      (modeFilter === 'All' || m.mode === modeFilter)
  );

  return (
    <section className="space-y-5">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold tracking-tight">
            Tournament Lobbies
          </h1>
          <p className="text-xs sm:text-sm text-[#8B95AD]">
            Match chuno aur Battle Coins se slot book karo.
          </p>
        </div>

        {/* Status Segmented Control */}
        <div
          role="tablist"
          aria-label="Match status filter"
          className="inline-flex p-1 bg-[#151B2B] border border-[#263049] rounded-xl self-start"
        >
          {STATUS_TABS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onStatusChange(status)}
                className={`min-h-[40px] px-4 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#FF3B5C] text-white'
                    : 'text-[#8B95AD] hover:text-[#EEF2FF]'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode Filter Bar */}
      <div
        role="tablist"
        aria-label="Game mode filter"
        className="flex flex-wrap gap-2"
      >
        {MODE_TABS.map((mode) => {
          const active = modeFilter === mode;
          return (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onModeChange(mode)}
              className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#FF3B5C]/15 border-[#FF3B5C] text-[#EEF2FF]'
                  : 'bg-[#151B2B] border-[#263049] text-[#8B95AD] hover:text-[#EEF2FF]'
              }`}
            >
              {mode}
            </button>
          );
        })}
      </div>

      {/* Match Grid */}
      {filtered.length === 0 ? (
        <div className="bg-[#151B2B] border border-[#263049] rounded-2xl p-8 text-center">
          <p className="text-sm text-[#8B95AD]">
            Is filter me abhi koi match nahi hai.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((match) => {
            const filled = getFilledSlots(match);
            const isJoined = Boolean(joinedIds[match.id]);
            const isLive = statusFilter === 'Live';
            const isFull = filled >= match.slots;
            const disabled = isJoined || isLive || isFull;
            const fillPct = Math.min(100, Math.round((filled / match.slots) * 100));

            return (
              <article
                key={match.id}
                className="bg-[#151B2B] border border-[#263049] rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Unboxed Metadata Line */}
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-bold text-[#FF3B5C] tracking-wide truncate">
                      <span className="font-[family-name:var(--font-mono)] text-[#FFC53D] tabular-nums">
                        {match.code}
                      </span>{' '}
                      <span aria-hidden="true">·</span> {formatModeTag(match.mode)}{' '}
                      <span aria-hidden="true">·</span> {match.map}
                    </span>
                    <span
                      className={`font-[family-name:var(--font-mono)] text-xs shrink-0 tabular-nums ${
                        isLive ? 'text-[#FF3B5C] font-bold' : 'text-[#8B95AD]'
                      }`}
                    >
                      {isLive ? 'LIVE NOW' : formatMatchTime(match.at)}
                    </span>
                  </div>

                  {/* Title */}
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#EEF2FF] leading-tight">
                    {match.title}
                  </h2>

                  {/* Prize / Per Kill / Entry Stats */}
                  {(() => {
                    const { perKillCoins } = getMatchPrizeDetails(match);
                    return (
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#263049]">
                        <div>
                          <p className="text-[11px] text-[#8B95AD]">Prize pool</p>
                          <p className="font-[family-name:var(--font-mono)] text-base sm:text-lg font-bold text-[#FFC53D] tabular-nums">
                            {match.prizeCoins.toLocaleString('en-IN')}
                          </p>
                          <p className="text-[11px] text-[#8B95AD]">Coins</p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#8B95AD]">Per kill</p>
                          <p className="font-[family-name:var(--font-mono)] text-base sm:text-lg font-bold text-[#34D399] tabular-nums">
                            {perKillCoins > 0 ? perKillCoins.toLocaleString('en-IN') : 'Win'}
                          </p>
                          <p className="text-[11px] text-[#8B95AD]">
                            {perKillCoins > 0 ? 'Coins' : 'Only'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#8B95AD]">Entry</p>
                          <p className="font-[family-name:var(--font-mono)] text-base sm:text-lg font-bold text-[#EEF2FF] tabular-nums">
                            {match.coins.toLocaleString('en-IN')}
                          </p>
                          <p className="text-[11px] text-[#8B95AD]">Coins</p>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Footer: Winner / Verifying OR Slots + Action */}
                {match.winner ? (
                  <div className="pt-3 border-t border-[#263049] flex items-center gap-2 text-sm font-bold text-[#34D399]">
                    <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Winner: {match.winner} ({match.kills} kills)
                    </span>
                  </div>
                ) : statusFilter === 'Results' ? (
                  <div className="pt-3 border-t border-[#263049] flex items-center gap-2 text-sm font-semibold text-[#FFC53D]">
                    <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Match completed · Result verifying
                    </span>
                  </div>
                ) : (
                  <div className="space-y-3 pt-1">
                    <div className="space-y-1.5">
                      <div className="h-1.5 w-full bg-[#263049] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#FF3B5C] rounded-full transition-all duration-200"
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#8B95AD] tabular-nums">
                        <span>
                          {filled}/{match.slots} slots bhare
                        </span>
                        <span>{fillPct}%</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onJoinPress(match)}
                      className={`w-full min-h-[44px] rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
                        disabled
                          ? 'bg-[#263049] text-[#8B95AD] cursor-not-allowed'
                          : 'bg-[#FF3B5C] hover:bg-[#ff264b] active:scale-[0.99] text-white cursor-pointer'
                      }`}
                    >
                      {isJoined
                        ? 'Joined'
                        : isLive
                        ? 'Match chal raha hai'
                        : isFull
                        ? 'Slots full'
                        : 'Join Match'}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
