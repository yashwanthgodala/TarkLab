import { Shield, ShieldAlert } from 'lucide-react';
import FounderAvatar from './FounderAvatar.jsx';
import { formatStory, getBusinessMeta } from '../utils/founderProfile.js';

const STATE_BADGES = {
  idle: {
    label: 'Ready',
    className: 'border-border-subtle bg-canvas text-ink-subtle',
  },
  running: {
    label: 'Scanning',
    className: 'border-sky-400/35 bg-sky-400/10 text-sky-300',
  },
  hit: {
    label: 'Shield Hit',
    className: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
  },
  advance: {
    label: 'Shipped',
    className: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300',
  },
  turbo: {
    label: 'Turbo O(n)',
    className: 'border-emerald-400/55 bg-emerald-500/20 text-emerald-200',
  },
};

export default function MissionStrip({
  founder,
  mission,
  missionState = 'idle',
  shields = 3,
  storyLine = '',
  pulseKey = 0,
  onOpenSetup,
}) {
  const business = getBusinessMeta(founder?.business);
  const badge = STATE_BADGES[missionState] ?? STATE_BADGES.idle;
  const titleText = formatStory(
    mission?.title || `${business.label} Mission`,
    founder
  );
  const displayLine = formatStory(
    storyLine ||
      mission?.goal ||
      `{{name}}, ship clean Python to grow your {{brand}}.`,
    founder
  );

  return (
    <div
      className="flex min-h-[72px] shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-surface-elevated/45 px-3 py-2 sm:px-4"
      aria-label="Founder Mission Strip"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenSetup}
          className="cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          title="Customize Founder & Business"
        >
          <FounderAvatar
            key={missionState === 'hit' || missionState === 'turbo' ? pulseKey : 'idle'}
            founder={founder}
            state={missionState}
          />
        </button>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate font-mono text-[11px] font-semibold text-ink">
              {titleText}
            </span>
            <span
              className={`rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider ${badge.className}`}
            >
              {badge.label}
            </span>
          </div>

          <p
            className={`truncate text-[11px] leading-snug ${
              missionState === 'hit'
                ? 'text-rose-200'
                : missionState === 'turbo' || missionState === 'advance'
                  ? 'text-emerald-200'
                  : 'text-ink-muted'
            }`}
            title={displayLine}
          >
            {displayLine}
          </p>
        </div>
      </div>

      {/* 3 Energy Shields */}
      <div
        className="flex shrink-0 flex-col items-end gap-1"
        title={`Energy Shields: ${shields}/3 (only real logic/runtime bugs crack a shield)`}
      >
        <div className="flex items-center gap-1">
          {[1, 2, 3].map((slot) => {
            const intact = slot <= shields;
            const justCracked = missionState === 'hit' && slot === shields + 1;
            return intact ? (
              <Shield
                key={slot}
                className={`h-4 w-4 ${
                  missionState === 'turbo'
                    ? 'fill-emerald-400/30 text-emerald-300'
                    : 'fill-sky-400/20 text-sky-300'
                }`}
                aria-hidden="true"
              />
            ) : (
              <ShieldAlert
                key={`${slot}-${justCracked ? pulseKey : 'off'}`}
                className={`h-4 w-4 text-rose-400/55 ${
                  justCracked ? 'animate-shield-crack text-rose-400' : ''
                }`}
                aria-hidden="true"
              />
            );
          })}
        </div>
        <span className="font-mono text-[9px] uppercase tracking-wider text-ink-subtle tabular-nums">
          {shields}/3 shields
        </span>
      </div>
    </div>
  );
}
