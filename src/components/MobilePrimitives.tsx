import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { I18N } from '../data/i18n';
import { useAppState } from '../context/AppStateContext';
import type { Language } from '../types';

export const PROTOTYPE_FOOTER_TEXT =
  'Concept prototype. Demo only: nothing is booked or paid. Your typed note is sent to an AI service to find a match. Not an official Urban Company product.';

export const StatusBar: React.FC<{ light?: boolean }> = ({ light = false }) => {
  return (
    <div
      className={`hidden sm:flex h-[44px] px-[16px] pt-[12px] items-center justify-between text-[12px] font-semibold shrink-0 select-none ${
        light ? 'text-white' : 'text-[#0f0f0f]'
      }`}
    >
      <span className="tabular-nums tracking-tight">9:41</span>
      <div className="flex items-center gap-[5px]" aria-hidden="true">
        <span className="material-symbols-outlined text-[15px]">signal_cellular_alt</span>
        <span className="material-symbols-outlined text-[15px]">wifi</span>
        <span className="material-symbols-outlined text-[16px]">battery_full</span>
      </div>
    </div>
  );
};

export const BottomSafeArea: React.FC<{ className?: string }> = ({ className = 'bg-white' }) => (
  <div className={`h-[12px] sm:h-[26px] sm:pb-[6px] flex items-end justify-center shrink-0 ${className}`}>
    <div className="hidden sm:block w-[128px] h-[4.5px] rounded-full bg-[#0f0f0f]/20" />
  </div>
);

