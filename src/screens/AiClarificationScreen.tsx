import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BottomSafeArea, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';
import { I18N } from '../data/i18n';

export const AiClarificationScreen: React.FC = () => {
  const { aiResult, activeNote, language, goBack, submitNeed, isSubmittingAi } = useAppState();
  const t = I18N[language];
  const clarification = aiResult?.clarification;

  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [customText, setCustomText] = useState<string>('');

  const trimmedCustom = customText.trim();
  const totalSelectedCount = selectedOptions.length + (trimmedCustom ? 1 : 0);
  const finalAnswer = [
    ...selectedOptions,
    ...(trimmedCustom ? [trimmedCustom] : []),
  ].join(', ');
  const canContinue = Boolean(finalAnswer) && !isSubmittingAi;

  const toggleOption = (opt: string) => {
    setSelectedOptions((prev) =>
      prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt]
    );
  };

  const handleContinue = () => {
    if (!canContinue || !clarification) return;
    void submitNeed(aiResult?.originalNote || activeNote, {
      question: clarification.question,
      answer: finalAnswer,
    });
  };

  return (
    <div className="h-full w-full bg-white flex flex-col overflow-hidden">
      <header className="border-b border-[#ededed] bg-white shrink-0">
        <StatusBar />
        <div className="px-[16px] py-[8px] flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            aria-label="Go back"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#0f0f0f] hover:bg-[#f5f5f5] active:scale-[0.94] transition-all focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <span className="text-[13px] font-semibold text-[#545454]">{t.quickCheck}</span>
          <span className="w-10" />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[20px] flex flex-col gap-[16px]">
        <div className="bg-[#f5f2fd] rounded-[8px] p-[12px]">
          <p className="text-[13px] font-semibold text-[#0f0f0f]">{t.yourNote}</p>
          <p className="text-[14px] leading-[20px] text-[#545454] mt-[3px]">
            &ldquo;{aiResult?.originalNote || activeNote}&rdquo;
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          <h1 className="font-display text-[23px] leading-[30px] font-semibold text-[#0f0f0f] text-balance">
            {clarification?.question || 'Which area needs attention?'}
          </h1>
          <p className="text-[14px] leading-[20px] text-[#545454] mt-[6px]">
            {clarification?.subtitle || t.homeEdit.scheduleSheetSubtitle}
          </p>
        </motion.div>

        <div className="flex flex-col gap-[8px]" role="group" aria-label={clarification?.question}>
          {(clarification?.options || []).map((opt) => {
            const active = selectedOptions.includes(opt);
            return (
              <button
                key={opt}
                type="button"
                role="checkbox"
                aria-checked={active}
                onClick={() => toggleOption(opt)}
                className={`w-full min-h-[54px] flex items-center justify-between rounded-[10px] px-[16px] py-[12px] text-left border transition-colors duration-150 active:scale-[0.98] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5] ${
                  active
                    ? 'bg-[#f5f2fd] border-[#6e42e5] text-[#6e42e5]'
                    : 'bg-white border-[#e3e3e3] text-[#0f0f0f] hover:bg-[#f5f5f5]'
                }`}
              >
                <span className="text-[14px] font-semibold">{opt}</span>
                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded-[5px] flex items-center justify-center shrink-0 transition-colors ${
                    active
                      ? 'bg-[#6e42e5] border border-[#6e42e5] text-white'
                      : 'border-[1.5px] border-[#c8c8c8] bg-white'
                  }`}
                >
                  {active && (
                    <span className="material-symbols-outlined text-[14px]">check</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Short editable alternative input */}
        <div className="pt-[4px]">
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder={t.customAnswerPlaceholder}
            aria-label={t.customAnswerPlaceholder}
            className="w-full min-h-[46px] rounded-[8px] bg-[#f5f5f5] border border-[#e3e3e3] px-[12px] text-[14px] text-[#0f0f0f] placeholder:text-[#757575] focus:outline-none focus:border-[#6e42e5] focus:bg-white transition-colors"
          />
        </div>
      </main>

      <footer className="px-[16px] pt-[12px] border-t border-[#ededed] bg-white shrink-0">
        <button
          type="button"
          onClick={handleContinue}
          disabled={!canContinue}
          className={`w-full min-h-[48px] rounded-[8px] px-[16px] font-semibold text-[14px] flex items-center justify-center transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5] ${
            canContinue
              ? 'bg-[#6e42e5] text-white hover:bg-[#5e34d4] active:scale-[0.98]'
              : 'bg-[#ededed] text-[#757575] cursor-not-allowed'
          }`}
        >
          <span>
            {totalSelectedCount > 0 ? `${t.continueBtn} (${totalSelectedCount})` : t.continueBtn}
          </span>
        </button>
        <BottomSafeArea />
      </footer>
    </div>
  );
};
