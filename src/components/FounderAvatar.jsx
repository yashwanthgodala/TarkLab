import { DEFAULT_FOUNDER } from '../utils/founderProfile.js';

function HairShape({ style }) {
  switch (style) {
    case 'bun':
      return (
        <g fill="#1e2430">
          <circle cx="56" cy="18" r="5" />
          <path d="M46 31c0-7 4.5-11 10-11s10 4 10 11c-2.5-3-5.5-4.5-10-4.5S48.5 28 46 31z" />
        </g>
      );
    case 'curly':
      return (
        <g fill="#1e2430">
          <circle cx="48" cy="24" r="4.5" />
          <circle cx="54" cy="20.5" r="4.8" />
          <circle cx="60" cy="21" r="4.8" />
          <circle cx="65" cy="25" r="4.2" />
          <path d="M46 29c0-5 4-8 10-8s10 3 10 8c-2-2.5-5-3.5-10-3.5S48 26.5 46 29z" />
        </g>
      );
    case 'fade':
      return (
        <g fill="#1e2430">
          <path d="M47 26.5c0-4.5 4-7.5 9-7.5s9 3 9 7.5c-2.5-1.5-5.5-2-9-2s-6.5.5-9 2z" />
        </g>
      );
    case 'short':
    default:
      return (
        <path
          d="M46 30c0-7 4.2-10.5 10-10.5S66 23 66 30c-2-3-5-4.2-10-4.2S48 27 46 30z"
          fill="#1e2430"
        />
      );
  }
}

