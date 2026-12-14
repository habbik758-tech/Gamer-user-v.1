import { useCallback, useEffect, useState } from 'react';
import {
  createInitialMatches,
  ensureUpcomingMatches,
} from '../data/tournaments';
import type {
  CoinBucket,
  TournamentMatch,
  TransactionKind,
  TransactionStatus,
  UserProfile,
  WalletTransaction,
} from '../types';

const STORAGE_KEY = 'battlezone_coins_state_v8';
const PREV_V7_KEY = 'battlezone_coins_state_v7';
const LEGACY_KEYS = [
  'battlezone_coins_state_v6',
  'battlezone_coins_state_v5',
  'battlezone_coins_state_v4',
  'battlezone_coins_state_v3',
  'battlezone_coins_state_v2',
  'battlezone_demo_state_v1',
];

interface PersistedState {
  matches: TournamentMatch[];
  user: UserProfile | null;
  depositCoins: number;
  winningCoins: number;
  joinedIds: Record<string, boolean>;
  extraSlots: Record<string, number>;
  transactions: WalletTransaction[];
}

function getDefaultState(user: UserProfile | null = null): PersistedState {
  const now = Date.now();
  return {
    matches: createInitialMatches(now),
    user,
    depositCoins: 0,
    winningCoins: 0,
    joinedIds: { m1: true, m6: true },
    extraSlots: {},
    transactions: [],
  };
}

function migrateUserFromLegacy(): UserProfile | null {
  for (const key of LEGACY_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as { user?: UserProfile | null };
      if (parsed.user) {
        return {
          ...parsed.user,
          gameName: parsed.user.gameName || parsed.user.ign,
        };
      }
    } catch {
      // Ignore malformed legacy storage
    }
  }
  return null;
}

function loadState(): PersistedState {
  const now = Date.now();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const v7Raw = localStorage.getItem(PREV_V7_KEY);
      if (v7Raw) {
        const v7 = JSON.parse(v7Raw) as Partial<PersistedState>;
        const baseMatches =
          Array.isArray(v7.matches) && v7.matches.length > 0
            ? v7.matches
            : createInitialMatches(now);
        const filteredTx = Array.isArray(v7.transactions)
          ? v7.transactions.filter((tx) => tx.id !== 'tx-winning-75m')
          : [];
        return {
          matches: ensureUpcomingMatches(baseMatches, now),
          user: v7.user
            ? { ...v7.user, gameName: v7.user.gameName || v7.user.ign }
            : null,
          depositCoins:
            typeof v7.depositCoins === 'number' ? Math.max(0, v7.depositCoins) : 0,
          winningCoins: 0,
          joinedIds: v7.joinedIds ?? { m1: true, m6: true },
          extraSlots: v7.extraSlots ?? {},
          transactions: filteredTx,
        };
      }
      return getDefaultState(migrateUserFromLegacy());
    }

    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const baseMatches =
      Array.isArray(parsed.matches) && parsed.matches.length > 0
        ? parsed.matches
        : createInitialMatches(now);

    return {
      matches: ensureUpcomingMatches(baseMatches, now),
      user: parsed.user
        ? { ...parsed.user, gameName: parsed.user.gameName || parsed.user.ign }
        : null,
      depositCoins:
        typeof parsed.depositCoins === 'number' ? Math.max(0, parsed.depositCoins) : 0,
      winningCoins:
        typeof parsed.winningCoins === 'number' ? Math.max(0, parsed.winningCoins) : 0,
      joinedIds: parsed.joinedIds ?? { m1: true, m6: true },
      extraSlots: parsed.extraSlots ?? {},
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
    };
  } catch {
    return getDefaultState();
  }
}

