import { useState } from 'react';
import {
  Crosshair,
  Gamepad2,
  Trophy,
  User,
  Wallet as WalletIcon,
} from 'lucide-react';
import { ActionSheetModal } from './components/ActionSheetModal';
import { AuthScreen } from './components/AuthScreen';
import { BrandMark } from './components/BrandMark';
import { MatchesView } from './components/MatchesView';
import { MyMatchesView } from './components/MyMatchesView';
import { ProfileView } from './components/ProfileView';
import { RanksView } from './components/RanksView';
import { WalletView } from './components/WalletView';
import { useBattleZoneState } from './hooks/useBattleZoneState';
import type {
  ActiveModal,
  MatchMode,
  MatchStatus,
  NavTab,
  TransactionKind,
} from './types';

const NAV_ITEMS: { id: NavTab; label: string; Icon: typeof Gamepad2 }[] = [
  { id: 'Matches', label: 'Matches', Icon: Gamepad2 },
  { id: 'My Matches', label: 'My Matches', Icon: Crosshair },
  { id: 'Wallet', label: 'Wallet', Icon: WalletIcon },
  { id: 'Ranks', label: 'Ranks', Icon: Trophy },
  { id: 'Profile', label: 'Profile', Icon: User },
];

export default function App() {
  const {
    user,
    coins,
    depositCoins,
    winningCoins,
    joinedIds,
    transactions,
    matches,
    now,
    toast,
    getFilledSlots,
    login,
    logout,
    updateProfile,
    joinMatch,
    addCoins,
    redeemCoins,
  } = useBattleZoneState();

  const [activeTab, setActiveTab] = useState<NavTab>('Matches');
  const [statusFilter, setStatusFilter] = useState<MatchStatus>('Upcoming');
  const [modeFilter, setModeFilter] = useState<'All' | MatchMode>('All');
  const [txFilter, setTxFilter] = useState<'All' | TransactionKind>('All');
  const [modal, setModal] = useState<ActiveModal>(null);

  if (!user) {
    return <AuthScreen onDone={login} />;
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#EEF2FF] flex flex-col">
      {/* Top Bar: 3-Zone Contract */}
      <header className="sticky top-0 z-30 h-14 bg-[#0B0F19]/90 backdrop-blur-md border-b border-[#263049]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('Matches')}
            className="cursor-pointer whitespace-nowrap shrink-0"
            aria-label="BattleZone Home"
          >
            <BrandMark size="sm" />
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_ITEMS.map(({ id, label }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`min-h-[40px] px-1 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[#EEF2FF] border-[#FF3B5C]'
                      : 'text-[#8B95AD] border-transparent hover:text-[#EEF2FF]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setActiveTab('Wallet')}
            aria-label="Open Coins Wallet"
            className="min-h-[40px] px-3.5 rounded-xl bg-[#151B2B] border border-[#263049] hover:border-[#FFC53D]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0 font-[family-name:var(--font-mono)] text-xs sm:text-sm font-bold tabular-nums inline-flex items-center gap-2.5"
          >
            <WalletIcon className="w-4 h-4 text-[#EEF2FF] shrink-0" aria-hidden="true" />
            <span className="text-[#263049]" aria-hidden="true">|</span>
            <span className="text-[#FFC53D]">{coins.toLocaleString('en-IN')}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-12">
        {activeTab === 'Matches' && (
          <MatchesView
            matches={matches}
            now={now}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            modeFilter={modeFilter}
            onModeChange={setModeFilter}
            joinedIds={joinedIds}
            getFilledSlots={getFilledSlots}
            onJoinPress={(match) => setModal({ type: 'join', match })}
          />
        )}

        {activeTab === 'My Matches' && (
          <MyMatchesView
            matches={matches}
            joinedIds={joinedIds}
            now={now}
            onBrowseMatches={() => setActiveTab('Matches')}
          />
        )}

        {activeTab === 'Wallet' && (
          <WalletView
            coins={coins}
            depositCoins={depositCoins}
            winningCoins={winningCoins}
            transactions={transactions}
            txFilter={txFilter}
            onTxFilterChange={setTxFilter}
            onOpenAddCoins={() => setModal({ type: 'addCoins' })}
            onOpenRedeem={() => setModal({ type: 'redeem' })}
          />
        )}

        {activeTab === 'Ranks' && (
          <RanksView
            user={user}
            matches={matches}
            joinedIds={joinedIds}
            transactions={transactions}
            coins={coins}
            winningCoins={winningCoins}
          />
        )}

        {activeTab === 'Profile' && (
          <ProfileView
            user={user}
            onEditProfile={() => setModal({ type: 'edit' })}
            onOpenRules={() => setModal({ type: 'rules' })}
            onLogout={() => {
              logout();
              setActiveTab('Matches');
            }}
          />
        )}
      </main>

      {/* Toast Banner */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-4 right-4 sm:left-auto sm:right-6 bottom-20 md:bottom-6 sm:max-w-sm z-40 bg-[#151B2B] border border-[#FFC53D]/60 text-[#EEF2FF] text-sm font-semibold px-4 py-3 rounded-xl shadow-lg"
        >
          {toast}
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#151B2B]/95 backdrop-blur-md border-t border-[#263049]"
      >
        <div className="grid grid-cols-5 h-full">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
                  active ? 'text-[#FF3B5C]' : 'text-[#8B95AD] hover:text-[#EEF2FF]'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[10px] font-bold tracking-tight whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Action Sheets / Modals */}
      <ActionSheetModal
        modal={modal}
        user={user}
        coins={coins}
        depositCoins={depositCoins}
        winningCoins={winningCoins}
        onClose={() => setModal(null)}
        onJoinMatch={joinMatch}
        onAddCoins={addCoins}
        onRedeemCoins={redeemCoins}
        onSaveProfile={updateProfile}
      />
    </div>
  );
}
