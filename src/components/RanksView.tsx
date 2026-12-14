import { computePlayerStatsAndLeaderboard } from '../data/tournaments';
import type { TournamentMatch, UserProfile, WalletTransaction } from '../types';

interface RanksViewProps {
  user: UserProfile;
  matches: TournamentMatch[];
  joinedIds: Record<string, boolean>;
  transactions: WalletTransaction[];
  coins: number;
  winningCoins: number;
}

export function RanksView({
  user,
  matches,
  joinedIds,
  transactions,
  coins,
  winningCoins,
}: RanksViewProps) {
  const { totalMatches, totalKills, totalCoinsWon, playerRank, leaderboard } =
    computePlayerStatsAndLeaderboard({
      user,
      matches,
      joinedIds,
      transactions,
      winningCoins,
    });

  return (
    <section className="space-y-5">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold tracking-tight">
          Ranks &amp; Player Stats
        </h1>
        <p className="text-xs sm:text-sm text-[#8B95AD]">
          Aapka live tournament record aur automatic Global Leaderboard rank.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Player Stats */}
        <div className="lg:col-span-5 bg-[#151B2B] border border-[#263049] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-[#EEF2FF]">
              Aapke stats
            </h2>
            <span className="font-[family-name:var(--font-mono)] text-sm font-bold text-[#FFC53D] tabular-nums">
              Rank #{playerRank}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#263049]">
            <div>
              <p className="text-xs text-[#8B95AD]">Matches</p>
              <p className="font-[family-name:var(--font-mono)] text-2xl font-bold text-[#EEF2FF] tabular-nums mt-0.5">
                {totalMatches}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8B95AD]">Kills</p>
              <p className="font-[family-name:var(--font-mono)] text-2xl font-bold text-[#EEF2FF] tabular-nums mt-0.5">
                {totalKills}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8B95AD]">Coins won</p>
              <p className="font-[family-name:var(--font-mono)] text-lg sm:text-2xl font-bold text-[#34D399] tabular-nums mt-0.5 truncate">
                {totalCoinsWon.toLocaleString('en-IN')}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8B95AD]">Wallet Coins</p>
              <p className="font-[family-name:var(--font-mono)] text-lg sm:text-2xl font-bold text-[#FFC53D] tabular-nums mt-0.5 truncate">
                {coins.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        {/* Global Leaderboard */}
        <div className="lg:col-span-7 bg-[#151B2B] border border-[#263049] rounded-2xl p-5 space-y-3">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-[#EEF2FF]">
            Global Leaderboard
          </h2>

          <ol className="divide-y divide-[#263049]">
            {leaderboard.map((player, index) => (
              <li
                key={player.isCurrentUser ? 'current-user' : player.name}
                className={`py-3.5 flex items-center gap-4 ${
                  player.isCurrentUser
                    ? 'bg-[#FF3B5C]/10 -mx-3 px-3 rounded-xl border border-[#FF3B5C]/30'
                    : ''
                }`}
              >
                <span
                  className={`font-[family-name:var(--font-mono)] text-base font-bold w-8 tabular-nums shrink-0 ${
                    index < 3 ? 'text-[#FFC53D]' : 'text-[#8B95AD]'
                  }`}
                >
                  #{index + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#EEF2FF] truncate">
                    {player.name}
                    {player.isCurrentUser && (
                      <span className="ml-2 text-xs font-semibold text-[#FF3B5C]">
                        (You)
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[#8B95AD] tabular-nums">
                    {player.kills} kills
                  </p>
                </div>
                <span className="font-[family-name:var(--font-mono)] text-sm font-bold text-[#FFC53D] tabular-nums shrink-0">
                  {player.wonCoins.toLocaleString('en-IN')} Coins
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
