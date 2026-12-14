import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { SUPPORT_NUMBER } from '../data/tournaments';
import type { UserProfile } from '../types';

interface ProfileViewProps {
  user: UserProfile;
  onEditProfile: () => void;
  onOpenRules: () => void;
  onLogout: () => void;
}

export function ProfileView({
  user,
  onEditProfile,
  onOpenRules,
  onLogout,
}: ProfileViewProps) {
  const [copiedUid, setCopiedUid] = useState(false);

  const whatsappUrl = `https://wa.me/${SUPPORT_NUMBER}?text=${encodeURIComponent(
    `Help chahiye. UID: ${user.uid}`
  )}`;

  const handleCopyUid = async () => {
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // Clipboard may be restricted
    }
  };

  return (
    <section className="space-y-5">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold tracking-tight">
          Player Profile &amp; Support
        </h1>
        <p className="text-xs sm:text-sm text-[#8B95AD]">
          Free Fire account details, match rules aur support access.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Player Details Card */}
        <div className="bg-[#151B2B] border border-[#263049] rounded-2xl p-5 space-y-4">
          <div className="pb-3 border-b border-[#263049]">
            <p className="text-xs text-[#8B95AD]">In-Game Name</p>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#EEF2FF] mt-0.5">
              {user.ign}
            </h2>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-xs text-[#8B95AD]">Free Fire UID</dt>
              <dd className="flex items-center gap-2 font-[family-name:var(--font-mono)] font-bold text-[#EEF2FF] tabular-nums select-all">
                <span>{user.uid}</span>
                <button
                  type="button"
                  aria-label="Copy Free Fire UID"
                  onClick={handleCopyUid}
                  className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-lg border border-[#263049] text-[#8B95AD] hover:text-[#EEF2FF] cursor-pointer"
                >
                  {copiedUid ? (
                    <Check className="w-3.5 h-3.5 text-[#34D399]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-xs text-[#8B95AD]">Free Fire Game Name</dt>
              <dd className="font-semibold text-[#EEF2FF] select-all">
                {user.gameName || user.ign}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-xs text-[#8B95AD]">WhatsApp</dt>
              <dd className="font-[family-name:var(--font-mono)] font-medium text-[#EEF2FF] tabular-nums select-all">
                {user.wa}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-xs text-[#8B95AD]">Mobile</dt>
              <dd className="font-[family-name:var(--font-mono)] font-medium text-[#EEF2FF] tabular-nums select-all">
                {user.phone}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={onEditProfile}
            className="w-full min-h-[46px] rounded-xl bg-[#FF3B5C] hover:bg-[#ff264b] active:scale-[0.99] text-white font-bold text-sm transition-all cursor-pointer whitespace-nowrap"
          >
            Edit Profile
          </button>
        </div>

        {/* Support & Rules Card */}
        <div className="bg-[#151B2B] border border-[#263049] rounded-2xl p-5 space-y-3.5">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-[#EEF2FF]">
            Support &amp; Rules
          </h2>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[46px] rounded-xl bg-[#FFC53D] hover:bg-[#f5b92a] text-[#1A1300] font-bold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <span>WhatsApp Support</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>

          <p className="text-xs text-[#8B95AD] tabular-nums select-all">
            Support number: +{SUPPORT_NUMBER}
          </p>

          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={onOpenRules}
              className="w-full min-h-[46px] rounded-xl border border-[#263049] hover:border-[#8B95AD] text-[#EEF2FF] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Rules &amp; Regulations
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="w-full min-h-[46px] rounded-xl border border-[#263049] hover:border-[#FF3B5C]/70 text-[#8B95AD] hover:text-[#FF3B5C] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
