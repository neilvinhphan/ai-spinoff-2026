import { useCallback, useEffect, useRef, useState } from 'react';

export interface FeatureIntroOverlayProps {
  open: boolean;
  onClose: () => void;
}

const INTRO_HOLD_MS = 1450;
const INTRO_FADE_MS = 220;
const REDUCED_MOTION_HOLD_MS = 900;

function FeatureIntroOverlayContent({ onClose }: { onClose: () => void }) {
  const [isClosing, setIsClosing] = useState(false);
  const closedRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const finishClose = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    onCloseRef.current();
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let fadeTimer: number | undefined;
    const holdTimer = window.setTimeout(
      () => {
        if (prefersReducedMotion) {
          finishClose();
          return;
        }
        setIsClosing(true);
        fadeTimer = window.setTimeout(finishClose, INTRO_FADE_MS);
      },
      prefersReducedMotion ? REDUCED_MOTION_HOLD_MS : INTRO_HOLD_MS,
    );

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        finishClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(holdTimer);
      if (fadeTimer !== undefined) {
        window.clearTimeout(fadeTimer);
      }
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [finishClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Giới thiệu Đồng hành cùng con"
      data-testid="feature-intro-overlay"
      onClick={finishClose}
      className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[#FAF9F6]/95 px-6 text-center backdrop-blur-md transition-opacity duration-200 ${
        isClosing ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center">
        <div className="relative flex h-32 w-32 items-center justify-center sm:h-36 sm:w-36">
          <div
            aria-hidden="true"
            className="animate-intro-ripple pointer-events-none absolute inset-1 rounded-full border border-[#1F6E65]/30"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-28 w-28 rounded-full bg-[#1F6E65]/10 blur-xl sm:h-32 sm:w-32"
          />
          <svg
            viewBox="0 0 144 144"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          >
            <defs>
              <linearGradient
                id="tlcb-intro-ring-grad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#1F6E65" />
                <stop offset="100%" stopColor="#2FA698" />
              </linearGradient>
            </defs>
            <circle
              cx="72"
              cy="72"
              r="64"
              fill="none"
              stroke="#E6E2D6"
              strokeOpacity="0.85"
              strokeWidth="2.5"
            />
            <circle
              cx="72"
              cy="72"
              r="64"
              fill="none"
              stroke="url(#tlcb-intro-ring-grad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="402.12"
              strokeDashoffset="402.12"
              className="animate-intro-ring"
            />
          </svg>
          <img
            src="/favicon.png?v=2"
            alt="Logo Đồng hành cùng con"
            className="animate-intro-logo relative h-24 w-24 select-none object-contain drop-shadow-xs sm:h-28 sm:w-28"
            draggable={false}
          />
        </div>

        <h2 className="animate-intro-title mt-5 text-2xl font-bold tracking-tight text-[#1F6E65] sm:text-3xl">
          Đồng hành cùng con
        </h2>
      </div>

      <p className="animate-intro-hint pointer-events-none absolute inset-x-0 bottom-6 px-6 pb-[env(safe-area-inset-bottom)] text-center text-[11px] text-slate-400">
        <span className="hidden sm:inline">Nhấn Esc hoặc click để vào ngay</span>
        <span className="sm:hidden">Chạm để vào ngay</span>
      </p>
    </div>
  );
}

export function FeatureIntroOverlay({ open, onClose }: FeatureIntroOverlayProps) {
  if (!open) return null;
  return <FeatureIntroOverlayContent onClose={onClose} />;
}
