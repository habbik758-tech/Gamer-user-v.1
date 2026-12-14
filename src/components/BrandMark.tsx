interface BrandMarkProps {
  size?: 'sm' | 'lg';
}

export function BrandMark({ size = 'sm' }: BrandMarkProps) {
  const isLarge = size === 'lg';
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={isLarge ? 32 : 24}
        height={isLarge ? 32 : 24}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M16 2L28 8V17C28 23.6 22.8 28.4 16 30C9.2 28.4 4 23.6 4 17V8L16 2Z"
          fill="#151B2B"
          stroke="#263049"
          strokeWidth="1.5"
        />
        <path
          d="M16 7L22 11.5V17.5C22 21.1 19.4 23.8 16 24.8C12.6 23.8 10 21.1 10 17.5V11.5L16 7Z"
          fill="#FF3B5C"
          fillOpacity="0.18"
          stroke="#FF3B5C"
          strokeWidth="1.5"
        />
        <circle cx="16" cy="16" r="2.5" fill="#FFC53D" />
      </svg>
      <span
        className={`font-[family-name:var(--font-display)] font-extrabold italic tracking-wider uppercase ${
          isLarge ? 'text-4xl leading-none' : 'text-xl leading-none'
        }`}
      >
        <span className="text-[#EEF2FF]">BATTLE</span>
        <span className="text-[#FF3B5C]">ZONE</span>
      </span>
    </span>
  );
}