export function useBattleZoneState() {
  const [state, setState] = useState<PersistedState>(loadState);
  const [now, setNow] = useState(() => Date.now());
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const syncNow = () => {
      const current = Date.now();
      setNow(current);
      setState((prev) => {
        const nextMatches = ensureUpcomingMatches(prev.matches, current);
        return nextMatches === prev.matches
          ? prev
          : { ...prev, matches: nextMatches };
      });
    };

    const timer = window.setInterval(syncNow, 1000);
    window.addEventListener('focus', syncNow);
    document.addEventListener('visibilitychange', syncNow);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncNow);
      document.removeEventListener('visibilitychange', syncNow);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const matches: TournamentMatch[] = state.matches;
  const totalCoins = state.depositCoins + state.winningCoins;

  const getFilledSlots = useCallback(
    (match: TournamentMatch) => match.filled + (state.extraSlots[match.id] || 0),
    [state.extraSlots]
  );

  const pushTransaction = (
    prev: PersistedState,
    kind: TransactionKind,
    text: string,
    amt: string,
    status: TransactionStatus = 'Success',
    coinBucket?: CoinBucket
  ): WalletTransaction[] => [
    {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kind,
      text,
      amt,
      status,
      createdAt: Date.now(),
      coinBucket,
    },
    ...prev.transactions,
  ];

  const login = useCallback((profile: UserProfile) => {
    setState((prev) => ({ ...prev, user: profile }));
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, user: null }));
  }, []);

  const updateProfile = useCallback(
    (ign: string, uid: string, gameName: string, wa: string): string | null => {
      if (!ign.trim() || !/^\d{8,12}$/.test(uid) || !gameName.trim() || !/^\d{10}$/.test(wa)) {
        return 'IGN, 8 se 12 digit UID, Free Fire Game Name aur 10 digit WhatsApp number likhein.';
      }
      setState((prev) =>
        prev.user
          ? {
              ...prev,
              user: {
                ...prev.user,
                ign: ign.trim(),
                uid,
                gameName: gameName.trim(),
                wa,
              },
            }
          : prev
      );
      setToast('Profile save ho gayi.');
      return null;
    },
    []
  );

  const joinMatch = useCallback(
    (match: TournamentMatch): { ok: boolean; err?: string } => {
      const currentNow = Date.now();
      const filled = getFilledSlots(match);
      if (state.joinedIds[match.id] || match.winner || currentNow >= match.at || filled >= match.slots) {
        setToast('Is match me ab join nahi ho sakta.');
        return { ok: true };
      }

      if (totalCoins < match.coins) {
        return { ok: false, err: 'Coins kam hain. Wallet se coins deposit karein.' };
      }

      setState((prev) => {
        const fromDeposit = Math.min(prev.depositCoins, match.coins);
        const fromWinning = match.coins - fromDeposit;
        const coinBucket: CoinBucket =
          fromDeposit > 0 && fromWinning > 0
            ? 'Deposit + Winning'
            : fromDeposit > 0
            ? 'Deposit'
            : 'Winning';

        return {
          ...prev,
          depositCoins: prev.depositCoins - fromDeposit,
          winningCoins: prev.winningCoins - fromWinning,
          joinedIds: { ...prev.joinedIds, [match.id]: true },
          extraSlots: { ...prev.extraSlots, [match.id]: (prev.extraSlots[match.id] || 0) + 1 },
          transactions: pushTransaction(
            prev,
            'Debit',
            `Entry: ${match.title}`,
            `-${match.coins.toLocaleString('en-IN')} Coins`,
            'Success',
            coinBucket
          ),
        };
      });

      setToast('Join ho gaya! "My Matches" me dekhein.');
      return { ok: true };
    },
    [getFilledSlots, state.joinedIds, totalCoins]
  );

  const addCoins = useCallback((coinsAmount: number, label: string): string | null => {
    if (!Number.isInteger(coinsAmount) || coinsAmount < 1 || coinsAmount > 50000) {
      return '1 se 50,000 Coins tak deposit karein.';
    }
    setState((prev) => ({
      ...prev,
      depositCoins: prev.depositCoins + coinsAmount,
      transactions: pushTransaction(
        prev,
        'Credit',
        label,
        `+${coinsAmount.toLocaleString('en-IN')} Coins`,
        'Success',
        'Deposit'
      ),
    }));
    setToast(`${coinsAmount.toLocaleString('en-IN')} Deposit Coins add ho gaye.`);
    return null;
  }, []);

  const redeemCoins = useCallback(
    (amountStr: string, via: string, upi: string): string | null => {
      const amount = Number(amountStr);
      const channel = via || 'Redeem Code';
      if (!Number.isInteger(amount) || amount < 100) {
        return 'Kam se kam 100 Winning Coins redeem kar sakte hain.';
      }
      if (amount > state.winningCoins) {
        return `Sirf Winning Coins redeem ho sakte hain. Winning balance: ${state.winningCoins.toLocaleString('en-IN')} Coins.`;
      }
      if (channel === 'UPI' && !/^[\w.-]+@\w+$/.test(upi || '')) {
        return 'Sahi UPI ID likhein, jaise naam@bank.';
      }
      setState((prev) => ({
        ...prev,
        winningCoins: prev.winningCoins - amount,
        transactions: pushTransaction(
          prev,
          'Debit',
          `Redeem (${channel})`,
          `-${amount.toLocaleString('en-IN')} Coins`,
          'Pending',
          'Winning'
        ),
      }));
      setToast('Winning Coins redeem request bhej di gayi.');
      return null;
    },
    [state.winningCoins]
  );

  return {
    user: state.user,
    coins: totalCoins,
    depositCoins: state.depositCoins,
    winningCoins: state.winningCoins,
    joinedIds: state.joinedIds,
    transactions: state.transactions,
    matches,
    now,
    toast,
    setToast,
    getFilledSlots,
    login,
    logout,
    updateProfile,
    joinMatch,
    addCoins,
    redeemCoins,
  };
}
