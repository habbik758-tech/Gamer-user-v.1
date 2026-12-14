export type NavTab = 'Matches' | 'My Matches' | 'Wallet' | 'Ranks' | 'Profile';

export type MatchStatus = 'Live' | 'Upcoming' | 'Results';

export type MatchMode = 'Solo' | 'Duo' | 'Squad' | 'Clash Squad';

export interface RankPrize {
  rank: string;
  coins: number;
}

export interface TournamentMatch {
  id: string;
  code: string;
  title: string;
  mode: MatchMode;
  map: string;
  prizeCoins: number;
  coins: number;
  perKillCoins?: number;
  rankPrizes?: RankPrize[];
  at: number;
  slots: number;
  filled: number;
  room?: string;
  pass?: string;
  winner?: string;
  kills?: number;
  userRank?: number;
  userKills?: number;
  userWonCoins?: number;
}

export interface UserProfile {
  phone: string;
  ign: string;
  uid: string;
  gameName: string;
  wa: string;
}

export type TransactionKind = 'Credit' | 'Debit';
export type TransactionStatus = 'Success' | 'Pending';
export type CoinBucket = 'Deposit' | 'Winning' | 'Deposit + Winning';

export interface WalletTransaction {
  id: string;
  kind: TransactionKind;
  text: string;
  amt: string;
  status: TransactionStatus;
  createdAt: number;
  coinBucket?: CoinBucket;
}

export interface LeaderboardEntry {
  name: string;
  kills: number;
  wonCoins: number;
}

export interface CoinPack {
  coins: number;
  label: string;
  bonus?: string;
}

export type ActiveModal =
  | { type: 'join'; match: TournamentMatch }
  | { type: 'addCoins' }
  | { type: 'redeem' }
  | { type: 'edit' }
  | { type: 'rules' }
  | null;
