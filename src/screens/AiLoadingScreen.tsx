import React from 'react';
import { BottomSafeArea, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';
import { I18N } from '../data/i18n';

export const AiLoadingScreen: React.FC = () => {
  const { activeNote, language, goBack } = useAppState();
  const t = I18N[language];

  return (
    <div className="h-full w-full bg-white flex flex-col overflow-hidden">
      <header className="border-b border-[#ededed] bg-white shrink-0">
        <StatusBar />
        <div className="px-[16px] py-[8px] flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            aria-label="Go back"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#0f0f0f] hover:bg-[#f5f5f5]"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <span className="text-[13px] font-semibold text-[#545454]">{t.headerTitle}</span>
          <span className="w-10" />
        </div>
      </header>

      <main
        role="status"
        aria-live="polite"
        className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[24px] flex flex-col gap-[20px]"
      >
        <div className="flex items-center gap-[12px]">
          <div className="w-12 h-12 rounded-[10px] bg-[#f5f2fd] text-[#6e42e5] flex items-center justify-center shrink-0 animate-shimmer">
            <span className="material-symbols-outlined icon-filled text-[24px]" aria-hidden="true">
              auto_awesome
            </span>
          </div>
          <div>
            <h1 className="font-display text-[22px] leading-[28px] font-semibold text-[#0f0f0f] text-balance">
              {t.loadingTitle}
            </h1>
            <p className="text-[14px] leading-[20px] text-[#545454] mt-[3px]">
              {t.loadingSubtitle}
            </p>
          </div>
        </div>

        {/* Preserved customer note */}
        <div className="bg-[#f5f2fd] rounded-[8px] p-[12px]">
          <p className="text-[13px] font-semibold text-[#0f0f0f]">{t.yourNote}</p>
          <p className="text-[14px] leading-[20px] text-[#545454] mt-[4px]">
            &ldquo;{activeNote}&rdquo;
          </p>
        </div>

        {/* Skeleton recommendation card (restrained opacity shimmer, no fake percentage) */}
        <div aria-hidden="true" className="bg-white border border-[#e3e3e3] rounded-[10px] overflow-hidden">
          <div className="w-full h-[144px] bg-[#f5f5f5] animate-shimmer" />
          <div className="p-[16px] flex flex-col gap-[12px]">
            <div className="h-5 w-3/4 rounded-[4px] bg-[#f5f5f5] animate-shimmer" />
            <div className="h-4 w-full rounded-[4px] bg-[#f5f5f5] animate-shimmer" />
            <div className="h-4 w-5/6 rounded-[4px] bg-[#f5f5f5] animate-shimmer" />
          </div>
        </div>
      </main>

      <BottomSafeArea />
    </div>
  );
};
