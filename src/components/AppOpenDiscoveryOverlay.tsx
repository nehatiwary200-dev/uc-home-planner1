import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ASSETS } from '../data/assets';

interface AppOpenDiscoveryOverlayProps {
  visible: boolean;
  onDismiss: () => void;
  onDiscover: () => void;
  onDescribeDirectly?: () => void;
}

/**
 * Signature app-opening discovery reveal (600–850ms coordinated GPU-only motion):
 * - Avoids expensive animated DOM blur, blur-3xl blobs, layout thrashing, and infinite idle loops.
 * - Uses GPU-composited opacity & transform only for silky 60 FPS mobile presentation.
 */
export const AppOpenDiscoveryOverlay: React.FC<AppOpenDiscoveryOverlayProps> = ({
  visible,
  onDismiss,
  onDiscover,
  onDescribeDirectly,
}) => {
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, onDismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-open-reveal-headline"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.26, ease: 'easeOut' }}
          onClick={onDismiss}
          className="absolute inset-0 z-30 bg-[#0f0f0f]/52 backdrop-blur-[3px] flex flex-col items-center justify-center p-[18px] will-change-[opacity]"
        >
          {/* Centered V5 R1.4 Discovery Card */}
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.34, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[350px] bg-white rounded-[20px] border border-[#c5b4f5]/80 shadow-[0_18px_40px_rgba(15,15,15,0.22)] overflow-hidden will-change-transform"
          >
            {/* Close button — immediately interactive */}
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close discovery overlay"
              className="absolute top-[12px] right-[12px] z-20 w-9 h-9 rounded-full bg-white/95 border border-[#e3e3e3] text-[#545454] flex items-center justify-center hover:bg-[#f5f5f5] active:scale-[0.94] transition-transform duration-150"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>

            {/* Lavender Stage with Miniature 3D Home + Finite Restrained Sparkle Accents */}
            <div className="relative bg-[#f5f2fd] pt-[20px] pb-[10px] px-[16px] flex items-center justify-center overflow-hidden">
              {/* Restrained finite sparkles (no infinite idle repaint loop) */}
              <svg
                className="absolute top-6 left-7 w-4 h-4 text-[#6e42e5] animate-sparkle-once pointer-events-none"
                style={{ animationDelay: '0.28s', opacity: 0 }}
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
              </svg>
              <svg
                className="absolute top-12 right-12 w-3.5 h-3.5 text-[#ffc247] animate-sparkle-once pointer-events-none"
                style={{ animationDelay: '0.4s', opacity: 0 }}
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
              </svg>
              <svg
                className="absolute bottom-5 left-10 w-3 h-3 text-[#6e42e5]/70 animate-sparkle-once pointer-events-none"
                style={{ animationDelay: '0.48s', opacity: 0 }}
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
              </svg>

              {/* Coordinated miniature household assembly reveal */}
              <motion.div
                initial={{ opacity: 0, scale: 0.84, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.44, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-[264px] h-[196px] rounded-[16px] overflow-hidden flex items-center justify-center will-change-transform"
              >
                <img
                  src={ASSETS.miniatureHome3d}
                  alt="Miniature isometric apartment showing sofa, AC, and kitchen sink"
                  width={640}
                  height={478}
                  decoding="async"
                  className="w-full h-full object-contain"
                />
                {/* Soft edge blend into #f5f2fd without mix-blend-multiply overhead */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(245,242,253,0) 56%, rgba(245,242,253,0.92) 94%, #f5f2fd 100%)',
                  }}
                />
              </motion.div>
            </div>

            {/* Copy & Primary CTA */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.28, ease: 'easeOut' }}
              className="px-[22px] pt-[14px] pb-[20px] text-center flex flex-col items-center gap-[8px] bg-white"
            >
              <h2
                id="app-open-reveal-headline"
                className="font-display text-[22px] leading-[29px] font-semibold text-[#0f0f0f] text-balance"
              >
                Your home has more stories to tell.
              </h2>
              <p className="text-[14px] leading-[20px] text-[#545454] text-pretty">
                Discover what needs attention and find the right care for your home.
              </p>

              <button
                type="button"
                onClick={onDiscover}
                className="mt-[10px] w-full min-h-[48px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center gap-[8px] shadow-xs hover:bg-[#5e34d4] active:scale-[0.98] transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
              >
                <span>Discover now</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>

              {onDescribeDirectly && (
                <button
                  type="button"
                  onClick={onDescribeDirectly}
                  className="mt-[2px] min-h-[36px] px-[10px] text-[13px] font-medium text-[#6e42e5] hover:underline active:opacity-75"
                >
                  Or describe a need directly
                </button>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