function AccessoryShape({ accessory, outfitColor }) {
  if (accessory === 'glasses') {
    return (
      <g fill="none" stroke="#94a3b8" strokeWidth="1.2">
        <rect x="49.5" y="29" width="5.2" height="4" rx="1.2" />
        <rect x="57.3" y="29" width="5.2" height="4" rx="1.2" />
        <line x1="54.7" y1="31" x2="57.3" y2="31" />
      </g>
    );
  }
  if (accessory === 'headset') {
    return (
      <g>
        <path
          d="M45 31a11 11 0 0 1 22 0"
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <rect x="43.5" y="29.5" width="3" height="6" rx="1.2" fill="#38bdf8" />
        <rect x="65.5" y="29.5" width="3" height="6" rx="1.2" fill="#38bdf8" />
        <path
          d="M66 35.5c-1.5 2.5-4 3-7 3"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (accessory === 'cap') {
    return (
      <g>
        <path d="M45.5 27.5c0-5.5 4.8-9 10.5-9s10.5 3.5 10.5 9z" fill={outfitColor} />
        <path d="M45.5 27.5h24.5l-1.5 2.2H45.5z" fill="#0f172a" opacity="0.55" />
      </g>
    );
  }
  return null;
}

function BusinessBackdrop({ business, state }) {
  if (business === 'clothing') {
    return (
      <g>
        {/* Studio rack */}
        <line x1="12" y1="22" x2="35" y2="22" stroke="#475569" strokeWidth="1.6" />
        <line x1="14" y1="22" x2="14" y2="54" stroke="#334155" strokeWidth="1.6" />
        <line x1="33" y1="22" x2="33" y2="54" stroke="#334155" strokeWidth="1.6" />
        <path d="M17 24h6v13h-6z" fill="#38bdf8" opacity="0.55" rx="1" />
        <path d="M24.5 24h6v11h-6z" fill="#34d399" opacity="0.5" rx="1" />
        {/* Shipping boxes */}
        <rect x="79" y="39" width="17" height="15" rx="1.5" fill="#92623a" stroke="#6d4727" strokeWidth="1" />
        <line x1="87.5" y1="39" x2="87.5" y2="54" stroke="#c89f72" strokeWidth="1.4" opacity="0.7" />
        <rect x="83" y="29" width="13" height="10" rx="1.2" fill="#a87245" stroke="#6d4727" strokeWidth="1" />
      </g>
    );
  }

  if (business === 'kitchen') {
    return (
      <g>
        {/* Prep shelf + coffee machine */}
        <rect x="10" y="36" width="25" height="18" rx="1.5" fill="#1e293b" stroke="#334155" strokeWidth="1" />
        <rect x="14" y="24" width="15" height="12" rx="1.5" fill="#334155" stroke="#475569" strokeWidth="1" />
        <rect x="17" y="28" width="9" height="5" rx="1" fill="#0f172a" />
        <circle cx="26.5" cy="26.5" r="1.1" fill={state === 'turbo' ? '#34d399' : '#f59e0b'} />
        {/* Order tickets / bowls */}
        <rect x="77" y="38" width="24" height="16" rx="1.5" fill="#1e293b" stroke="#334155" strokeWidth="1" />
        <rect x="80" y="26" width="6" height="9" rx="0.8" fill="#fef3c7" opacity="0.85" />
        <rect x="88" y="26" width="6" height="9" rx="0.8" fill="#fde68a" opacity="0.75" />
        <rect x="80" y="34" width="18" height="4" rx="1.2" fill="#f59e0b" opacity="0.65" />
      </g>
    );
  }

  // Default: Tech SaaS
  return (
    <g>
      {/* Left code monitor */}
      <rect x="10" y="24" width="24" height="17" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
      <rect x="13" y="28" width="11" height="1.8" rx="0.9" fill="#38bdf8" opacity="0.85" />
      <rect x="13" y="31.5" width="15" height="1.8" rx="0.9" fill="#34d399" opacity="0.7" />
      <rect x="13" y="35" width="8" height="1.8" rx="0.9" fill="#64748b" />
      <rect x="20" y="41" width="4" height="6" fill="#334155" />
      <rect x="16" y="47" width="12" height="2" rx="1" fill="#475569" />
      {/* Mini server rack */}
      <rect x="80" y="21" width="19" height="33" rx="2" fill="#1e293b" stroke="#334155" strokeWidth="1.2" />
      <rect x="83" y="25" width="13" height="5" rx="0.8" fill="#0f172a" />
      <rect x="83" y="33" width="13" height="5" rx="0.8" fill="#0f172a" />
      <rect x="83" y="41" width="13" height="5" rx="0.8" fill="#0f172a" />
      <circle cx="93" cy="27.5" r="1.1" fill={state === 'hit' ? '#fb7185' : '#34d399'} />
      <circle cx="93" cy="35.5" r="1.1" fill={state === 'running' ? '#38bdf8' : '#34d399'} />
      <circle cx="93" cy="43.5" r="1.1" fill={state === 'turbo' ? '#34d399' : '#38bdf8'} />
    </g>
  );
}

export default function FounderAvatar({
  founder = DEFAULT_FOUNDER,
  state = 'idle',
  compact = false,
  className = '',
}) {
  const avatar = founder?.avatar || DEFAULT_FOUNDER.avatar;
  const business = founder?.business || DEFAULT_FOUNDER.business;
  const outfitColor = avatar.outfitColor || '#38bdf8';

  if (compact) {
    return (
      <svg
        viewBox="38 14 36 36"
        className={className}
        aria-hidden="true"
      >
        <rect x="38" y="14" width="36" height="36" rx="8" fill="#0b0f14" />
        <path
          d="M44 50c1.5-6.5 5.8-10 12-10s10.5 3.5 12 10z"
          fill={outfitColor}
        />
        <circle cx="56" cy="31" r="8.5" fill={avatar.skinTone} />
        <HairShape style={avatar.hair} />
        <circle cx="52.6" cy="31.2" r="1" fill="#0f172a" />
        <circle cx="59.4" cy="31.2" r="1" fill="#0f172a" />
        <path
          d="M53.5 34.5c1.5 1.3 3.5 1.3 5 0"
          fill="none"
          stroke="#7c3f1d"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <AccessoryShape accessory={avatar.accessory} outfitColor={outfitColor} />
      </svg>
    );
  }

  const stateClass =
    state === 'hit'
      ? 'animate-founder-hit'
      : state === 'turbo'
        ? 'animate-founder-turbo'
        : state === 'advance'
          ? 'animate-founder-dash'
          : '';

  return (
    <div
      className={`relative h-[56px] w-[96px] shrink-0 overflow-hidden rounded-lg border bg-canvas transition-colors ${
        state === 'turbo'
          ? 'border-emerald-400/60'
          : state === 'hit'
            ? 'border-rose-400/60'
            : state === 'running'
              ? 'border-sky-400/55'
              : 'border-border-subtle'
      } ${className}`}
    >
      <svg viewBox="0 0 112 64" className={`h-full w-full ${stateClass}`} aria-hidden="true">
        {/* Floor */}
        <line x1="6" y1="54" x2="106" y2="54" stroke="#232d3d" strokeWidth="1.5" />

        {/* Business Scene */}
        <BusinessBackdrop business={business} state={state} />

        {/* Turbo speed trails */}
        {state === 'turbo' && (
          <g stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" opacity="0.8">
            <line x1="36" y1="32" x2="43" y2="32" />
            <line x1="34" y1="39" x2="42" y2="39" />
            <line x1="38" y1="45" x2="44" y2="45" />
          </g>
        )}

        {/* Founder Character */}
        <g>
          {/* Body */}
          <path
            d="M44 54c1.2-8.5 5.6-13.5 12-13.5S66.8 45.5 68 54z"
            fill={outfitColor}
          />
          {/* Collar / accent */}
          <path d="M52.5 40.5L56 44.5l3.5-4" fill="none" stroke="#0b0f14" strokeWidth="1.3" opacity="0.35" />
          {/* Neck */}
          <rect x="53.5" y="38.2" width="5" height="3.2" rx="1" fill={avatar.skinTone} />
          {/* Head */}
          <circle cx="56" cy="31" r="8.6" fill={avatar.skinTone} />
          <HairShape style={avatar.hair} />
          {/* Eyes */}
          <circle cx="52.6" cy="31.2" r="1.05" fill="#0f172a" />
          <circle cx="59.4" cy="31.2" r="1.05" fill="#0f172a" />
          {/* Expression changes with Pyodide state */}
          {state === 'hit' ? (
            <path
              d="M53.5 35.5c1.5-1.2 3.5-1.2 5 0"
              fill="none"
              stroke="#7f1d1d"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
          ) : state === 'turbo' || state === 'advance' ? (
            <path
              d="M52.8 34c1.8 2 4.6 2 6.4 0"
              fill="none"
              stroke="#064e3b"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M53.5 34.4c1.5 1.2 3.5 1.2 5 0"
              fill="none"
              stroke="#7c3f1d"
              strokeWidth="1.05"
              strokeLinecap="round"
            />
          )}
          <AccessoryShape accessory={avatar.accessory} outfitColor={outfitColor} />
        </g>

        {/* Running scan beam */}
        {state === 'running' && (
          <rect
            x="0"
            y="0"
            width="18"
            height="64"
            fill="#38bdf8"
            opacity="0.18"
            className="animate-founder-scan"
          />
        )}
      </svg>
    </div>
  );
}
