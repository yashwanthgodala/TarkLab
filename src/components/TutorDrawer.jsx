import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';

const STARTER_CHIPS = [
  'Why did this fail?',
  'Give me a logic hint',
  'Explain this concept simply',
];

function renderInlineCode(text) {
  if (!text) return null;
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="whitespace-nowrap rounded border border-border-subtle bg-surface-elevated px-1 py-0.5 font-mono text-[11px] text-accent"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export default function TutorDrawer({
  isOpen,
  onClose,
  lessonTitle,
  prompt,
  userCode,
  terminalError,
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef(null);

  // Close drawer on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Keep latest message in view
  useEffect(() => {
    if (!isOpen) return;
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isOpen]);

  const askTutor = async (questionText) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonTitle,
          prompt,
          userCode,
          terminalError: terminalError || '',
          userQuestion: trimmed,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.reply) {
        const errorText =
          data.error ||
          (response.status === 404
            ? 'The /api/tutor serverless route is only active on Vercel (or via `vercel dev` locally).'
            : 'Something went wrong reaching Tark AI.');

        setMessages((prev) => [
          ...prev,
          { id: `e-${Date.now()}`, role: 'error', text: errorText },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: data.reply },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: 'Network error — check your connection and try again.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    askTutor(input);
  };

  return (
    <div
      className={`fixed inset-0 z-40 transition-all duration-200 ${
        isOpen
          ? 'visible pointer-events-auto opacity-100'
          : 'invisible pointer-events-none opacity-0'
      }`}
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      {/* Dimmed Backdrop */}
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-[1px]"
        onClick={onClose}
      />

      {/* Slide-Over Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Ask Tark AI Tutor"
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-border-subtle bg-surface shadow-2xl shadow-black/50 transition-transform duration-250 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-border-subtle bg-surface-elevated px-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <h2 className="text-sm font-semibold tracking-tight text-ink">
              Tark AI
            </h2>
            <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 font-mono text-[10px] font-medium text-sky-300">
              Socratic
            </span>
          </div>

          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => setMessages([])}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface hover:text-ink"
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-transparent text-ink-muted transition-colors hover:border-border-subtle hover:bg-surface hover:text-ink"
              aria-label="Close Tark AI"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Socratic Mode Notice + Attached Context */}
        <div className="shrink-0 space-y-2 border-b border-border-subtle bg-canvas/60 px-4 py-2.5">
          <p className="font-mono text-[11px] italic text-ink-muted">
            Socratic Mode: Hints only, no full spoilers.
          </p>

          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
            <span className="rounded border border-border-subtle bg-surface px-2 py-0.5 text-ink-muted">
              Context: <span className="text-ink">{lessonTitle || 'Python'}</span>
            </span>
            <span className="rounded border border-border-subtle bg-surface px-2 py-0.5 text-ink-subtle">
              code attached
            </span>
            {terminalError && (
              <span className="rounded border border-rose-500/35 bg-rose-500/10 px-2 py-0.5 text-rose-300">
                error attached
              </span>
            )}
          </div>
        </div>

        {/* Chat Thread */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <div className="space-y-3 rounded-lg border border-dashed border-border-subtle bg-canvas/40 p-4">
              <p className="text-xs leading-relaxed text-ink-muted">
                Stuck on a bug or edge case? Ask me anything — your current
                code and latest error are sent automatically.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {STARTER_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => askTutor(chip)}
                    disabled={isLoading}
                    className="cursor-pointer rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-1 font-mono text-[11px] text-sky-200 transition-colors hover:border-sky-400/60 hover:bg-sky-400/20"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-lg rounded-br-sm border border-sky-400/30 bg-sky-400/15 px-3 py-2 text-xs leading-relaxed text-sky-100">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              if (msg.role === 'error') {
                return (
                  <div
                    key={msg.id}
                    className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-xs leading-relaxed text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    <span>{renderInlineCode(msg.text)}</span>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="max-w-[90%] space-y-1 rounded-lg rounded-bl-sm border border-border-subtle bg-canvas px-3 py-2.5 text-xs leading-relaxed text-ink">
                    <p className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-sky-300">
                      <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                      Tark AI
                    </p>
                    <p className="whitespace-pre-wrap">
                      {renderInlineCode(msg.text)}
                    </p>
                  </div>
                </div>
              );
            })
          )}

          {isLoading && (
            <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
              <span>Thinking of a helpful nudge...</span>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Quick Chips (shown compactly once conversation has started) + Input */}
        <form
          onSubmit={handleSubmit}
          className="shrink-0 space-y-2 border-t border-border-subtle bg-surface-elevated/80 p-3.5"
        >
          {messages.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {STARTER_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => askTutor(chip)}
                  disabled={isLoading}
                  className="cursor-pointer rounded-full border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted transition-colors hover:border-sky-400/50 hover:text-sky-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              id="tark-ai-question"
              name="tarkAiQuestion"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your code or error..."
              disabled={isLoading}
              className="flex-1 rounded-md border border-border-subtle bg-canvas px-3 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors ${
                input.trim() && !isLoading
                  ? 'cursor-pointer border-sky-400/45 bg-sky-400/15 text-sky-200 hover:border-sky-400/75 hover:bg-sky-400/25'
                  : 'cursor-not-allowed border-border-subtle bg-surface text-ink-subtle'
              }`}
              aria-label="Send question"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
