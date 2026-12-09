import React from 'react';
import { motion } from 'motion/react';
import { BottomSafeArea, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';
import { ASSETS } from '../data/assets';
import { I18N } from '../data/i18n';

/**
 * V5 R3.4 — No Service Needed (§39)
 */
export const AiNoServiceScreen: React.FC = () => {
  const {
    aiResult,
    activeNote,
    language,
    goBack,
    goHome,
    navigate,
    saveNeed,
    openReminderForNeed,
  } = useAppState();
  const t = I18N[language];
  const info = aiResult?.noService;
  const noteText = aiResult?.originalNote || activeNote;

  const handleAddReminderLater = () => {
    const { need } = saveNeed({
      title: aiResult?.summaryTag || 'Home upkeep check-in',
      category: 'Upkeep reminder',
      note: noteText,
      image: ASSETS.cardSofaCleaning,
      source: 'no-service',
    });
    openReminderForNeed(need.id);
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
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#0f0f0f] hover:bg-[#f5f5f5] active:scale-[0.94] transition-all"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <span className="text-[13px] font-semibold text-[#545454]">{t.headerTitle}</span>
          <span className="w-10" />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[18px] flex flex-col gap-[16px]">
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="pt-[4px] flex flex-col items-start gap-[12px]"
        >
          <div className="w-12 h-12 rounded-[10px] bg-[#edf7f2] text-[#07794c] flex items-center justify-center">
            <span className="material-symbols-outlined icon-filled text-[24px]" aria-hidden="true">
              verified
            </span>
          </div>
          <div>
            <h1 className="font-display text-[23px] leading-[30px] font-semibold text-[#0f0f0f] text-balance">
              {info?.headline || t.noServiceHeadline}
            </h1>
            <p className="text-[14px] leading-[21px] text-[#545454] mt-[8px] text-pretty">
              {info?.explanation ||
                "This doesn't appear to need a professional visit right now. We won't recommend a booking unless it's genuinely needed."}
            </p>
          </div>
        </motion.section>

        {info?.tipBody && (
          <section className="bg-white border border-[#e3e3e3] rounded-[10px] p-[16px] flex flex-col gap-[6px]">
            <div className="flex items-center gap-[8px]">
              <span className="material-symbols-outlined text-[#0b5459] text-[20px]" aria-hidden="true">
                lightbulb
              </span>
              <h2 className="text-[14px] font-semibold text-[#0f0f0f]">
                {info.tipTitle || 'Simple upkeep tip'}
              </h2>
            </div>
            <p className="text-[14px] leading-[20px] text-[#545454] text-pretty">{info.tipBody}</p>
          </section>
        )}

        <section className="bg-white border border-[#e3e3e3] rounded-[10px] p-[16px] flex items-center justify-between gap-[12px]">
          <div>
            <p className="text-[14px] font-semibold text-[#0f0f0f]">{t.wantReminder}</p>
            <p className="text-[13px] text-[#545454] mt-[3px]">{t.wantReminderDesc}</p>
          </div>
          <button
            type="button"
            onClick={handleAddReminderLater}
            className="min-h-[40px] bg-white text-[#6e42e5] border border-[#c5b4f5] font-semibold text-[13px] rounded-[8px] px-[12px] flex items-center justify-center shrink-0 hover:bg-[#f5f2fd] active:scale-[0.97] transition-all"
          >
            {t.addToCalendar}
          </button>
        </section>
      </main>

      <footer className="px-[16px] pt-[12px] border-t border-[#ededed] bg-white shrink-0 flex flex-col gap-[8px]">
        <button
          type="button"
          onClick={goHome}
          className="w-full min-h-[48px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#5e34d4] active:scale-[0.98] transition-all"
        >
          {t.backToUc}
        </button>
        <button
          type="button"
          onClick={() => navigate('describe-need')}
          className="w-full min-h-[44px] bg-white text-[#0f0f0f] border border-[#e3e3e3] font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#f5f5f5] active:scale-[0.98] transition-all"
        >
          {t.describeSomethingElse}
        </button>
        <BottomSafeArea />
      </footer>
    </div>
  );
};

/**
 * V5 S5 — Unsupported Request (§42)
 */
export const AiUnsupportedScreen: React.FC = () => {
  const { aiResult, activeNote, language, goBack, goHome, navigate } = useAppState();
  const t = I18N[language];
  const info = aiResult?.unsupported;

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

      <main className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[24px] flex flex-col justify-center gap-[16px]">
        <div className="w-12 h-12 rounded-[10px] bg-[#f5f5f5] text-[#0f0f0f] flex items-center justify-center">
          <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
            info
          </span>
        </div>
        <div>
          <h1 className="font-display text-[23px] leading-[30px] font-semibold text-[#0f0f0f] text-balance">
            {info?.headline || "This isn't covered by home care"}
          </h1>
          <p className="text-[14px] leading-[21px] text-[#545454] mt-[8px] text-pretty">
            {info?.explanation ||
              "Urban Company Personalised Care helps with in-home services like cleaning, plumbing, electrical, and appliance care. Requests outside home care aren't supported here."}
          </p>
        </div>
        <div className="bg-[#f5f5f5] rounded-[8px] p-[12px] border border-[#e3e3e3]">
          <p className="text-[13px] font-semibold text-[#0f0f0f]">{t.yourNote}</p>
          <p className="text-[14px] leading-[20px] text-[#545454] mt-[3px]">
            &ldquo;{aiResult?.originalNote || activeNote}&rdquo;
          </p>
        </div>
      </main>

      <footer className="px-[16px] pt-[12px] border-t border-[#ededed] bg-white shrink-0 flex flex-col gap-[8px]">
        <button
          type="button"
          onClick={() => navigate('describe-need')}
          className="w-full min-h-[48px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#5e34d4] active:scale-[0.98] transition-all"
        >
          {t.describeHomeNeed}
        </button>
        <button
          type="button"
          onClick={goHome}
          className="w-full min-h-[44px] bg-white text-[#0f0f0f] border border-[#e3e3e3] font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#f5f5f5] active:scale-[0.98] transition-all"
        >
          {t.backToUc}
        </button>
        <BottomSafeArea />
      </footer>
    </div>
  );
};

