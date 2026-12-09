import React, { useEffect } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { ASSETS } from '../data/assets';
import { BottomSafeArea } from './MobilePrimitives';

interface PostBookingDiscoverySheetProps {
  visible: boolean;
  onDismiss: () => void;
  onDiscover: () => void;
  onDescribeDirectly?: () => void;
}

/**
 * Automatic post-booking discovery bottom sheet (280–340ms GPU-only slide-up):
 * Supports smooth swipe-down dismissal, close button, backdrop tap, and Escape key.
 */
export const PostBookingDiscoverySheet: React.FC<PostBookingDiscoverySheetProps> = ({
  visible,
  onDismiss,
  onDiscover,
  onDescribeDirectly,
}) => {
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onDismiss]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 72 || info.velocity.y > 340) {
      onDismiss();
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="post-booking-sheet-headline"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          onClick={onDismiss}
          className="absolute inset-0 z-30 bg-[#0f0f0f]/52 backdrop-blur-[3px] flex flex-col justify-end will-change-[opacity]"
        >
          <motion.div
            drag="y"
            dragConstraints={{ top: 0, bottom: 320 }}
            dragElastic={{ top: 0.04, bottom: 0.35 }}
            onDragEnd={handleDragEnd}
            onClick={(e) => e.stopPropagation()}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative bg-white rounded-t-[20px] border-t border-[#c5b4f5]/80 overflow-hidden shadow-[0_-14px_36px_rgba(15,15,15,0.22)] touch-pan-x will-change-transform"
          >
            {/* Drag handle + Close icon */}
            <div className="relative pt-[10px] pb-[4px] px-[16px] flex items-center justify-center bg-[#f5f2fd] cursor-grab active:cursor-grabbing">
              <div className="w-10 h-1 rounded-full bg-[#c5b4f5]" aria-hidden="true" />
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Close discovery bottom sheet"
                className="absolute top-[10px] right-[12px] z-20 w-8 h-8 rounded-full bg-white/95 border border-[#e3e3e3] text-[#545454] flex items-center justify-center hover:bg-[#f5f5f5] active:scale-[0.94] transition-transform duration-150"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Miniature 3D Home Illustration Stage */}
            <div className="relative bg-[#f5f2fd] pt-[4px] pb-[8px] px-[16px] flex items-center justify-center overflow-hidden">
              <svg
                className="absolute top-4 left-7 w-4 h-4 text-[#6e42e5] animate-sparkle-once pointer-events-none"
                style={{ animationDelay: '0.24s', opacity: 0 }}
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
              </svg>
              <svg
                className="absolute bottom-5 right-9 w-3.5 h-3.5 text-[#ffc247] animate-sparkle-once pointer-events-none"
                style={{ animationDelay: '0.36s', opacity: 0 }}
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
              </svg>

              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-[238px] h-[176px] rounded-[14px] overflow-hidden flex items-center justify-center pointer-events-none will-change-transform"
              >
                <img
                  src={ASSETS.miniatureHome3d}
                  alt="Miniature isometric apartment showing sofa, AC, and kitchen sink"
                  width={640}
                  height={478}
                  decoding="async"
                  className="w-full h-full object-contain"
                />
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
            <div className="px-[22px] pt-[12px] text-center flex flex-col items-center gap-[8px] bg-white">
              <h2
                id="post-booking-sheet-headline"
                className="font-display text-[22px] leading-[29px] font-semibold text-[#0f0f0f] text-balance"
              >
                One thing sorted. What&apos;s next for your home?
              </h2>
              <p className="text-[14px] leading-[20px] text-[#545454] text-pretty">
                Discover what needs attention and find the right care for your home.
              </p>

              <button
                type="button"
                onClick={onDiscover}
                className="mt-[10px] w-full min-h-[48px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center gap-[8px] shadow-xs hover:bg-[#5e34d4] active:scale-[0.98] transition-transform duration-150"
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

              <BottomSafeArea className="w-full" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