export const CompactLanguageDropdown: React.FC = () => {
  const { language, setLanguage } = useAppState();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const options: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिंदी' },
    { code: 'hinglish', label: 'Hinglish' },
  ];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select language"
        className="h-9 px-[10px] rounded-[8px] border border-[#e3e3e3] bg-white text-[12px] font-semibold text-[#0f0f0f] flex items-center gap-[2px] hover:bg-[#f5f5f5] active:scale-[0.97] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#6e42e5]"
      >
        <span>{I18N[language].label}</span>
        <span
          className={`material-symbols-outlined text-[16px] text-[#545454] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        >
          keyboard_arrow_down
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label="Language options"
            initial={{ opacity: 0, y: -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.96 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="absolute right-0 top-[calc(100%+4px)] z-40 w-36 bg-white border border-[#e3e3e3] rounded-[10px] shadow-lg py-[4px] overflow-hidden"
          >
            {options.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setLanguage(opt.code);
                    setOpen(false);
                  }}
                  className={`w-full px-[12px] py-[9px] text-left text-[14px] font-medium flex items-center justify-between transition-colors duration-150 ${
                    active
                      ? 'text-[#6e42e5] bg-[#f5f2fd]'
                      : 'text-[#0f0f0f] hover:bg-[#f5f5f5]'
                  }`}
                >
                  <span>{opt.label}</span>
                  {active && (
                    <span className="material-symbols-outlined text-[16px] text-[#6e42e5]" aria-hidden="true">
                      check
                    </span>
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useAppState();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="absolute bottom-[82px] inset-x-[16px] z-50 pointer-events-none flex justify-center"
        >
          <div className="pointer-events-auto w-full max-w-[360px] bg-[#18181b] text-white rounded-[10px] px-[14px] py-[11px] shadow-lg flex items-center justify-between gap-[12px]">
            <div className="flex items-center gap-[8px] min-w-0">
              {toast.tone === 'success' && (
                <span className="material-symbols-outlined icon-filled text-[18px] text-[#34d399] shrink-0" aria-hidden="true">
                  check_circle
                </span>
              )}
              {toast.tone === 'primary' && (
                <span className="material-symbols-outlined icon-filled text-[18px] text-[#c5b4f5] shrink-0" aria-hidden="true">
                  bookmark_added
                </span>
              )}
              <span className="text-[13px] font-medium leading-[18px] truncate">{toast.text}</span>
            </div>
            {toast.onUndo && toast.undoLabel ? (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.();
                  dismissToast();
                }}
                className="text-[13px] font-semibold text-[#c5b4f5] hover:text-white px-[6px] py-[2px] shrink-0 transition-colors"
              >
                {toast.undoLabel}
              </button>
            ) : (
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss message"
                className="text-white/60 hover:text-white p-[2px] shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  close
                </span>
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const AccountMenuSheet: React.FC = () => {
  const {
    isAccountOpen,
    setIsAccountOpen,
    navigate,
    savedNeeds,
    bookings,
    resetDemo,
    dismissAppDiscovery,
  } = useAppState();
  const showDevWorkspaceLink =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('dev') === '1';

  return (
    <AnimatePresence>
      {isAccountOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Account and prototype options"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          onClick={() => setIsAccountOpen(false)}
          className="absolute inset-0 z-50 bg-[#0f0f0f]/52 flex flex-col justify-end"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-[20px] pt-[10px] px-[16px] pb-[8px] shadow-[0_-12px_32px_rgba(15,15,15,0.2)] will-change-transform"
          >
            <div className="w-10 h-1 rounded-full bg-[#e3e3e3] mx-auto mb-[14px]" />

            <div className="flex items-center justify-between pb-[12px] border-b border-[#ededed]">
              <div>
                <h2 className="font-display text-[17px] font-bold text-[#0f0f0f]">Your Home Hub</h2>
                <p className="text-[12px] text-[#545454]">Your address (example)</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAccountOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#545454] hover:bg-[#f5f5f5]"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="py-[10px] flex flex-col gap-[6px]">
              <button
                type="button"
                onClick={() => {
                  setIsAccountOpen(false);
                  dismissAppDiscovery();
                  navigate('for-your-home');
                }}
                className="w-full min-h-[52px] px-[12px] rounded-[10px] hover:bg-[#f5f5f5] active:scale-[0.99] transition-transform duration-100 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-[12px]">
                  <span className="w-9 h-9 rounded-[8px] bg-[#f5f2fd] text-[#6e42e5] flex items-center justify-center">
                    <span className="material-symbols-outlined icon-filled text-[20px]" aria-hidden="true">
                      home_work
                    </span>
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-[#0f0f0f]">For Your Home</p>
                    <p className="text-[12px] text-[#545454] tabular-nums">
                      {savedNeeds.length} saved · {bookings.length} demo plans
                    </p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[20px] text-[#757575]" aria-hidden="true">
                  chevron_right
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsAccountOpen(false);
                  dismissAppDiscovery();
                  navigate('home-edit');
                }}
                className="w-full min-h-[52px] px-[12px] rounded-[10px] hover:bg-[#f5f5f5] active:scale-[0.99] transition-transform duration-100 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-[12px]">
                  <span className="w-9 h-9 rounded-[8px] bg-[#f5f2fd] text-[#6e42e5] flex items-center justify-center">
                    <span className="material-symbols-outlined icon-filled text-[20px]" aria-hidden="true">
                      auto_awesome
                    </span>
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-[#0f0f0f]">The Home Edit</p>
                    <p className="text-[12px] text-[#545454]">Swipe home care check-in cards</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[20px] text-[#757575]" aria-hidden="true">
                  chevron_right
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsAccountOpen(false);
                  dismissAppDiscovery();
                  navigate('describe-need');
                }}
                className="w-full min-h-[52px] px-[12px] rounded-[10px] hover:bg-[#f5f5f5] active:scale-[0.99] transition-transform duration-100 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-[12px]">
                  <span className="w-9 h-9 rounded-[8px] bg-[#f5f5f5] text-[#0f0f0f] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      edit_note
                    </span>
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-[#0f0f0f]">Describe a need directly</p>
                    <p className="text-[12px] text-[#545454]">Voice or text in English, हिंदी, Hinglish</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[20px] text-[#757575]" aria-hidden="true">
                  chevron_right
                </span>
              </button>

              <div className="my-[4px] border-t border-[#ededed]" />

              <button
                type="button"
                onClick={resetDemo}
                className="w-full min-h-[46px] px-[12px] rounded-[10px] hover:bg-[#f5f5f5] active:scale-[0.99] transition-transform duration-100 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-[12px]">
                  <span className="w-9 h-9 rounded-[8px] bg-[#f5f5f5] text-[#545454] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      restart_alt
                    </span>
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-[#0f0f0f]">Reset demo session</p>
                    <p className="text-[12px] text-[#545454]">Replay splash, reveals &amp; clear saved data</p>
                  </div>
                </div>
              </button>

              {showDevWorkspaceLink && (
                <button
                  type="button"
                  onClick={() => {
                    setIsAccountOpen(false);
                    dismissAppDiscovery();
                    navigate('dev-workspace');
                  }}
                  className="w-full min-h-[40px] px-[12px] rounded-[8px] hover:bg-[#f5f5f5] flex items-center justify-between text-left text-[#757575]"
                >
                  <span className="text-[12px] font-medium">Developer evaluation &amp; analytics</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    lock
                  </span>
                </button>
              )}
            </div>

            <p className="text-[11px] leading-[16px] text-[#757575] text-center pt-[4px] pb-[6px]">
              {PROTOTYPE_FOOTER_TEXT}
            </p>
            <BottomSafeArea />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