/**
 * V5 S6 — Hazardous Request (§42)
 * Displays safety guidance IMMEDIATELY with zero decorative delay and NO standard booking CTA.
 */
export const AiHazardousScreen: React.FC = () => {
  const { aiResult, language, goBack, goHome } = useAppState();
  const t = I18N[language];
  const info = aiResult?.hazardous;

  const defaultSteps = [
    'Open windows and doors to ventilate the area.',
    'Do not light matches, use appliances, or flip electrical switches.',
    'Step outside to a safe area and contact your local emergency helpline or utility supplier.',
  ];

  const steps = info?.safetySteps && info.safetySteps.length > 0 ? info.safetySteps : defaultSteps;
  const stepIcons = ['air', 'block', 'call'];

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
          <span className="text-[13px] font-semibold text-[#545454]">{t.safetyHeader}</span>
          <span className="w-10" />
        </div>
      </header>

      <main role="alert" className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[20px] flex flex-col gap-[16px]">
        <div className="w-12 h-12 rounded-[10px] bg-[#fff8e6] border border-[#ffc247] text-[#0f0f0f] flex items-center justify-center">
          <span className="material-symbols-outlined icon-filled text-[24px]" aria-hidden="true">
            warning
          </span>
        </div>

        <div>
          <h1 className="font-display text-[23px] leading-[30px] font-semibold text-[#0f0f0f] text-balance">
            {info?.headline || 'Please prioritise your safety first'}
          </h1>
          <p className="text-[14px] leading-[21px] text-[#545454] mt-[6px] text-pretty">
            {info?.explanation ||
              'This sounds like an urgent safety hazard that requires emergency services or your utility supplier — not a standard home service booking.'}
          </p>
        </div>

        <section className="bg-[#f5f5f5] border border-[#e3e3e3] rounded-[10px] p-[16px] flex flex-col gap-[10px]">
          <h2 className="text-[14px] font-semibold text-[#0f0f0f]">{t.safetyStepsTitle}</h2>
          <ul className="flex flex-col gap-[10px] text-[14px] leading-[20px] text-[#545454]">
            {steps.map((step, i) => (
              <li key={i} className="flex items-start gap-[10px]">
                <span
                  className="material-symbols-outlined text-[18px] text-[#0f0f0f] shrink-0 mt-[1px]"
                  aria-hidden="true"
                >
                  {stepIcons[i] || 'shield'}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="px-[16px] pt-[12px] border-t border-[#ededed] bg-white shrink-0">
        <button
          type="button"
          onClick={goHome}
          className="w-full min-h-[48px] bg-white text-[#0f0f0f] border border-[#e3e3e3] font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#f5f5f5] active:scale-[0.98] transition-all"
        >
          {t.backToUc}
        </button>
        <BottomSafeArea />
      </footer>
    </div>
  );
};

/**
 * V5 S2 — AI Unavailable / Error (§42)
 */
export const AiErrorScreen: React.FC = () => {
  const { activeNote, aiError, language, goBack, retryLastAiRequest, isSubmittingAi } =
    useAppState();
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

      <main className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[24px] flex flex-col justify-center gap-[16px]">
        <div className="w-12 h-12 rounded-[10px] bg-[#f5f5f5] text-[#0f0f0f] flex items-center justify-center">
          <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
            cloud_off
          </span>
        </div>

        <div>
          <h1 className="font-display text-[23px] leading-[30px] font-semibold text-[#0f0f0f] text-balance">
            {t.aiUnavailableHeadline}
          </h1>
          <p className="text-[14px] leading-[21px] text-[#545454] mt-[8px] text-pretty">
            {aiError ||
              'The assistant is temporarily unavailable. Your note is still saved — you can try again in a moment or go back.'}
          </p>
        </div>

        {activeNote && (
          <div className="bg-[#f5f5f5] rounded-[8px] p-[12px] border border-[#e3e3e3]">
            <p className="text-[13px] font-semibold text-[#0f0f0f]">{t.yourNote}</p>
            <p className="text-[14px] leading-[20px] text-[#545454] mt-[3px]">
              &ldquo;{activeNote}&rdquo;
            </p>
          </div>
        )}
      </main>

      <footer className="px-[16px] pt-[12px] border-t border-[#ededed] bg-white shrink-0 flex flex-col gap-[8px]">
        <button
          type="button"
          onClick={() => void retryLastAiRequest()}
          disabled={isSubmittingAi}
          className="w-full min-h-[48px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#5e34d4] active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {t.tryAgain}
        </button>
        <button
          type="button"
          onClick={goBack}
          className="w-full min-h-[44px] bg-white text-[#0f0f0f] border border-[#e3e3e3] font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#f5f5f5] active:scale-[0.98] transition-all"
        >
          {language === 'hi' ? 'वापस जाएं' : 'Go back'}
        </button>
        <BottomSafeArea />
      </footer>
    </div>
  );
};
