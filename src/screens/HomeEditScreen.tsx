import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from 'motion/react';
import { BottomSafeArea, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';
import {
  DISCOVERY_CARDS,
  findServiceById,
  type DiscoveryCardData,
} from '../data/catalog';
import { I18N } from '../data/i18n';
import type {
  AiRecommendationItem,
  AiResult,
  CarePlanItem,
  HomeEditChoice,
  ScheduledSubService,
} from '../types';
import { trackEvent } from '../utils/analytics';
import {
  areAllCardsAnswered,
  DEFAULT_SAFETY_STEPS,
  getAnsweredCount,
  HOME_EDIT_FIRST_ROUND_COUNT,
  isHazardousText,
  resolveSelectedCategoryServices,
} from '../utils/homeEditPlan';

const SWIPE_OFFSET_THRESHOLD = 78;
const SWIPE_VELOCITY_THRESHOLD = 320;
const DOUBLE_TAP_LOCK_MS = 230;

interface CardFaceProps {
  card: DiscoveryCardData;
  title: string;
  question: string;
  showHint?: boolean;
  swipeHint: string;
}

const CardFace: React.FC<CardFaceProps> = React.memo(
  ({ card, title, question, showHint = false, swipeHint }) => {
    const [imgFailed, setImgFailed] = useState(false);

    return (
      <div className="flex flex-col h-full w-full bg-white">
        {/* Dominant Hero Image */}
        <div className="relative flex-1 min-h-0 w-full bg-[#f4f3f7] overflow-hidden">
          {!imgFailed ? (
            <img
              src={card.image}
              alt={title}
              width={720}
              height={540}
              referrerPolicy="no-referrer"
              draggable={false}
              decoding="async"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover pointer-events-none select-none"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#f5f2fd] to-[#e9e4f8] flex flex-col items-center justify-center gap-[8px] text-[#6e42e5]">
              <span className="material-symbols-outlined icon-filled text-[42px]" aria-hidden="true">
                {card.icon}
              </span>
              <span className="font-display text-[15px] font-semibold">{title}</span>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0f0f0f]/50 via-[#0f0f0f]/15 to-transparent pointer-events-none" />

          {showHint && (
            <div className="absolute bottom-[12px] inset-x-[16px] flex items-center justify-center pointer-events-none">
              <span className="text-[11.5px] font-medium text-white/95 tracking-[-0.01em] drop-shadow-xs">
                {swipeHint}
              </span>
            </div>
          )}
        </div>

        {/* Clean Minimal Copy */}
        <div className="px-[20px] pt-[16px] pb-[18px] bg-white shrink-0">
          <p className="text-[12.5px] font-semibold text-[#6e42e5] tracking-[-0.01em]">{title}</p>
          <h2 className="font-display text-[21px] leading-[27px] font-semibold text-[#0f0f0f] mt-[4px] text-balance">
            {question}
          </h2>
        </div>
      </div>
    );
  }
);
CardFace.displayName = 'CardFace';

interface ScheduleSheetFeedback {
  type: 'unsupported' | 'unavailable' | 'no_service' | 'clarification' | 'hazardous';
  message: string;
  safetySteps?: string[];
}

export const HomeEditScreen: React.FC = () => {
  const {
    goBack,
    goHome,
    language,
    homeEdit,
    setHomeEditChoice,
    setHomeEditIndex,
    continueHomeEditMore,
    skipAllHomeEdit,
    setHomeEditCategoryServices,
    removeCarePlanItem,
    bookings,
    savedNeeds,
    openBookingFlow,
    openBookingDetails,
    openReminderForDraft,
    openReminderForNeed,
  } = useAppState();

  const prefersReducedMotion = useReducedMotion();
  const copy = I18N[language].homeEdit;

  const [highlightedAction, setHighlightedAction] = useState<'skip' | 'select' | null>(null);

  // On-demand Schedule Sheet state (opened ONLY when customer chooses "Schedule now" or edits services)
  const [schedulingItemId, setSchedulingItemId] = useState<string | null>(null);
  const [sheetStep, setSheetStep] = useState<'select' | 'queue'>('select');
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [customOtherText, setCustomOtherText] = useState('');
  const [isMatchingCustom, setIsMatchingCustom] = useState(false);
  const [sheetFeedback, setSheetFeedback] = useState<ScheduleSheetFeedback | null>(null);

  // Strict double-swipe & rapid-tap guard
  const isSwipingRef = useRef(false);
  const lastCommitAtRef = useRef(0);
  const activeCardRef = useRef<DiscoveryCardData | null>(null);
  const startedLoggedRef = useRef(false);
  const lastSelectionsViewKeyRef = useRef<string | null>(null);

  // GPU-only drag MotionValues (zero React re-renders during drag)
  const dragX = useMotionValue(0);
  const frontRotate = useTransform(
    dragX,
    [-200, 0, 200],
    prefersReducedMotion ? [0, 0, 0] : [-8, 0, 8]
  );
  const frontOpacity = useTransform(dragX, [-340, -180, 0, 180, 340], [0, 0.96, 1, 0.96, 0]);
  const skipTintOpacity = useTransform(dragX, [-140, -14, 0], [0.22, 0.04, 0]);
  const selectTintOpacity = useTransform(dragX, [0, 14, 140], [0, 0.04, 0.22]);
  const skipBadgeOpacity = useTransform(dragX, [-120, -16, 0], [1, 0.2, 0]);
  const selectBadgeOpacity = useTransform(dragX, [0, 16, 120], [0, 0.2, 1]);

  // Background card sits cleanly behind & subtly below active card (zero awkward top overlap)
  const nextCardScale = useTransform(dragX, [-170, 0, 170], [1, 0.94, 1]);
  const nextCardY = useTransform(dragX, [-170, 0, 170], [0, 14, 0]);
  const nextCardOpacity = useTransform(dragX, [-170, 0, 170], [1, 0.68, 1]);

  const totalCards = DISCOVERY_CARDS.length;
  const firstRoundCount = Math.min(HOME_EDIT_FIRST_ROUND_COUNT, totalCards);
  const { phase, currentIndex, selections, planItems, expandedDeck } = homeEdit;

  const isExpanded = Boolean(expandedDeck);
  const visibleTotal = isExpanded ? totalCards : firstRoundCount;
  const visibleCards = useMemo(() => DISCOVERY_CARDS.slice(0, visibleTotal), [visibleTotal]);
  const allCardsAnswered = useMemo(() => areAllCardsAnswered(selections), [selections]);

  const isDiscoverDone = phase === 'discover' && currentIndex >= totalCards;
  const activeCard =
    phase === 'discover' && currentIndex < visibleTotal ? DISCOVERY_CARDS[currentIndex] : null;
  const nextCard =
    phase === 'discover' && currentIndex + 1 < visibleTotal
      ? DISCOVERY_CARDS[currentIndex + 1]
      : null;
  activeCardRef.current = activeCard;

  const answeredCount = useMemo(() => getAnsweredCount(selections), [selections]);

  const schedulingItem = useMemo(
    () => (schedulingItemId ? planItems.find((p) => p.id === schedulingItemId) || null : null),
    [schedulingItemId, planItems]
  );

  const schedulingCard = useMemo(
    () =>
      schedulingItem
        ? DISCOVERY_CARDS.find((c) => c.id === schedulingItem.categoryId) || null
        : null,
    [schedulingItem]
  );

  const hasOtherSelected = useMemo(() => {
    if (!schedulingCard) return false;
    return schedulingCard.refineOptions.some(
      (opt) => opt.unresolved && selectedOptionIds.includes(opt.id)
    );
  }, [schedulingCard, selectedOptionIds]);

  useEffect(() => {
    if (phase === 'discover' && currentIndex === 0 && !startedLoggedRef.current) {
      startedLoggedRef.current = true;
      trackEvent('home_edit_started', { totalCategories: firstRoundCount });
    }
  }, [phase, currentIndex, firstRoundCount]);

  useEffect(() => {
    if (phase === 'selections') {
      const key = `${planItems.length}-${planItems.map((i) => i.categoryId).join(',')}`;
      if (lastSelectionsViewKeyRef.current !== key) {
        lastSelectionsViewKeyRef.current = key;
        trackEvent('care_plan_viewed', {
          supportedCount: planItems.length,
          unresolvedCount: 0,
          futureCount: 0,
        });
      }
    } else {
      lastSelectionsViewKeyRef.current = null;
    }
  }, [phase, planItems]);

  useEffect(() => {
    dragX.set(0);
    isSwipingRef.current = false;
    setHighlightedAction(null);
  }, [currentIndex, phase, dragX]);

  // Close schedule sheet on Escape
  useEffect(() => {
    if (!schedulingItemId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isMatchingCustom) {
        setSchedulingItemId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [schedulingItemId, isMatchingCustom]);

  const getCategoryCopy = useCallback(
    (card: DiscoveryCardData) => {
      const localized = copy.categories[card.id];
      return {
        title: localized?.title || card.tag,
        question: localized?.question || card.question,
        suggestion: localized?.suggestion || card.contextualSuggestion,
        refineQuestion: localized?.refineQuestion || card.refineQuestion,
        placeholder: localized?.placeholder || card.refinePlaceholder,
        optionLabel: (optId: string, fallback: string) => localized?.options?.[optId] || fallback,
      };
    },
    [copy]
  );

  const commitSwipe = useCallback(
    (choice: HomeEditChoice, direction: 'left' | 'right') => {
      const card = activeCardRef.current;
      const now = Date.now();
      if (!card || isSwipingRef.current || now - lastCommitAtRef.current < DOUBLE_TAP_LOCK_MS) {
        return;
      }
      isSwipingRef.current = true;
      lastCommitAtRef.current = now;

      trackEvent('home_edit_action', {
        action: choice,
        categoryId: card.id,
      });

      setHighlightedAction(choice === 'skipped' ? 'skip' : 'select');

      if (prefersReducedMotion) {
        setHomeEditChoice(card.id, choice, true);
        return;
      }

      const targetX = direction === 'left' ? -380 : 380;
      animate(dragX, targetX, {
        duration: 0.19,
        ease: [0.22, 1, 0.36, 1],
        onComplete: () => {
          setHomeEditChoice(card.id, choice, true);
        },
      });
    },
    [dragX, prefersReducedMotion, setHomeEditChoice]
  );

  const handleSkipCard = useCallback(() => commitSwipe('skipped', 'left'), [commitSwipe]);
  const handleSelectCard = useCallback(() => commitSwipe('selected', 'right'), [commitSwipe]);

  const handleUndoCard = useCallback(() => {
    if (isSwipingRef.current || currentIndex <= 0) return;
    setHomeEditIndex(currentIndex - 1);
  }, [currentIndex, setHomeEditIndex]);

  const handleExploreMoreServices = useCallback(() => {
    trackEvent('explore_more_tapped', { selectedCount: planItems.length });
    continueHomeEditMore();
  }, [continueHomeEditMore, planItems.length]);

  const handleSkipAll = useCallback(() => {
    if (isSwipingRef.current) return;
    trackEvent('discover_skip_all', { cardIndex: currentIndex });
    skipAllHomeEdit();
  }, [currentIndex, skipAllHomeEdit]);

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (isSwipingRef.current) return;

      if (info.offset.x < -SWIPE_OFFSET_THRESHOLD || info.velocity.x < -SWIPE_VELOCITY_THRESHOLD) {
        handleSkipCard();
      } else if (
        info.offset.x > SWIPE_OFFSET_THRESHOLD ||
        info.velocity.x > SWIPE_VELOCITY_THRESHOLD
      ) {
        handleSelectCard();
      } else {
        if (prefersReducedMotion) {
          dragX.set(0);
        } else {
          animate(dragX, 0, {
            duration: 0.18,
            ease: [0.22, 1, 0.36, 1],
          });
        }
      }
    },
    [dragX, handleSkipCard, handleSelectCard, prefersReducedMotion]
  );

  const handleHeaderBack = () => {
    if (phase === 'selections' || isDiscoverDone) {
      goHome();
      return;
    }
    if (phase === 'discover' && currentIndex < totalCards) {
      trackEvent('home_edit_abandoned', {
        answeredCount,
        totalCount: visibleTotal,
        destination: 'back',
      });
    }
    goBack();
  };

  const launchSubServiceBooking = useCallback(
    (planItem: CarePlanItem, sub: ScheduledSubService) => {
      if (sub.status === 'scheduled' && sub.bookingId) {
        const existing = bookings.find((b) => b.id === sub.bookingId);
        if (existing) {
          setSchedulingItemId(null);
          openBookingDetails({ ...existing, returnToScreen: 'home-edit' }, false);
          return;
        }
      }

      const svc = findServiceById(sub.serviceId);
      if (!svc) return;

      trackEvent('care_plan_schedule_clicked', {
        serviceId: svc.id,
        categoryId: planItem.categoryId,
      });

      setSchedulingItemId(null);
      openBookingFlow({
        serviceId: svc.id,
        serviceTitle: sub.title,
        category: sub.category,
        description: sub.description,
        image: sub.image || svc.image,
        originalNote: sub.note,
        linkedSavedNeedId: sub.savedNeedId,
        sourcePlanItemId: planItem.id,
        sourceSubServiceId: sub.id,
        returnToScreen: 'home-edit',
        fromHandoff: false,
      });
    },
    [bookings, openBookingDetails, openBookingFlow]
  );

  const openScheduleSheetForItem = (item: CarePlanItem, forceEdit = false) => {
    const multiServices = item.selectedServices || [];

    // Single already-scheduled service -> view demo summary directly unless editing
    if (!forceEdit && multiServices.length <= 1 && item.status === 'scheduled' && item.bookingId) {
      const existing = bookings.find((b) => b.id === item.bookingId);
      if (existing) {
        openBookingDetails({ ...existing, returnToScreen: 'home-edit' }, false);
        return;
      }
    }

    const card = DISCOVERY_CARDS.find((c) => c.id === item.categoryId);
    if (!card) return;

    setSchedulingItemId(item.id);
    setSelectedOptionIds(item.selectedOptionIds || []);
    setCustomOtherText(item.customOtherText || '');
    setSheetFeedback(null);
    setIsMatchingCustom(false);
    setSheetStep(!forceEdit && multiServices.length > 1 ? 'queue' : 'select');
  };

  const closeScheduleSheet = () => {
    if (isMatchingCustom) return;
    setSchedulingItemId(null);
    setSheetFeedback(null);
  };

  const toggleSheetOption = (optionId: string) => {
    setSelectedOptionIds((prev) =>
      prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId]
    );
    setSheetFeedback(null);
  };

  const handleContinueFromScheduleSheet = async () => {
    if (!schedulingItem || !schedulingCard || selectedOptionIds.length === 0 || isMatchingCustom) {
      return;
    }

    const cleanOther = customOtherText.trim();
    if (hasOtherSelected && !cleanOther) return;

    const hasOtherValidSelections = schedulingCard.refineOptions.some(
      (opt) =>
        selectedOptionIds.includes(opt.id) &&
        !opt.unresolved &&
        Boolean(opt.serviceId) &&
        Boolean(findServiceById(opt.serviceId))
    );

    let aiRecommendations: AiRecommendationItem[] = [];
    let otherFeedback: ScheduleSheetFeedback | null = null;

    // If "Other" is checked, guard safety & resolve via Gemini without unsafe fallbacks
    if (hasOtherSelected && cleanOther) {
      if (isHazardousText(cleanOther)) {
        setSheetFeedback({
          type: 'hazardous',
          message: copy.scheduleSheetHazardousBody,
          safetySteps: DEFAULT_SAFETY_STEPS,
        });
        return;
      }

      setIsMatchingCustom(true);
      setSheetFeedback(null);

      try {
        const res = await fetch('/api/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            note: `${schedulingCard.tag}: ${cleanOther}`,
            language,
          }),
        });

        if (!res.ok) {
          trackEvent('ai_failure', { reason: `HTTP_${res.status}`, source: 'home_edit_schedule' });
          const errBody = await res.json().catch(() => ({}));
          const serverErr =
            typeof errBody?.error === 'string' && errBody.error.trim()
              ? errBody.error.trim()
              : I18N[language].aiUnavailableHeadline;
          otherFeedback = {
            type: 'unavailable',
            message: serverErr,
          };
        } else {
          const data = (await res.json()) as AiResult;
          trackEvent('ai_outcome', {
            outcome: data.outcome,
            recommendationCount: data.recommendations?.length || 0,
            source: 'home_edit_schedule',
            language,
          });

          if (data.outcome === 'hazardous') {
            setSheetFeedback({
              type: 'hazardous',
              message: data.hazardous?.explanation || copy.scheduleSheetHazardousBody,
              safetySteps:
                data.hazardous?.safetySteps && data.hazardous.safetySteps.length > 0
                  ? data.hazardous.safetySteps
                  : DEFAULT_SAFETY_STEPS,
            });
            return;
          }

          if (data.outcome === 'recommendation' && Array.isArray(data.recommendations)) {
            aiRecommendations = data.recommendations.filter((r) =>
              Boolean(findServiceById(r.serviceId))
            );
            if (aiRecommendations.length === 0) {
              otherFeedback = {
                type: 'unsupported',
                message: copy.scheduleSheetUnsupported,
              };
            }
          } else if (data.outcome === 'clarification' && data.clarification?.question) {
            otherFeedback = {
              type: 'clarification',
              message: `${copy.scheduleSheetClarifyPrefix} ${data.clarification.question}`,
            };
          } else if (data.outcome === 'no_service_needed') {
            otherFeedback = {
              type: 'no_service',
              message: data.noService?.explanation || copy.scheduleSheetNoService,
            };
          } else {
            otherFeedback = {
              type: 'unsupported',
              message: data.unsupported?.explanation || copy.scheduleSheetUnsupported,
            };
          }
        }
      } catch {
        trackEvent('ai_failure', { reason: 'NETWORK_ERROR', source: 'home_edit_schedule' });
        otherFeedback = {
          type: 'unavailable',
          message: I18N[language].aiUnavailableHeadline,
        };
      } finally {
        setIsMatchingCustom(false);
      }

      // If ONLY "Other" was selected and it couldn't be matched, keep the customer on the form with feedback.
      // If other valid services were ALSO selected, preserve them and proceed so they can still be scheduled.
      if (otherFeedback && !hasOtherValidSelections) {
        setSheetFeedback(otherFeedback);
        return;
      }
    }

    const catCopy = getCategoryCopy(schedulingCard);
    const resolvedServices = resolveSelectedCategoryServices({
      card: schedulingCard,
      selectedOptionIds,
      customOtherText: hasOtherSelected ? cleanOther : '',
      aiRecommendations,
      previousServices: schedulingItem.selectedServices,
      optionLabelResolver: catCopy.optionLabel,
    });

    if (resolvedServices.length === 0) {
      setSheetFeedback(
        otherFeedback || {
          type: 'unsupported',
          message: copy.scheduleSheetUnsupported,
        }
      );
      return;
    }

    // Persist ALL selected options and resolved services so nothing is lost across bookings
    setHomeEditCategoryServices(
      schedulingItem.id,
      selectedOptionIds,
      hasOtherSelected ? cleanOther : '',
      resolvedServices
    );

    // If "Other" could not be matched, keep the notice visible and show the queue so all valid services remain schedulable
    if (otherFeedback) {
      setSheetFeedback(otherFeedback);
      setSheetStep('queue');
      return;
    }

    // 1 distinct service -> proceed straight into simulated booking
    if (resolvedServices.length === 1) {
      launchSubServiceBooking(schedulingItem, resolvedServices[0]);
      return;
    }

    // Multiple distinct services -> allow scheduling each individually without losing selections
    setSheetStep('queue');
  };

  // Direct category-level reminder with zero intermediate questionnaire
  const handleRemindItem = (item: CarePlanItem) => {
    if (item.savedNeedId) {
      const existingNeed = savedNeeds.find((n) => n.id === item.savedNeedId);
      if (existingNeed) {
        openReminderForNeed(existingNeed.id, 'home-edit');
        return;
      }
    }

    const card = DISCOVERY_CARDS.find((c) => c.id === item.categoryId);
    const localizedTitle = card ? getCategoryCopy(card).title : item.title;
    const localizedSuggestion = card ? getCategoryCopy(card).suggestion : item.suggestion;

    openReminderForDraft({
      planItemId: item.id,
      serviceId: item.serviceId,
      title: localizedTitle,
      category: card?.tag || item.category,
      note: item.note || `${localizedTitle} — reminder from The Home Edit`,
      description: localizedSuggestion,
      image: item.image,
      source: 'home-edit',
      returnToScreen: 'home-edit',
    });
  };

  const selectionCount = selectedOptionIds.length;
  const canContinueScheduleSheet =
    selectionCount > 0 && (!hasOtherSelected || customOtherText.trim().length > 0) && !isMatchingCustom;

  const continueButtonLabel = isMatchingCustom
    ? copy.scheduleSheetChecking
    : selectionCount > 0
      ? `${copy.scheduleSheetContinue} (${selectionCount})`
      : copy.scheduleSheetContinue;

  return (
    <div className="relative h-full w-full bg-white flex flex-col overflow-hidden">
      {/* Minimal Header */}
      <header className="px-[16px] pb-[8px] flex flex-col gap-[8px] shrink-0 bg-white">
        <StatusBar />

        <div className="flex items-center justify-between gap-[8px]">
          <button
            type="button"
            onClick={handleHeaderBack}
            aria-label="Go back"
            className="w-11 h-11 -ml-[8px] rounded-full flex items-center justify-center text-[#0f0f0f] hover:bg-[#f5f5f5] active:scale-[0.94] transition-transform duration-100 shrink-0 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
          >
            <span className="material-symbols-outlined text-[21px]" aria-hidden="true">
              arrow_back
            </span>
          </button>

          <div className="flex items-center gap-[8px] min-w-0">
            <h1 className="font-display text-[16px] font-semibold text-[#0f0f0f] whitespace-nowrap truncate">
              {copy.title}
            </h1>
            {phase === 'discover' && !isDiscoverDone && (
              <span className="text-[12.5px] font-medium text-[#757575] tabular-nums whitespace-nowrap shrink-0">
                {currentIndex + 1}/{visibleTotal}
              </span>
            )}
          </div>

          <div className="w-11 shrink-0 flex items-center justify-end">
            {phase === 'selections' && planItems.length > 0 && (
              <button
                type="button"
                onClick={() => setHomeEditIndex(0)}
                aria-label={copy.reviewCategories}
                className="w-10 h-10 -mr-[4px] rounded-full flex items-center justify-center text-[#545454] hover:bg-[#f5f5f5] hover:text-[#0f0f0f] active:scale-[0.94] transition-transform duration-100 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
              >
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                  tune
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Subtle Segmented Progress Bar */}
        {phase === 'discover' && !isDiscoverDone && (
          <div
            className="grid gap-[4px] pt-[1px]"
            style={{ gridTemplateColumns: `repeat(${visibleCards.length}, minmax(0, 1fr))` }}
            aria-label="Home check-in progress"
          >
            {visibleCards.map((c, idx) => {
              const choice = selections[c.id];
              const isCurrent = idx === currentIndex;
              const filled = idx <= currentIndex || Boolean(choice);
              const canJump = Boolean(choice) || idx < currentIndex;
              const barColor =
                isCurrent
                  ? 'bg-[#6e42e5]'
                  : choice === 'selected'
                    ? 'bg-[#6e42e5]/75'
                    : choice === 'skipped'
                      ? 'bg-[#bdbdbd]'
                      : 'bg-[#6e42e5]';
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={!canJump}
                  onClick={() => {
                    if (canJump) setHomeEditIndex(idx);
                  }}
                  aria-label={getCategoryCopy(c).title}
                  className={`h-[3.5px] rounded-full bg-[#ededed] overflow-hidden focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5] ${
                    canJump ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <div
                    className={`h-full rounded-full transition-transform duration-200 ease-out origin-left ${barColor}`}
                    style={{ transform: `scaleX(${filled ? 1 : 0})` }}
                  />
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* PHASE 1: IMMERSIVE TWO-ROUND SWIPE DECK OR EMPTY COMPLETION */}
      {phase === 'discover' && (
        <main className="flex-1 min-h-0 px-[20px] pt-[10px] pb-[6px] overflow-y-auto overflow-x-hidden no-scrollbar flex flex-col justify-between gap-[16px]">
          {isDiscoverDone ? (
            /* Calm Positive Completion State when skipped all / none selected */
            <motion.div
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="flex-1 flex flex-col items-center justify-center text-center px-[16px] gap-[14px]"
            >
              <div className="w-15 h-15 rounded-full bg-[#edf7f2] text-[#07794c] flex items-center justify-center">
                <span
                  className="material-symbols-outlined icon-filled text-[30px]"
                  aria-hidden="true"
                >
                  check_circle
                </span>
              </div>
              <div className="max-w-[270px]">
                <h2 className="font-display text-[24px] leading-[30px] font-semibold text-[#0f0f0f] text-balance">
                  {copy.allSetHeading}
                </h2>
                <p className="text-[14.5px] leading-[21px] text-[#545454] mt-[8px] text-pretty">
                  {copy.allSetBody}
                </p>
              </div>
            </motion.div>
          ) : (
            <>
              {/* Cleanly Aligned Dominant Card Stage (fits 390×844 with zero awkward top overlap) */}
              <div className="flex-1 min-h-0 flex items-center justify-center py-[4px]">
                <div className="relative w-full h-full min-h-[372px] max-h-[520px]">
                  {nextCard && (
                    <motion.article
                      key={nextCard.id}
                      aria-hidden="true"
                      style={{
                        scale: prefersReducedMotion ? 0.94 : nextCardScale,
                        y: prefersReducedMotion ? 14 : nextCardY,
                        opacity: prefersReducedMotion ? 0.65 : nextCardOpacity,
                      }}
                      className="absolute inset-0 z-10 pointer-events-none bg-white border border-[#eaeaea] rounded-[24px] overflow-hidden shadow-[0_6px_18px_rgba(15,15,15,0.05)] will-change-transform"
                    >
                      <CardFace
                        card={nextCard}
                        title={getCategoryCopy(nextCard).title}
                        question={getCategoryCopy(nextCard).question}
                        swipeHint={copy.swipeHint}
                      />
                    </motion.article>
                  )}

                  {activeCard && (
                    <motion.article
                      key={activeCard.id}
                      style={{
                        x: dragX,
                        rotate: frontRotate,
                        opacity: frontOpacity,
                      }}
                      drag="x"
                      dragElastic={0.9}
                      dragMomentum={false}
                      onDragEnd={handleDragEnd}
                      className="absolute inset-0 z-20 bg-white border border-[#e8e8e8] rounded-[24px] overflow-hidden shadow-[0_14px_34px_rgba(15,15,15,0.09)] cursor-grab active:cursor-grabbing select-none touch-pan-y will-change-transform"
                    >
                      <motion.div
                        style={{ opacity: skipTintOpacity }}
                        aria-hidden="true"
                        className="absolute inset-0 z-20 bg-[#0f0f0f] pointer-events-none"
                      />
                      <motion.div
                        style={{ opacity: selectTintOpacity }}
                        aria-hidden="true"
                        className="absolute inset-0 z-20 bg-[#6e42e5] pointer-events-none"
                      />
                      <motion.div
                        style={{ opacity: skipBadgeOpacity }}
                        aria-hidden="true"
                        className="absolute top-[16px] right-[16px] z-30 bg-white/95 border border-[#d4d4d4] text-[#0f0f0f] rounded-[8px] px-[11px] py-[4px] font-display text-[13px] font-semibold pointer-events-none shadow-xs"
                      >
                        {copy.skip}
                      </motion.div>
                      <motion.div
                        style={{ opacity: selectBadgeOpacity }}
                        aria-hidden="true"
                        className="absolute top-[16px] left-[16px] z-30 bg-[#6e42e5] text-white rounded-[8px] px-[11px] py-[4px] font-display text-[13px] font-semibold pointer-events-none shadow-xs"
                      >
                        {copy.select}
                      </motion.div>

                      <CardFace
                        card={activeCard}
                        title={getCategoryCopy(activeCard).title}
                        question={getCategoryCopy(activeCard).question}
                        showHint={currentIndex === 0}
                        swipeHint={copy.swipeHint}
                      />
                    </motion.article>
                  )}
                </div>
              </div>

              {/* Lightweight Accessible Action Bar: Skip · Discreet Undo · Select */}
              <div className="shrink-0 pt-[6px] pb-[4px] flex items-center justify-center gap-[26px]">
                <button
                  type="button"
                  onClick={handleSkipCard}
                  aria-label={copy.skip}
                  className="group flex flex-col items-center gap-[5px] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6e42e5] rounded-full"
                >
                  <span
                    className={`w-[56px] h-[56px] rounded-full border flex items-center justify-center transition-transform duration-150 group-active:scale-[0.93] ${
                      highlightedAction === 'skip'
                        ? 'bg-[#0f0f0f] text-white border-[#0f0f0f]'
                        : 'bg-white text-[#545454] border-[#e3e3e3] shadow-[0_4px_14px_rgba(15,15,15,0.06)] group-hover:border-[#cfcfcf] group-hover:text-[#0f0f0f]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                      close
                    </span>
                  </span>
                  <span className="text-[12px] font-medium text-[#545454]">{copy.skip}</span>
                </button>

                <button
                  type="button"
                  onClick={handleUndoCard}
                  disabled={currentIndex === 0}
                  aria-label={copy.undo}
                  className={`flex flex-col items-center gap-[5px] mb-[2px] rounded-full focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6e42e5] ${
                    currentIndex === 0 ? 'opacity-35 cursor-not-allowed' : 'cursor-pointer group'
                  }`}
                >
                  <span className="w-[44px] h-[44px] rounded-full bg-[#f5f5f5] text-[#545454] flex items-center justify-center transition-transform duration-150 group-hover:bg-[#ebebeb] group-hover:text-[#0f0f0f] group-active:scale-[0.93]">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      undo
                    </span>
                  </span>
                  <span className="text-[11px] font-medium text-[#757575]">{copy.undo}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSelectCard}
                  aria-label={copy.select}
                  className="group flex flex-col items-center gap-[5px] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6e42e5] rounded-full"
                >
                  <span
                    className={`w-[56px] h-[56px] rounded-full flex items-center justify-center transition-transform duration-150 group-active:scale-[0.93] ${
                      highlightedAction === 'select'
                        ? 'bg-[#542bc8] text-white scale-[0.95]'
                        : 'bg-[#6e42e5] text-white shadow-[0_8px_20px_rgba(110,66,229,0.28)] group-hover:bg-[#5e34d4]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[25px]" aria-hidden="true">
                      check
                    </span>
                  </span>
                  <span className="text-[12px] font-medium text-[#6e42e5]">{copy.select}</span>
                </button>
              </div>

              <div className="shrink-0 min-h-[32px] flex justify-center -mt-[8px]">
                {currentIndex === 0 && (
                  <button
                    type="button"
                    onClick={handleSkipAll}
                    className="min-h-[32px] px-[12px] text-[13px] font-medium text-[#545454] hover:text-[#0f0f0f] underline underline-offset-4 decoration-[#cfcfcf] hover:decoration-[#545454] transition-colors rounded-[6px] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
                  >
                    Nothing needed
                  </button>
                )}
              </div>
            </>
          )}
          <BottomSafeArea />
        </main>
      )}

      {/* PHASE 2: YOUR SELECTIONS (Compact, Scannable Rows — NO Done Button) */}
      {phase === 'selections' && (
        <main className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-[16px] pt-[12px] pb-[16px] flex flex-col">
          <motion.div
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="pb-[14px]"
          >
            <h2 className="font-display text-[24px] leading-[30px] font-semibold text-[#0f0f0f] text-balance">
              {copy.selectionsHeading}
            </h2>
            <p className="text-[14px] leading-[20px] text-[#545454] mt-[4px]">
              {copy.selectionsSubtitle}
            </p>
          </motion.div>

          {planItems.length === 0 ? (
            <section className="flex-1 flex flex-col items-center justify-center text-center py-[32px] px-[16px] gap-[10px]">
              <h3 className="font-display text-[19px] font-semibold text-[#0f0f0f]">
                {copy.emptySelectionsTitle}
              </h3>
              <p className="text-[14px] leading-[20px] text-[#545454] max-w-[270px]">
                {copy.emptySelectionsBody}
              </p>
            </section>
          ) : (
            <ul
              className="divide-y divide-[#ededed] border-t border-[#ededed]"
              aria-label={copy.selectionsHeading}
            >
              {planItems.map((item) => {
                const card = DISCOVERY_CARDS.find((c) => c.id === item.categoryId);
                const catCopy = card ? getCategoryCopy(card) : null;
                const displayTitle = catCopy?.title || item.title;
                const displaySuggestion = catCopy?.suggestion || item.suggestion;
                const subServices = item.selectedServices || [];
                const hasMultipleSubServices = subServices.length > 1;
                const scheduledSubCount = subServices.filter((s) => s.status === 'scheduled').length;
                const isScheduled = item.status === 'scheduled';
                const isReminded = item.status === 'reminded';

                return (
                  <li key={item.id} className="py-[16px] flex flex-col gap-[12px]">
                    <div className="flex items-start gap-[12px]">
                      <img
                        src={item.image}
                        alt={displayTitle}
                        width={56}
                        height={56}
                        referrerPolicy="no-referrer"
                        className="w-[52px] h-[52px] rounded-[12px] object-cover shrink-0 bg-[#f4f3f7]"
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-[8px]">
                          <h3 className="font-display text-[16px] leading-[22px] font-semibold text-[#0f0f0f]">
                            {displayTitle}
                          </h3>
                          <button
                            type="button"
                            onClick={() => removeCarePlanItem(item.id, true)}
                            aria-label={`${copy.removeLabel} ${displayTitle}`}
                            className="w-8 h-8 -mr-[6px] -mt-[4px] rounded-full flex items-center justify-center text-[#757575] hover:bg-[#f5f5f5] hover:text-[#0f0f0f] active:scale-[0.92] transition-transform shrink-0 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              close
                            </span>
                          </button>
                        </div>

                        {hasMultipleSubServices ? (
                          <p className="text-[12.5px] leading-[17px] font-medium text-[#6e42e5] mt-[2px]">
                            {scheduledSubCount} / {subServices.length} {copy.scheduleSheetScheduledOf}
                          </p>
                        ) : isScheduled ? (
                          <p className="text-[12.5px] leading-[17px] font-medium text-[#07794c] mt-[2px]">
                            {copy.demoScheduled}
                            {item.scheduledServiceTitle ? ` · ${item.scheduledServiceTitle}` : ''}
                            {item.scheduledSlot ? ` · ${item.scheduledSlot}` : ''}
                          </p>
                        ) : isReminded ? (
                          <p className="text-[12.5px] leading-[17px] font-medium text-[#6e42e5] mt-[2px]">
                            {copy.reminderSet}
                            {item.reminderLabel ? ` · ${item.reminderLabel}` : ''}
                          </p>
                        ) : (
                          <p className="text-[13px] leading-[18px] text-[#545454] mt-[2px]">
                            {displaySuggestion}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Preserved Multi-Service Individual Booking List */}
                    {hasMultipleSubServices ? (
                      <div className="flex flex-col gap-[8px]">
                        <div className="flex flex-col divide-y divide-[#efefef] rounded-[12px] border border-[#e8e8e8] bg-[#fafafa] px-[12px]">
                          {subServices.map((sub) => {
                            const subDone = sub.status === 'scheduled';
                            return (
                              <div
                                key={sub.id}
                                className="py-[10px] flex items-center justify-between gap-[10px]"
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="text-[13.5px] font-semibold text-[#0f0f0f] truncate">
                                    {sub.title}
                                  </p>
                                  <p
                                    className={`text-[12px] mt-[1px] truncate ${
                                      subDone ? 'text-[#07794c] font-medium' : 'text-[#545454]'
                                    }`}
                                  >
                                    {subDone
                                      ? `${copy.demoScheduled}${sub.scheduledSlot ? ` · ${sub.scheduledSlot}` : ''}`
                                      : copy.scheduleSheetNotScheduled}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => launchSubServiceBooking(item, sub)}
                                  className={`min-h-[36px] px-[12px] rounded-[8px] text-[12.5px] font-semibold shrink-0 transition-transform duration-100 active:scale-[0.97] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5] ${
                                    subDone
                                      ? 'bg-white border border-[#e3e3e3] text-[#0f0f0f] hover:bg-[#f5f5f5]'
                                      : 'bg-[#6e42e5] text-white hover:bg-[#5e34d4]'
                                  }`}
                                >
                                  {subDone ? copy.viewDemoPlan : copy.scheduleSheetScheduleOne}
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-2 gap-[8px]">
                          <button
                            type="button"
                            onClick={() => openScheduleSheetForItem(item, true)}
                            className="min-h-[40px] rounded-[10px] px-[12px] bg-[#f5f2fd] text-[#6e42e5] font-semibold text-[13px] flex items-center justify-center hover:bg-[#ebe4fb] active:scale-[0.98] transition-transform duration-100 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
                          >
                            {copy.scheduleSheetEditServices}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemindItem(item)}
                            className="min-h-[40px] rounded-[10px] px-[12px] bg-white text-[#0f0f0f] border border-[#e3e3e3] font-semibold text-[13px] flex items-center justify-center hover:bg-[#f5f5f5] active:scale-[0.98] transition-transform duration-100 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
                          >
                            {isReminded ? copy.editReminder : copy.remindMeLater}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-[8px]">
                        <button
                          type="button"
                          onClick={() => openScheduleSheetForItem(item)}
                          className="min-h-[42px] rounded-[10px] px-[12px] bg-[#6e42e5] text-white font-semibold text-[13.5px] flex items-center justify-center hover:bg-[#5e34d4] active:scale-[0.98] transition-transform duration-100 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
                        >
                          {isScheduled ? copy.viewDemoPlan : copy.scheduleNow}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemindItem(item)}
                          className="min-h-[42px] rounded-[10px] px-[12px] bg-white text-[#0f0f0f] border border-[#e3e3e3] font-semibold text-[13.5px] flex items-center justify-center hover:bg-[#f5f5f5] active:scale-[0.98] transition-transform duration-100 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
                        >
                          {isReminded ? copy.editReminder : copy.remindMeLater}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {!allCardsAnswered && (
            <div className="pt-[16px]">
              <button
                type="button"
                onClick={handleExploreMoreServices}
                className="w-full min-h-[44px] rounded-[10px] bg-white text-[#545454] border border-[#dcdcdc] font-medium text-[13.5px] px-[16px] flex items-center justify-center hover:bg-[#f7f7f7] hover:text-[#0f0f0f] active:scale-[0.98] transition-all duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
              >
                Explore more services
              </button>
            </div>
          )}

          <div className="mt-auto pt-[8px]">
            <BottomSafeArea />
          </div>
        </main>
      )}

      {/* ON-DEMAND SCHEDULE SHEET (Multi-Select Checkboxes + Individual Multi-Booking Queue) */}
      <AnimatePresence>
        {schedulingItem && schedulingCard && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="schedule-sheet-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={closeScheduleSheet}
            className="absolute inset-0 z-40 bg-[#0f0f0f]/45 flex flex-col justify-end"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ y: prefersReducedMotion ? 0 : '100%' }}
              animate={{ y: 0 }}
              exit={{ y: prefersReducedMotion ? 0 : '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white rounded-t-[22px] max-h-[85%] flex flex-col overflow-hidden shadow-[0_-12px_32px_rgba(15,15,15,0.18)] will-change-transform"
            >
              {/* Drag Pill + Sheet Header */}
              <div className="pt-[10px] pb-[12px] px-[18px] border-b border-[#ededed] shrink-0">
                <div className="w-9 h-1 rounded-full bg-[#dedede] mx-auto mb-[12px]" aria-hidden="true" />
                <div className="flex items-start justify-between gap-[10px]">
                  <div className="flex items-start gap-[10px] min-w-0">
                    <img
                      src={schedulingCard.image}
                      alt={getCategoryCopy(schedulingCard).title}
                      className="w-10 h-10 rounded-[10px] object-cover shrink-0 bg-[#f4f3f7] mt-[2px]"
                    />
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-[#6e42e5]">
                        {getCategoryCopy(schedulingCard).title}
                      </p>
                      <h3
                        id="schedule-sheet-title"
                        className="font-display text-[17px] leading-[22px] font-semibold text-[#0f0f0f]"
                      >
                        {sheetStep === 'queue'
                          ? copy.scheduleSheetQueueTitle
                          : getCategoryCopy(schedulingCard).refineQuestion}
                      </h3>
                      <p className="text-[12.5px] leading-[17px] text-[#545454] mt-[2px]">
                        {sheetStep === 'queue'
                          ? copy.scheduleSheetQueueSubtitle
                          : copy.scheduleSheetSubtitle}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={closeScheduleSheet}
                    disabled={isMatchingCustom}
                    aria-label="Close"
                    className="w-9 h-9 -mr-[4px] rounded-full flex items-center justify-center text-[#545454] hover:bg-[#f5f5f5] shrink-0 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>
              </div>

              {sheetStep === 'select' ? (
                <>
                  {/* Multi-Select Square Checkboxes */}
                  <div className="flex-1 overflow-y-auto no-scrollbar px-[18px] py-[14px] flex flex-col gap-[8px]">
                    <div
                      role="group"
                      aria-label={getCategoryCopy(schedulingCard).refineQuestion}
                      className="flex flex-col gap-[8px]"
                    >
                      {schedulingCard.refineOptions.map((opt) => {
                        const active = selectedOptionIds.includes(opt.id);
                        const label = getCategoryCopy(schedulingCard).optionLabel(opt.id, opt.label);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="checkbox"
                            aria-checked={active}
                            onClick={() => toggleSheetOption(opt.id)}
                            className={`w-full min-h-[48px] px-[14px] py-[10px] rounded-[12px] border flex items-center justify-between text-left transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5] ${
                              active
                                ? 'bg-[#f5f2fd] border-[#6e42e5] text-[#6e42e5]'
                                : 'bg-white border-[#e5e5e5] text-[#0f0f0f] hover:bg-[#fafafa]'
                            }`}
                          >
                            <span className="text-[14.5px] font-medium">{label}</span>
                            <span
                              aria-hidden="true"
                              className={`w-5 h-5 rounded-[5px] flex items-center justify-center shrink-0 transition-colors duration-150 ${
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

                    {/* Inline Other-Issue Input (shown when "Other" checkbox is selected) */}
                    {hasOtherSelected && (
                      <div className="pt-[6px] flex flex-col gap-[6px]">
                        <label
                          htmlFor="schedule-other-input"
                          className="text-[12.5px] font-semibold text-[#545454]"
                        >
                          {copy.scheduleSheetOtherLabel}
                        </label>
                        <textarea
                          id="schedule-other-input"
                          rows={2}
                          maxLength={280}
                          value={customOtherText}
                          onChange={(e) => {
                            setCustomOtherText(e.target.value);
                            setSheetFeedback(null);
                          }}
                          placeholder={getCategoryCopy(schedulingCard).placeholder}
                          className="w-full rounded-[10px] border border-[#d8d8d8] bg-[#f7f7f8] p-[12px] text-[14px] leading-[20px] text-[#0f0f0f] placeholder:text-[#757575] focus:outline-none focus:border-[#6e42e5] focus:bg-white transition-colors resize-none"
                        />
                        <p className="text-[12px] leading-[17px] text-[#666666]">
                          {copy.privacyAiNote}
                        </p>
                      </div>
                    )}

                    {/* Inline Safety / Unsupported / Clarification Feedback */}
                    {sheetFeedback && (
                      <div
                        role="alert"
                        className={`mt-[4px] rounded-[12px] p-[12px] text-[13px] leading-[19px] border ${
                          sheetFeedback.type === 'hazardous'
                            ? 'bg-[#fef2f2] border-[#fecaca] text-[#7f1d1d]'
                            : 'bg-[#f7f7f8] border-[#e3e3e3] text-[#333333]'
                        }`}
                      >
                        {sheetFeedback.type === 'hazardous' && (
                          <p className="font-semibold text-[#991b1b] mb-[4px]">
                            {copy.scheduleSheetHazardousTitle}
                          </p>
                        )}
                        <p>{sheetFeedback.message}</p>
                        {sheetFeedback.safetySteps && sheetFeedback.safetySteps.length > 0 && (
                          <ul className="list-disc pl-[18px] mt-[8px] space-y-[4px] text-[12.5px]">
                            {sheetFeedback.safetySteps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Sheet Primary CTA with Selection Count */}
                  {sheetFeedback?.type !== 'hazardous' && (
                    <div className="px-[18px] pt-[12px] border-t border-[#ededed] bg-white shrink-0">
                      <button
                        type="button"
                        disabled={!canContinueScheduleSheet}
                        onClick={handleContinueFromScheduleSheet}
                        className={`w-full min-h-[48px] rounded-[10px] px-[16px] font-semibold text-[14.5px] flex items-center justify-center transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5] ${
                          canContinueScheduleSheet
                            ? 'bg-[#6e42e5] text-white hover:bg-[#5e34d4] active:scale-[0.98]'
                            : 'bg-[#ededed] text-[#757575] cursor-not-allowed'
                        }`}
                      >
                        {continueButtonLabel}
                      </button>
                      <BottomSafeArea />
                    </div>
                  )}
                  {sheetFeedback?.type === 'hazardous' && (
                    <div className="px-[18px] pt-[8px] bg-white shrink-0">
                      <BottomSafeArea />
                    </div>
                  )}
                </>
              ) : (
                /* Step 2 (distinct services ready for individual scheduling) */
                <>
                  <div className="flex-1 overflow-y-auto no-scrollbar px-[18px] py-[14px] flex flex-col gap-[10px]">
                    {sheetFeedback && (
                      <div
                        role="alert"
                        className="rounded-[12px] p-[12px] text-[13px] leading-[19px] border bg-[#f7f7f8] border-[#e3e3e3] text-[#333333]"
                      >
                        <p>{sheetFeedback.message}</p>
                      </div>
                    )}
                    {(schedulingItem.selectedServices || []).map((sub) => {
                      const subDone = sub.status === 'scheduled';
                      return (
                        <div
                          key={sub.id}
                          className="rounded-[12px] border border-[#e5e5e5] bg-white p-[12px] flex items-center gap-[12px]"
                        >
                          <img
                            src={sub.image}
                            alt={sub.title}
                            className="w-11 h-11 rounded-[10px] object-cover shrink-0 bg-[#f4f3f7]"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-[14px] font-semibold text-[#0f0f0f] truncate">
                              {sub.title}
                            </p>
                            <p
                              className={`text-[12px] mt-[2px] ${
                                subDone ? 'text-[#07794c] font-medium' : 'text-[#545454]'
                              }`}
                            >
                              {subDone
                                ? `${copy.demoScheduled}${sub.scheduledSlot ? ` · ${sub.scheduledSlot}` : ''}`
                                : copy.scheduleSheetNotScheduled}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => launchSubServiceBooking(schedulingItem, sub)}
                            className={`min-h-[40px] px-[14px] rounded-[10px] text-[13px] font-semibold shrink-0 transition-transform duration-100 active:scale-[0.97] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5] ${
                              subDone
                                ? 'bg-white border border-[#e3e3e3] text-[#0f0f0f] hover:bg-[#f5f5f5]'
                                : 'bg-[#6e42e5] text-white hover:bg-[#5e34d4]'
                            }`}
                          >
                            {subDone ? copy.viewDemoPlan : copy.scheduleSheetScheduleOne}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="px-[18px] pt-[10px] border-t border-[#ededed] bg-white shrink-0">
                    <button
                      type="button"
                      onClick={() => setSheetStep('select')}
                      className="w-full min-h-[44px] rounded-[10px] bg-[#f5f2fd] text-[#6e42e5] font-semibold text-[13.5px] flex items-center justify-center hover:bg-[#ebe4fb] active:scale-[0.98] transition-transform duration-100 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
                    >
                      {copy.scheduleSheetEditSelection}
                    </button>
                    <BottomSafeArea />
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
