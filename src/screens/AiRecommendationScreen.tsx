import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BottomSafeArea, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';
import { findServiceById } from '../data/catalog';
import { I18N } from '../data/i18n';
import type { AiRecommendationItem } from '../types';
import { buildUnresolvedRequirement } from '../utils/aiResponseGuard';
import { trackEvent } from '../utils/analytics';

export const AiRecommendationScreen: React.FC = () => {
  const {
    aiResult,
    activeNote,
    language,
    goBack,
    navigate,
    openServiceHandoff,
    saveNeed,
    isNeedSaved,
    openReminderForNeed,
    setDraftNote,
    showToast,
  } = useAppState();

  const t = I18N[language];
  const recommendations = (aiResult?.recommendations || []).filter((rec) =>
    Boolean(findServiceById(rec.serviceId))
  );
  const originalNote = aiResult?.originalNote || activeNote;
  const isMultiple = recommendations.length > 1;

  const [justSavedPrompt, setJustSavedPrompt] = useState<{
    needId: string;
    title: string;
  } | null>(null);

  const handleExplore = (rec: AiRecommendationItem) => {
    const catalogSvc = findServiceById(rec.serviceId);
    if (!catalogSvc) return;
    const existing = isNeedSaved(rec.serviceId, rec.title);
    openServiceHandoff({
      serviceId: catalogSvc.id,
      serviceTitle: rec.title,
      category: rec.category,
      description: rec.description,
      image: catalogSvc.image,
      originalNote,
      linkedSavedNeedId: existing?.id,
    });
  };

  const handleSave = (rec: AiRecommendationItem) => {
    const catalogSvc = findServiceById(rec.serviceId);
    if (!catalogSvc) return;
    const { need, alreadyExists } = saveNeed({
      serviceId: catalogSvc.id,
      title: rec.title,
      category: rec.category,
      note: originalNote,
      description: rec.description,
      image: catalogSvc.image,
      source: 'ai',
    });

    showToast({
      text: alreadyExists
        ? `"${need.title}" is already saved`
        : `Saved "${need.title}" to For Your Home`,
      tone: 'primary',
    });
    setJustSavedPrompt({ needId: need.id, title: need.title });
  };

  const handleNotForMe = (rec: AiRecommendationItem) => {
    trackEvent('recommendation_not_for_me', { serviceId: rec.serviceId, language });
    setDraftNote(originalNote);
    showToast({ text: 'Noted. Nothing was booked', tone: 'neutral' });
    navigate('describe-need');
  };

  if (recommendations.length === 0) {
    const unresolved = buildUnresolvedRequirement(language);
    return (
      <div className="h-full w-full bg-white flex flex-col justify-between p-[24px]">
        <div className="flex flex-col gap-[8px]">
          <h1 className="font-display text-[20px] leading-[26px] font-semibold text-[#0f0f0f]">
            {unresolved.headline}
          </h1>
          <p className="text-[14px] leading-[20px] text-[#545454]">{unresolved.explanation}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('describe-need')}
          className="w-full min-h-[48px] bg-[#6e42e5] text-white rounded-[8px] font-semibold"
        >
          {t.describeHomeNeed}
        </button>
      </div>
    );
  }

  const primaryRec = recommendations[0];
  const primarySvc = findServiceById(primaryRec.serviceId)!;
  const primarySaved = isNeedSaved(primaryRec.serviceId, primaryRec.title);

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
          <span className="text-[13px] font-semibold text-[#545454]">{t.suggestHeader}</span>
          <button
            type="button"
            onClick={() => navigate('for-your-home')}
            aria-label="Open For Your Home"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#545454] hover:bg-[#f5f5f5]"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              bookmarks
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[16px] flex flex-col gap-[12px]">
        {/* Headline + quiet metadata line */}
        <div>
          <h1 className="font-display text-[23px] leading-[30px] font-semibold text-[#0f0f0f] text-balance">
            {isMultiple ? t.twoMatchesHeadline : t.singleMatchHeadline}
          </h1>
          <div className="flex flex-wrap items-center gap-[6px] mt-[4px] text-[12px] text-[#545454]">
            {aiResult?.summaryTag && (
              <>
                <span className="font-semibold text-[#6e42e5]">{aiResult.summaryTag}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{t.matchedAutomatically}</span>
          </div>
        </div>

        {/* Single Recommendation Layout (V5 R3.3 — smooth unified reveal, zero artificial delay) */}
        {!isMultiple ? (
          <motion.article
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white border border-[#e3e3e3] rounded-[10px] overflow-hidden shrink-0"
          >
            <img
              src={primarySvc.image}
              alt={primaryRec.title}
              width={720}
              height={538}
              decoding="async"
              className="w-full h-[156px] object-cover"
            />
            <div className="p-[16px] flex flex-col gap-[12px]">
              <div>
                <p className="text-[12px] font-semibold text-[#6e42e5]">{primaryRec.category}</p>
                <h2 className="font-display text-[20px] leading-[27px] font-bold text-[#0f0f0f] mt-[2px]">
                  {primaryRec.title}
                </h2>
              </div>

              <p className="text-[14px] leading-[20px] text-[#545454] text-pretty">
                {primaryRec.description}
              </p>

              <div className="bg-[#f5f2fd] rounded-[8px] p-[12px]">
                <p className="text-[13px] font-semibold text-[#0f0f0f]">{t.basedOnNote}</p>
                <p className="text-[14px] leading-[20px] text-[#545454] text-pretty mt-[3px]">
                  &ldquo;{originalNote}&rdquo;
                </p>
              </div>
            </div>
          </motion.article>
        ) : (
          /* Two Recommendations Layout (V5 S4 — separate service cards with individual actions) */
          <div className="flex flex-col gap-[12px]">
            <p className="text-[14px] text-[#545454]">&ldquo;{originalNote}&rdquo;</p>
            {recommendations.map((rec, index) => {
              const svc = findServiceById(rec.serviceId);
              if (!svc) return null;
              const savedEntry = isNeedSaved(rec.serviceId, rec.title);
              return (
                <motion.article
                  key={`${rec.serviceId}-${index}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05, ease: 'easeOut' }}
                  className="bg-white border border-[#e3e3e3] rounded-[10px] overflow-hidden flex flex-col"
                >
                  <div className="p-[14px] flex items-start gap-[12px]">
                    <img
                      src={svc.image}
                      alt={rec.title}
                      width={64}
                      height={64}
                      decoding="async"
                      className="w-16 h-16 rounded-[8px] object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-[#6e42e5]">{rec.category}</p>
                      <h2 className="font-display text-[17px] leading-[23px] font-bold text-[#0f0f0f] mt-[1px]">
                        {rec.title}
                      </h2>
                      <p className="text-[13.5px] leading-[19px] text-[#545454] mt-[4px] text-pretty">
                        {rec.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-[14px] pb-[14px] flex items-center gap-[8px]">
                    <button
                      type="button"
                      onClick={() => handleExplore(rec)}
                      className="flex-1 min-h-[44px] bg-[#6e42e5] text-white font-semibold text-[13px] rounded-[8px] px-[12px] flex items-center justify-center hover:bg-[#5e34d4] active:scale-[0.98] transition-all duration-150"
                    >
                      {t.exploreService}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave(rec)}
                      className={`flex-1 min-h-[44px] font-semibold text-[13px] rounded-[8px] px-[12px] flex items-center justify-center gap-[5px] border transition-all duration-150 active:scale-[0.98] ${
                        savedEntry
                          ? 'bg-[#edf7f2] text-[#07794c] border-[#07794c]/30'
                          : 'bg-white text-[#6e42e5] border-[#c5b4f5] hover:bg-[#f5f2fd]'
                      }`}
                    >
                      <span className="material-symbols-outlined icon-filled text-[17px]" aria-hidden="true">
                        {savedEntry ? 'bookmark_added' : 'bookmark_border'}
                      </span>
                      <span>{savedEntry ? t.savedLabel : t.saveForLater}</span>
                    </button>
                  </div>
                  <div className="px-[14px] pb-[10px] flex justify-center">
                    <button
                      type="button"
                      onClick={() => handleNotForMe(rec)}
                      className="min-h-[44px] text-[14px] font-semibold text-[#545454] hover:text-[#0f0f0f] px-[12px] flex items-center justify-center transition-colors"
                    >
                      {t.notForMe}
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Inline Saved Confirmation + Optional Calendar Reminder (§38) */}
        <AnimatePresence>
          {justSavedPrompt && (
            <motion.section
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2 }}
              className="bg-[#edf7f2] border border-[#07794c]/25 rounded-[10px] p-[12px] flex flex-col gap-[10px]"
            >
              <div className="flex items-start gap-[8px]">
                <span
                  className="material-symbols-outlined icon-filled text-[20px] text-[#07794c] shrink-0 mt-[1px]"
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-[#0f0f0f]">
                    Saved to For Your Home
                  </p>
                  <p className="text-[12px] text-[#545454] mt-[1px]">
                    Add an optional calendar reminder for &ldquo;{justSavedPrompt.title}&rdquo;, or
                    continue anytime.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-[8px]">
                <button
                  type="button"
                  onClick={() => openReminderForNeed(justSavedPrompt.needId)}
                  className="flex-1 min-h-[40px] bg-white text-[#07794c] border border-[#07794c]/30 rounded-[8px] px-[10px] text-[13px] font-semibold hover:bg-[#f6fbf8] active:scale-[0.98] transition-all"
                >
                  {t.addToCalendar}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('for-your-home')}
                  className="flex-1 min-h-[40px] bg-[#07794c] text-white rounded-[8px] px-[10px] text-[13px] font-semibold hover:opacity-95 active:scale-[0.98] transition-all"
                >
                  For Your Home
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom CTAs for Single Recommendation */}
      {!isMultiple ? (
        <footer className="px-[16px] pt-[12px] border-t border-[#ededed] bg-white shrink-0 flex flex-col gap-[8px]">
          <button
            type="button"
            onClick={() => handleExplore(primaryRec)}
            className="w-full min-h-[48px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#5e34d4] active:scale-[0.98] transition-colors duration-150"
          >
            {t.exploreService}
          </button>
          <button
            type="button"
            onClick={() => handleSave(primaryRec)}
            className={`w-full min-h-[44px] font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center gap-[6px] border transition-colors duration-150 active:scale-[0.98] ${
              primarySaved
                ? 'bg-[#edf7f2] text-[#07794c] border-[#07794c]/30'
                : 'bg-white text-[#6e42e5] border-[#c5b4f5] hover:bg-[#f5f2fd]'
            }`}
          >
            <span className="material-symbols-outlined icon-filled text-[18px]" aria-hidden="true">
              {primarySaved ? 'bookmark_added' : 'bookmark_border'}
            </span>
            <span>{primarySaved ? t.savedLabel : t.saveForLater}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNotForMe(primaryRec)}
            className="w-full min-h-[44px] text-[14px] font-semibold text-[#545454] hover:text-[#0f0f0f] px-[12px] flex items-center justify-center transition-colors"
          >
            {t.notForMe}
          </button>
          <BottomSafeArea />
        </footer>
      ) : (
        <BottomSafeArea />
      )}
    </div>
  );
};
