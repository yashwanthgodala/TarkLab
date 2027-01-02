import { useEffect, useState } from 'react';
import { Dices, Shirt, Utensils, Cpu, X } from 'lucide-react';
import FounderAvatar from './FounderAvatar.jsx';
import {
  ACCESSORIES,
  BUSINESS_OPTIONS,
  HAIR_STYLES,
  OUTFIT_COLORS,
  SKIN_TONES,
  randomizeFounderAvatar,
} from '../utils/founderProfile.js';

const BUSINESS_ICONS = {
  clothing: Shirt,
  kitchen: Utensils,
  saas: Cpu,
};

export default function FounderSetupModal({
  isOpen,
  founder,
  onSave,
  onClose,
}) {
  const [draft, setDraft] = useState(founder);

  useEffect(() => {
    if (isOpen) setDraft(founder);
  }, [isOpen, founder]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateAvatar = (patch) => {
    setDraft((prev) => ({
      ...prev,
      avatar: { ...prev.avatar, ...patch },
    }));
  };

  const handleRandomize = () => {
    setDraft((prev) => ({
      ...prev,
      avatar: randomizeFounderAvatar(),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleaned = {
      ...draft,
      theme: 'founder',
      name: draft.name.trim().slice(0, 24) || 'Founder',
    };
    onSave(cleaned);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Zero to Founder Setup"
    >
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface shadow-2xl shadow-black/60"
      >
        {/* Header */}
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-border-subtle bg-surface-elevated px-4 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-ink">
              Zero → Founder Profile
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface hover:text-ink"
            aria-label="Close Founder Setup"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {/* Live Preview */}
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-canvas p-3">
            <div className="flex items-center gap-3">
              <FounderAvatar founder={draft} state="advance" />
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-ink">
                  {draft.name.trim() || 'Founder'}
                </p>
                <p className="font-mono text-[11px] text-ink-subtle">
                  {BUSINESS_OPTIONS.find((b) => b.id === draft.business)?.label}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-[11px] text-ink-muted transition-colors hover:border-sky-400/50 hover:text-ink"
            >
              <Dices className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>Randomize</span>
            </button>
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="founder-name-input"
              className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-subtle"
            >
              Founder Name
            </label>
            <input
              id="founder-name-input"
              name="founderName"
              type="text"
              maxLength={24}
              value={draft.name}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Founder"
              className="w-full rounded-md border border-border-subtle bg-canvas px-3 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
            />
          </div>

          {/* Business Type */}
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
              Pick Your Business
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {BUSINESS_OPTIONS.map((biz) => {
                const Icon = BUSINESS_ICONS[biz.id] || Cpu;
                const active = draft.business === biz.id;
                return (
                  <button
                    key={biz.id}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, business: biz.id }))
                    }
                    className={`flex cursor-pointer flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-sky-400/60 bg-sky-400/15 text-sky-100'
                        : 'border-border-subtle bg-canvas text-ink-muted hover:border-slate-500 hover:text-ink'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${active ? 'text-accent' : 'text-ink-subtle'}`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold">{biz.label}</span>
                    <span className="text-[10px] leading-snug opacity-80">
                      {biz.tagline}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Avatar Picks */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Skin tone */}
            <div className="space-y-1.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                Skin Tone
              </p>
              <div className="flex items-center gap-2">
                {SKIN_TONES.map((tone) => (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => updateAvatar({ skinTone: tone })}
                    className={`h-6 w-6 cursor-pointer rounded-full border-2 transition-transform hover:scale-105 ${
                      draft.avatar.skinTone === tone
                        ? 'border-sky-400 ring-2 ring-sky-400/30'
                        : 'border-border-subtle'
                    }`}
                    style={{ backgroundColor: tone }}
                    aria-label={`Skin tone ${tone}`}
                  />
                ))}
              </div>
            </div>

            {/* Outfit color */}
            <div className="space-y-1.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                Outfit Color
              </p>
              <div className="flex items-center gap-2">
                {OUTFIT_COLORS.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => updateAvatar({ outfitColor: color.id })}
                    className={`h-6 w-6 cursor-pointer rounded-full border-2 transition-transform hover:scale-105 ${
                      draft.avatar.outfitColor === color.id
                        ? 'border-ink ring-2 ring-sky-400/30'
                        : 'border-border-subtle'
                    }`}
                    style={{ backgroundColor: color.id }}
                    aria-label={`Outfit color ${color.label}`}
                    title={color.label}
                  />
                ))}
              </div>
            </div>

            {/* Hair */}
            <div className="space-y-1.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                Hair Style
              </p>
              <div className="flex flex-wrap gap-1.5">
                {HAIR_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => updateAvatar({ hair: style.id })}
                    className={`cursor-pointer rounded border px-2 py-1 font-mono text-[10px] transition-colors ${
                      draft.avatar.hair === style.id
                        ? 'border-sky-400/60 bg-sky-400/15 text-sky-200'
                        : 'border-border-subtle bg-canvas text-ink-muted hover:border-slate-500'
                    }`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Accessory */}
            <div className="space-y-1.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                Accessory
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ACCESSORIES.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => updateAvatar({ accessory: acc.id })}
                    className={`cursor-pointer rounded border px-2 py-1 font-mono text-[10px] transition-colors ${
                      draft.avatar.accessory === acc.id
                        ? 'border-sky-400/60 bg-sky-400/15 text-sky-200'
                        : 'border-border-subtle bg-canvas text-ink-muted hover:border-slate-500'
                    }`}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-border-subtle bg-surface-elevated/70 px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md border border-border-subtle bg-canvas px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-slate-500 hover:text-ink"
          >
            Skip
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-md border border-sky-400/60 bg-sky-400/15 px-3.5 py-1.5 text-xs font-medium text-sky-100 transition-colors hover:border-sky-400 hover:bg-sky-400/25"
          >
            Save Founder
          </button>
        </div>
      </form>
    </div>
  );
}
