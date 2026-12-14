import { useState, type FormEvent } from 'react';
import { ShieldCheck, KeyRound, Trophy, Coins } from 'lucide-react';
import type { UserProfile } from '../types';
import { BrandMark } from './BrandMark';

interface AuthScreenProps {
  onDone: (user: UserProfile) => void;
}

export function AuthScreen({ onDone }: AuthScreenProps) {
  const [mode, setMode] = useState<'Login' | 'Sign Up'>('Login');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [ign, setIgn] = useState('');
  const [uid, setUid] = useState('');
  const [error, setError] = useState('');

  const handleSwitchMode = (nextMode: 'Login' | 'Sign Up') => {
    setMode(nextMode);
    setOtpSent(false);
    setOtp('');
    setError('');
  };

  const handleSendOtp = () => {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError('10 digit ka sahi mobile number likhein.');
      return;
    }
    if (mode === 'Sign Up' && (!ign.trim() || !/^\d{8,12}$/.test(uid))) {
      setError('In-Game Name aur 8 se 12 digit ka UID likhein.');
      return;
    }
    setError('');
    setOtpSent(true);
  };

  const handleVerify = () => {
    if (otp !== '1234') {
      setError('OTP galat hai. Demo OTP 1234 hai.');
      return;
    }
    onDone({
      phone,
      ign: ign.trim() || 'DemoPlayer',
      uid: uid || '2847561930',
      gameName: ign.trim() || 'DemoPlayer',
      wa: phone,
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (otpSent) {
      handleVerify();
    } else {
      handleSendOtp();
    }
  };

  const handleQuickDemo = () => {
    setPhone('9876543210');
    if (mode === 'Sign Up') {
      setIgn('ViperDemo');
      setUid('2847561930');
    }
    setOtp('1234');
    setOtpSent(true);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#EEF2FF] flex flex-col justify-center px-4 py-8 lg:px-8">
      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Showcase Column (Desktop prominent, concise above form on mobile) */}
        <div className="lg:col-span-6 space-y-6">
          <BrandMark size="lg" />
          <div className="space-y-3">
            <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-extrabold tracking-tight text-balance leading-[1.05]">
              Free Fire Tournaments.
              <span className="block text-[#FFC53D]">Join karo, khelo, rank badhao.</span>
            </h1>
            <p className="text-[#8B95AD] text-sm sm:text-base max-w-md leading-relaxed">
              Daily Solo, Duo, Squad aur Clash Squad lobbies me entry lo, match se 10 minute pehle Room ID &amp; Password pao, aur jeeto Battle Coins.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2 border-t border-[#263049] max-w-md">
            <div>
              <div className="flex items-center gap-1.5 text-[#FFC53D] text-xs font-semibold mb-1">
                <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Prize Pool</span>
              </div>
              <p className="font-[family-name:var(--font-mono)] text-xl font-bold tabular-nums text-[#EEF2FF]">
                94k+ Coins
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[#34D399] text-xs font-semibold mb-1">
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Room Access</span>
              </div>
              <p className="font-[family-name:var(--font-mono)] text-xl font-bold tabular-nums text-[#EEF2FF]">
                10m Prior
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[#FF3B5C] text-xs font-semibold mb-1">
                <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Min Entry</span>
              </div>
              <p className="font-[family-name:var(--font-mono)] text-xl font-bold tabular-nums text-[#EEF2FF]">
                15 Coins
              </p>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto lg:ml-auto">
          <div className="bg-[#151B2B] border border-[#263049] rounded-2xl p-6 space-y-5">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#0B0F19] border border-[#263049] rounded-xl">
              {(['Login', 'Sign Up'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => handleSwitchMode(tab)}
                  className={`min-h-[44px] rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${
                    mode === tab
                      ? 'bg-[#FF3B5C] text-white'
                      : 'text-[#8B95AD] hover:text-[#EEF2FF]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="auth-phone" className="block text-xs font-medium text-[#8B95AD]">
                  Mobile number
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="9876543210"
                  className="w-full min-h-[46px] bg-[#0B0F19] border border-[#263049] rounded-xl px-3.5 text-sm text-[#EEF2FF] placeholder-[#8B95AD]/50 font-[family-name:var(--font-mono)] tabular-nums"
                />
              </div>

              {mode === 'Sign Up' && (
                <>
                  <div className="space-y-1.5">
                    <label htmlFor="auth-ign" className="block text-xs font-medium text-[#8B95AD]">
                      Free Fire In-Game Name
                    </label>
                    <input
                      id="auth-ign"
                      type="text"
                      value={ign}
                      onChange={(e) => setIgn(e.target.value)}
                      placeholder="Aapka IGN"
                      className="w-full min-h-[46px] bg-[#0B0F19] border border-[#263049] rounded-xl px-3.5 text-sm text-[#EEF2FF] placeholder-[#8B95AD]/50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="auth-uid" className="block text-xs font-medium text-[#8B95AD]">
                      Free Fire UID
                    </label>
                    <input
                      id="auth-uid"
                      type="text"
                      inputMode="numeric"
                      maxLength={12}
                      value={uid}
                      onChange={(e) => setUid(e.target.value.replace(/\D/g, '').slice(0, 12))}
                      placeholder="2847561930"
                      className="w-full min-h-[46px] bg-[#0B0F19] border border-[#263049] rounded-xl px-3.5 text-sm text-[#EEF2FF] placeholder-[#8B95AD]/50 font-[family-name:var(--font-mono)] tabular-nums"
                    />
                  </div>
                </>
              )}

              {otpSent && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="auth-otp" className="font-medium text-[#8B95AD]">
                      OTP (demo: 1234)
                    </label>
                    <span className="text-[#FFC53D] font-semibold">Demo code: 1234</span>
                  </div>
                  <input
                    id="auth-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="1234"
                    className="w-full min-h-[46px] bg-[#0B0F19] border border-[#263049] rounded-xl px-3.5 text-sm text-[#EEF2FF] placeholder-[#8B95AD]/50 font-[family-name:var(--font-mono)] tracking-[0.35em] tabular-nums"
                  />
                </div>
              )}

              {error && (
                <p role="alert" className="text-xs font-medium text-[#FF3B5C]">
                  Error: {error}
                </p>
              )}

              <div className="space-y-2.5 pt-1">
                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-xl bg-[#FF3B5C] hover:bg-[#ff264b] active:scale-[0.99] text-white font-bold text-sm transition-all cursor-pointer whitespace-nowrap"
                >
                  {otpSent ? 'Verify karein' : 'OTP bhejein'}
                </button>

                {!otpSent && (
                  <button
                    type="button"
                    onClick={handleQuickDemo}
                    className="w-full min-h-[44px] rounded-xl border border-[#263049] hover:border-[#FFC53D]/60 text-xs font-semibold text-[#8B95AD] hover:text-[#FFC53D] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Fill Demo Details (9876543210 / OTP 1234)
                  </button>
                )}
              </div>
            </form>

            <div className="flex items-start gap-2 pt-3 border-t border-[#263049] text-xs text-[#8B95AD]">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#8B95AD] mt-0.5" aria-hidden="true" />
              <p>Demo app. Asli OTP ya payment nahi hota. Garena se juda hua nahi hai.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
