import { useState } from 'react';
import { Check, Clock, Copy, Lock, Trophy, Unlock } from 'lucide-react';
import {
  formatCountdown,
  formatMatchTime,
  formatModeTag,
  formatShortClock,
  MATCH_DURATION_MS,
  ROOM_UNLOCK_WINDOW_MS,
} from '../data/tournaments';
import type { TournamentMatch } from '../types';

interface MyMatchesViewProps {
  matches: TournamentMatch[];
  joinedIds: Record<string, boolean>;
  now: number;
  onBrowseMatches: () => void;
}

export function MyMatchesView({
  matches,
  joinedIds,
  now,
  onBrowseMatches,
}: MyMatchesViewProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const myMatches = matches
    .filter((m) => joinedIds[m.id])
    .sort((a, b) => {
      const aDone = a.winner ? 1 : 0;
      const bDone = b.winner ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      return b.at - a.at;
    });

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      window.setTimeout(() => setCopiedKey((prev) => (prev === label ? null : prev)), 2000);
    } catch {
      // Clipboard may be restricted in some environments
    }
  };

  return (
    <section className="space-y-5">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold tracking-tight">
          My Contested Matches
        </h1>
        <p className="text-xs sm:text-sm text-[#8B95AD]">
          Room ID aur Password match se 10 min pehle khulta hai; match ke baad yahin result dikhta hai.
        </p>
      </div>

      {myMatches.length === 0 ? (
        <div className="bg-[#151B2B] border border-[#263049] rounded-2xl p-8 text-center space-y-4">
          <p className="text-sm text-[#8B95AD]">
            Aapne abhi koi match join nahi kiya.
          </p>
          <button
            type="button"
            onClick={onBrowseMatches}
            className="min-h-[44px] px-5 rounded-xl bg-[#FF3B5C] hover:bg-[#ff264b] text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            Matches dekhein
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myMatches.map((match) => {
            const timeLeft = match.at - now;
            const isResultDeclared = Boolean(match.winner);
            const isResultPending = !isResultDeclared && timeLeft <= -MATCH_DURATION_MS;
            const unlocked = !isResultDeclared && !isResultPending && timeLeft <= ROOM_UNLOCK_WINDOW_MS;

            const statusLabel = isResultDeclared
              ? 'Match completed'
              : isResultPending
              ? 'Match khatam · Result pending'
              : timeLeft > 0
              ? `Match shuru hoga: ${formatCountdown(timeLeft)}`
              : 'Match LIVE hai';

            const boxTone = isResultDeclared || unlocked
              ? 'border-[#34D399]/70 bg-[#0B0F19]/60'
              : isResultPending
              ? 'border-[#8B95AD]/50 bg-[#0B0F19]/50'
              : 'border-[#FFC53D]/50 bg-[#0B0F19]/40';

            return (
              <article
                key={match.id}
                className="bg-[#151B2B] border border-[#263049] rounded-2xl p-5 space-y-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#8B95AD]">
                    <span className="font-bold text-[#FF3B5C]">
                      {formatModeTag(match.mode)} <span aria-hidden="true">·</span> {match.map}
                    </span>
                    <span className="tabular-nums">{formatMatchTime(match.at)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#EEF2FF]">
                      {match.title}
                    </h2>
                    <button
                      type="button"
                      aria-label={`Copy match code ${match.code}`}
                      onClick={() => handleCopy(`${match.id}-code`, match.code)}
                      className="min-h-[32px] px-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#263049] hover:border-[#FFC53D]/60 text-xs font-[family-name:var(--font-mono)] font-bold text-[#FFC53D] tabular-nums shrink-0 cursor-pointer"
                    >
                      <span>{match.code}</span>
                      {copiedKey === `${match.id}-code` ? (
                        <Check className="w-3.5 h-3.5 text-[#34D399]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#8B95AD]" />
                      )}
                    </button>
                  </div>
                  <p
                    className={`text-xs font-[family-name:var(--font-mono)] tabular-nums ${
                      isResultDeclared
                        ? 'text-[#34D399] font-semibold'
                        : timeLeft <= 0 && !isResultPending
                        ? 'text-[#FF3B5C] font-bold'
                        : 'text-[#8B95AD]'
                    }`}
                  >
                    {statusLabel}
                  </p>
                </div>

                {/* Room Credentials / Match Result Vault */}
                <div className={`rounded-xl border border-dashed p-4 ${boxTone}`}>
                  {isResultDeclared ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#34D399]">
                        <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Match Result</span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="space-y-0.5">
                          <span className="block text-[#8B95AD]">Winner</span>
                          <p className="font-bold text-sm text-[#EEF2FF] truncate">
                            {match.winner}
                          </p>
                          <p className="text-[#8B95AD] font-[family-name:var(--font-mono)] tabular-nums">
                            {match.kills ?? 0} kills
                          </p>
                        </div>

                        <div className="space-y-0.5">
                          <span className="block text-[#8B95AD]">Your Result</span>
                          <p className="font-bold text-sm text-[#EEF2FF] font-[family-name:var(--font-mono)] tabular-nums">
                            {match.userRank ? `#${match.userRank}` : 'Played'}
                            {typeof match.userKills === 'number' ? ` · ${match.userKills} kills` : ''}
                          </p>
                          <p
                            className={`font-[family-name:var(--font-mono)] font-bold tabular-nums ${
                              (match.userWonCoins ?? 0) > 0 ? 'text-[#34D399]' : 'text-[#8B95AD]'
                            }`}
                          >
                            +{(match.userWonCoins ?? 0).toLocaleString('en-IN')} Winning Coins
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : isResultPending ? (
                    <div className="flex flex-col items-center text-center py-2 space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#EEF2FF]">
                        <Clock className="w-4 h-4 text-[#FFC53D]" aria-hidden="true" />
                        <span>Result Pending</span>
                      </div>
                      <p className="text-xs text-[#8B95AD]">
                        Match khatam ho chuka hai. Verify hone par result yahin dikhega.
                      </p>
                    </div>
                  ) : unlocked ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#34D399]">
                        <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Room credentials unlocked</span>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <span className="block text-xs text-[#8B95AD]">Room ID</span>
                          <div className="flex items-center gap-2">
                            <span className="font-[family-name:var(--font-mono)] text-xl font-bold text-[#FFC53D] tracking-widest tabular-nums select-all">
                              {match.room || 'N/A'}
                            </span>
                            {match.room && (
                              <button
                                type="button"
                                aria-label="Copy Room ID"
                                onClick={() => handleCopy(`${match.id}-room`, match.room!)}
                                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#263049] text-[#8B95AD] hover:text-[#EEF2FF] cursor-pointer"
                              >
                                {copiedKey === `${match.id}-room` ? (
                                  <Check className="w-4 h-4 text-[#34D399]" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="block text-xs text-[#8B95AD]">Password</span>
                          <div className="flex items-center gap-2">
                            <span className="font-[family-name:var(--font-mono)] text-xl font-bold text-[#FFC53D] tracking-widest tabular-nums select-all">
                              {match.pass || 'N/A'}
                            </span>
                            {match.pass && (
                              <button
                                type="button"
                                aria-label="Copy Room Password"
                                onClick={() => handleCopy(`${match.id}-pass`, match.pass!)}
                                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#263049] text-[#8B95AD] hover:text-[#EEF2FF] cursor-pointer"
                              >
                                {copiedKey === `${match.id}-pass` ? (
                                  <Check className="w-4 h-4 text-[#34D399]" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-center py-2 space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#EEF2FF]">
                        <Lock className="w-4 h-4 text-[#FFC53D]" aria-hidden="true" />
                        <span>Room locked</span>
                      </div>
                      <p className="text-xs text-[#8B95AD] font-[family-name:var(--font-mono)] tabular-nums">
                        {formatShortClock(match.at - ROOM_UNLOCK_WINDOW_MS)} par khulega{' '}
                        <span aria-hidden="true">·</span>{' '}
                        {formatCountdown(timeLeft - ROOM_UNLOCK_WINDOW_MS)} baad
                      </p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
