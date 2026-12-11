import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ASSETS } from '../data/assets';
import { DISCOVERY_CARDS, findServiceById, getServiceById } from '../data/catalog';
import { buildUnresolvedRequirement } from '../utils/aiResponseGuard';
import { markTaskStart, recordTaskComplete, trackEvent } from '../utils/analytics';
import {
  areAllCardsAnswered,
  areRound1CardsAnswered,
  buildSelectionItems,
  DEFAULT_SAFETY_STEPS,
  getFirstUnansweredIndex,
  getSelectedCards,
  HOME_EDIT_FIRST_ROUND_COUNT,
  INITIAL_HOME_EDIT_STATE,
  migrateHomeEditState,
} from '../utils/homeEditPlan';
import type {
  AiResult,
  BookingDraft,
  HomeEditChoice,
  HomeEditPhase,
  HomeEditState,
  HomeTab,
  Language,
  PendingReminderDraft,
  SavedNeed,
  ScheduledSubService,
  ScreenName,
  SimulatedBooking,
  ToastMessage,
} from '../types';

const STORAGE_KEY = 'uc_v5_home_planner_state';
const SESSION_APP_DISCOVERY_KEY = 'uc_v5_app_discovery_dismissed';
const SESSION_BOOKING_DISCOVERY_KEY = 'uc_v5_booking_discovery_dismissed';

interface PersistedState {
  language: Language;
  savedNeeds: SavedNeed[];
  bookings: SimulatedBooking[];
  draftNote: string;
  homeEdit: HomeEditState;
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        language:
          parsed.language === 'hi' || parsed.language === 'hinglish' ? parsed.language : 'en',
        savedNeeds: Array.isArray(parsed.savedNeeds) ? parsed.savedNeeds : [],
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
        draftNote: typeof parsed.draftNote === 'string' ? parsed.draftNote : '',
        homeEdit: migrateHomeEditState(parsed.homeEdit),
      };
    }
  } catch {
    // Ignore storage read issues
  }
  return {
    language: 'en',
    savedNeeds: [],
    bookings: [],
    draftNote: '',
    homeEdit: INITIAL_HOME_EDIT_STATE,
  };
}

function getSessionFlag(key: string): boolean {
  try {
    return sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function setSessionFlag(key: string, value: boolean): void {
  try {
    if (value) {
      sessionStorage.setItem(key, '1');
    } else {
      sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore storage write issues
  }
}

interface AppContextValue {
  // Navigation
  currentScreen: ScreenName;
  history: ScreenName[];
  navigate: (screen: ScreenName) => void;
  replaceScreen: (screen: ScreenName) => void;
  goBack: () => void;
  goHome: () => void;
  activeHomeTab: HomeTab;
  setActiveHomeTab: (tab: HomeTab) => void;
  getHomeScrollTop: () => number;
  setHomeScrollTop: (y: number) => void;

  // Language & Draft
  language: Language;
  setLanguage: (lang: Language) => void;
  draftNote: string;
  setDraftNote: (note: string) => void;

  // Discovery Overlays
  appDiscoveryDismissed: boolean;
  dismissAppDiscovery: () => void;
  bookingDiscoveryDismissed: boolean;
  dismissBookingDiscovery: () => void;

  // AI Flow
  activeNote: string;
  aiResult: AiResult | null;
  aiError: string | null;
  isSubmittingAi: boolean;
  submitNeed: (
    noteText: string,
    clarification?: { question: string; answer: string }
  ) => Promise<void>;
  openHazardousGuidance: (noteText: string) => void;
  retryLastAiRequest: () => Promise<void>;

  // Home Planner (Swipe Categories -> Your Selections)
  homeEdit: HomeEditState;
  setHomeEditChoice: (cardId: string, choice: HomeEditChoice, advance?: boolean) => void;
  setHomeEditIndex: (index: number) => void;
  setHomeEditPhase: (phase: HomeEditPhase) => void;
  continueHomeEditMore: () => void;
  skipAllHomeEdit: () => void;
  setHomeEditCategoryServices: (
    planItemId: string,
    selectedOptionIds: string[],
    customOtherText: string,
    services: ScheduledSubService[]
  ) => void;
  removeCarePlanItem: (planItemId: string, trackNotForMe?: boolean) => void;
  resetHomeEdit: () => void;

  // Saved Needs & Reminders
  savedNeeds: SavedNeed[];
  activeReminderNeedId: string | null;
  pendingReminderDraft: PendingReminderDraft | null;
  reminderReturnScreen: ScreenName | null;
  setActiveReminderNeedId: (id: string | null) => void;
  saveNeed: (input: {
    serviceId?: string;
    title: string;
    category: string;
    note: string;
    description?: string;
    image?: string;
    source: 'ai' | 'home-edit' | 'no-service';
  }) => { need: SavedNeed; alreadyExists: boolean };
  isNeedSaved: (serviceId?: string, title?: string) => SavedNeed | undefined;
  updateSavedNeedTitle: (id: string, title: string, note?: string) => void;
  removeSavedNeed: (id: string) => void;
  setNeedReminder: (id: string, dateISO: string, formattedLabel: string) => void;
  removeNeedReminder: (id: string) => void;
  openReminderForNeed: (needId: string, returnToScreen?: ScreenName) => void;
  openReminderForDraft: (draft: PendingReminderDraft) => void;
  confirmReminderForDraft: (dateISO: string, formattedLabel: string) => SavedNeed | null;

  // Bookings
  bookings: SimulatedBooking[];
  bookingDraft: BookingDraft | null;
  activeBooking: SimulatedBooking | null;
  openServiceHandoff: (draft: BookingDraft) => void;
  openBookingFlow: (draft: BookingDraft) => void;
  openBookingDetails: (booking: SimulatedBooking, fromPlacement?: boolean) => void;
  placeSimulatedBooking: (params: { dateLabel: string; timeSlot: string }) => SimulatedBooking;
  justPlacedBooking: boolean;
  clearJustPlacedBooking: () => void;

  // Account Drawer & Toast & Reset
  isAccountOpen: boolean;
  setIsAccountOpen: (open: boolean) => void;
  toast: ToastMessage | null;
  showToast: (msg: Omit<ToastMessage, 'id'>) => void;
  dismissToast: () => void;
  resetDemo: () => void;
}

const AppStateContext = createContext<AppContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Parse localStorage strictly once on initial mount (not on every render)
  const initialRef = useRef<PersistedState | null>(null);
  if (!initialRef.current) {
    initialRef.current = loadPersistedState();
  }
  const initial = initialRef.current;

  const [history, setHistory] = useState<ScreenName[]>(['splash']);
  const [activeHomeTab, setActiveHomeTab] = useState<HomeTab>('uc');
  // Keep scroll position in a ref so scrolling triggers 0 React re-renders
  const homeScrollTopRef = useRef<number>(0);

  const [language, setLanguageState] = useState<Language>(initial.language);
  const [savedNeeds, setSavedNeeds] = useState<SavedNeed[]>(initial.savedNeeds);
  const [bookings, setBookings] = useState<SimulatedBooking[]>(initial.bookings);
  const [draftNote, setDraftNoteState] = useState<string>(initial.draftNote);
  const [homeEdit, setHomeEdit] = useState<HomeEditState>(initial.homeEdit);

  const savedNeedsRef = useRef<SavedNeed[]>(savedNeeds);
  savedNeedsRef.current = savedNeeds;
  const homeEditRef = useRef<HomeEditState>(homeEdit);
  homeEditRef.current = homeEdit;

  const [appDiscoveryDismissed, setAppDiscoveryDismissed] = useState<boolean>(() =>
    getSessionFlag(SESSION_APP_DISCOVERY_KEY)
  );
  const [bookingDiscoveryDismissed, setBookingDiscoveryDismissed] = useState<boolean>(() =>
    getSessionFlag(SESSION_BOOKING_DISCOVERY_KEY)
  );

  const [activeNote, setActiveNote] = useState<string>('');
  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [isSubmittingAi, setIsSubmittingAi] = useState<boolean>(false);
  const lastAiPayloadRef = useRef<{
    note: string;
    clarification?: { question: string; answer: string };
  } | null>(null);
  const submittingRef = useRef<boolean>(false);

  const [activeReminderNeedId, setActiveReminderNeedId] = useState<string | null>(null);
  const [pendingReminderDraft, setPendingReminderDraft] = useState<PendingReminderDraft | null>(
    null
  );
  const [reminderReturnScreen, setReminderReturnScreen] = useState<ScreenName | null>(null);
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | null>(null);
  const [activeBooking, setActiveBooking] = useState<SimulatedBooking | null>(null);
  const [justPlacedBooking, setJustPlacedBooking] = useState<boolean>(false);

  const [isAccountOpen, setIsAccountOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentScreen = history[history.length - 1] || 'home';

  // Idle preload of all 8 Home Planner card images so swipe transitions never flicker or blank-frame
  useEffect(() => {
    const urls = [
      ASSETS.cardHomeCleaning,
      ASSETS.cardAcServicing,
      ASSETS.cardPlumbingTap,
      ASSETS.cardElectricalCare,
      ASSETS.cardApplianceCare,
      ASSETS.cardCarpentryCare,
      ASSETS.cardBeautyGrooming,
      ASSETS.cardPestControl,
    ];
    const preload = () => {
      urls.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      });
    };
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(preload, { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = setTimeout(preload, 500);
    return () => clearTimeout(timer);
  }, []);

  // Debounced localStorage persistence to avoid main-thread stalls during rapid interactions
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const payload: PersistedState = {
          language,
          savedNeeds,
          bookings,
          draftNote,
          homeEdit,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage quota errors
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [language, savedNeeds, bookings, draftNote, homeEdit]);

  const getHomeScrollTop = useCallback(() => homeScrollTopRef.current, []);
  const setHomeScrollTop = useCallback((y: number) => {
    homeScrollTopRef.current = y;
  }, []);

  const showToast = useCallback((msg: Omit<ToastMessage, 'id'>) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    const id = `toast-${Date.now()}`;
    setToast({ ...msg, id });
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, msg.onUndo ? 4600 : 2500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const navigate = useCallback((screen: ScreenName) => {
    setHistory((prev) => {
      if (prev[prev.length - 1] === screen) return prev;
      return [...prev, screen];
    });
  }, []);

  const replaceScreen = useCallback((screen: ScreenName) => {
    setHistory((prev) => {
      if (prev.length <= 1) return [screen];
      return [...prev.slice(0, -1), screen];
    });
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length <= 1) return ['home'];
      const next = prev.slice(0, -1);
      const top = next[next.length - 1];
      if (top === 'ai-loading' || top === 'booking-placed' || top === 'splash') {
        const filtered = next.filter(
          (s) => s !== 'ai-loading' && s !== 'booking-placed' && s !== 'splash'
        );
        return filtered.length > 0 ? filtered : ['home'];
      }
      return next;
    });
  }, []);

  const goHome = useCallback(() => {
    setHistory(['home']);
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const setDraftNote = useCallback((note: string) => {
    setDraftNoteState(note);
  }, []);

  const dismissAppDiscovery = useCallback(() => {
    setAppDiscoveryDismissed(true);
    setSessionFlag(SESSION_APP_DISCOVERY_KEY, true);
  }, []);

  const dismissBookingDiscovery = useCallback(() => {
    setBookingDiscoveryDismissed(true);
    setSessionFlag(SESSION_BOOKING_DISCOVERY_KEY, true);
  }, []);

  const openHazardousGuidance = useCallback(
    (noteText: string) => {
      const cleaned = noteText.trim();
      if (!cleaned) return;
      setActiveNote(cleaned);
      setDraftNoteState(cleaned);
      setAiError(null);
      setAiResult({
        outcome: 'hazardous',
        language,
        originalNote: cleaned,
        summaryTag: '',
        hazardous: {
          headline:
            language === 'hi'
              ? 'कृपया पहले अपनी सुरक्षा का ध्यान रखें'
              : language === 'hinglish'
                ? 'Pehle apni safety ka dhyan rakhein'
                : 'Please prioritise your safety first',
          explanation:
            language === 'hi'
              ? 'यह एक गंभीर सुरक्षा स्थिति हो सकती है जिसके लिए सामान्य होम सर्विस के बजाय तुरंत आपातकालीन या गैस/बिजली सहायता की जरूरत है।'
              : language === 'hinglish'
                ? 'Yeh ek urgent safety hazard ho sakta hai jiske liye standard home service booking ke bajay emergency ya utility helpline ki zaroorat hai.'
                : 'This sounds like an urgent safety hazard that requires emergency services or your utility supplier — not a standard home service booking.',
          safetySteps: DEFAULT_SAFETY_STEPS,
        },
      });
      navigate('ai-hazardous');
    },
    [language, navigate]
  );

  const submitNeed = useCallback(
    async (noteText: string, clarification?: { question: string; answer: string }) => {
      const cleaned = noteText.trim();
      if (!cleaned || submittingRef.current) return;

      submittingRef.current = true;
      setIsSubmittingAi(true);
      setActiveNote(cleaned);
      setDraftNoteState(cleaned);
      setAiError(null);
      lastAiPayloadRef.current = { note: cleaned, clarification };
      markTaskStart('need-flow');
      trackEvent('need_identified', {
        source: clarification ? 'clarification' : 'describe_need',
        language,
      });

      setHistory((prev) => {
        const top = prev[prev.length - 1];
        if (top === 'ai-loading') return prev;
        return [...prev, 'ai-loading'];
      });

      const reqStartedAt = performance.now();
      try {
        const res = await fetch('/api/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            note: cleaned,
            language,
            clarificationQuestion: clarification?.question,
            clarificationAnswer: clarification?.answer,
          }),
        });

        const data = await res.json().catch(() => ({}));

        const calmAiError =
          'The assistant is temporarily unavailable. Your note is still saved — you can try again in a moment or go back.';

        if (!res.ok) {
          trackEvent('ai_failure', {
            reason: typeof data.code === 'string' ? data.code : `HTTP_${res.status}`,
            language,
          });
          setAiError(calmAiError);
          replaceScreen('ai-error');
          return;
        }

        const rawResult = data as AiResult;
        let result: AiResult = rawResult;
        if (rawResult.outcome === 'recommendation') {
          const verifiedRecs = (rawResult.recommendations || []).filter((r) =>
            Boolean(findServiceById(r.serviceId))
          );
          if (verifiedRecs.length === 0) {
            result = {
              ...rawResult,
              outcome: 'unsupported',
              recommendations: undefined,
              unsupported: buildUnresolvedRequirement(language),
            };
          } else {
            result = {
              ...rawResult,
              recommendations: verifiedRecs,
            };
          }
        }

        const measuredLatency =
          typeof result.latencyMs === 'number'
            ? result.latencyMs
            : Math.round(performance.now() - reqStartedAt);
        setAiResult(result);
        trackEvent('ai_outcome', {
          outcome: result.outcome,
          recommendationCount: result.recommendations?.length || 0,
          latencyMs: measuredLatency,
          language,
        });

        switch (result.outcome) {
          case 'recommendation':
            replaceScreen('ai-recommendation');
            break;
          case 'clarification':
            replaceScreen('ai-clarification');
            break;
          case 'no_service_needed':
            recordTaskComplete('need-flow', 'no_service_needed');
            replaceScreen('ai-no-service');
            break;
          case 'unsupported':
            recordTaskComplete('need-flow', 'unsupported');
            replaceScreen('ai-unsupported');
            break;
          case 'hazardous':
            recordTaskComplete('need-flow', 'hazardous');
            replaceScreen('ai-hazardous');
            break;
          default:
            trackEvent('ai_failure', { reason: 'UNKNOWN_OUTCOME', language });
            setAiError(calmAiError);
            replaceScreen('ai-error');
        }
      } catch {
        trackEvent('ai_failure', { reason: 'NETWORK_ERROR', language });
        setAiError(
          'The assistant is temporarily unavailable. Your note is still saved — you can try again in a moment or go back.'
        );
        replaceScreen('ai-error');
      } finally {
        submittingRef.current = false;
        setIsSubmittingAi(false);
      }
    },
    [language, replaceScreen]
  );

  const retryLastAiRequest = useCallback(async () => {
    const last = lastAiPayloadRef.current;
    if (!last) {
      navigate('describe-need');
      return;
    }
    await submitNeed(last.note, last.clarification);
  }, [navigate, submitNeed]);

  const isNeedSaved = useCallback((serviceId?: string, title?: string): SavedNeed | undefined => {
    const normalizedTitle = (title || '').trim().toLowerCase();
    return savedNeedsRef.current.find((item) => {
      if (serviceId && item.serviceId && item.serviceId === serviceId) return true;
      if (normalizedTitle && item.title.trim().toLowerCase() === normalizedTitle) return true;
      return false;
    });
  }, []);

  const saveNeed = useCallback(
    (input: {
      serviceId?: string;
      title: string;
      category: string;
      note: string;
      description?: string;
      image?: string;
      source: 'ai' | 'home-edit' | 'no-service';
    }): { need: SavedNeed; alreadyExists: boolean } => {
      const existing = isNeedSaved(input.serviceId, input.title);
      if (existing) {
        return { need: existing, alreadyExists: true };
      }
      const catalogService = getServiceById(input.serviceId);
      const newNeed: SavedNeed = {
        id: `need-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        serviceId: input.serviceId,
        title: input.title,
        category: input.category,
        note: input.note,
        description: input.description || catalogService.description,
        image: input.image || catalogService.image,
        savedAt: new Date().toISOString(),
        source: input.source,
        status: 'saved',
      };
      setSavedNeeds((prev) => [newNeed, ...prev]);
      trackEvent('need_saved', {
        source: input.source,
        serviceId: input.serviceId || 'custom',
      });
      recordTaskComplete('need-flow', 'need_saved');
      return { need: newNeed, alreadyExists: false };
    },
    [isNeedSaved]
  );

  const updateSavedNeedTitle = useCallback((id: string, title: string, note?: string) => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setSavedNeeds((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              title: cleanTitle,
              note: typeof note === 'string' ? note.trim() : item.note,
            }
          : item
      )
    );
  }, []);

  const removeSavedNeed = useCallback(
    (id: string) => {
      const list = savedNeedsRef.current;
      const removedIndex = list.findIndex((item) => item.id === id);
      const removedItem = removedIndex >= 0 ? list[removedIndex] : undefined;
      if (!removedItem) return;

      setSavedNeeds((prev) => prev.filter((item) => item.id !== id));

      const snapshot = removedItem;
      const idx = removedIndex;
      showToast({
        text: `Removed "${snapshot.title}"`,
        tone: 'neutral',
        undoLabel: 'Undo',
        onUndo: () => {
          setSavedNeeds((prev) => {
            if (prev.some((n) => n.id === snapshot.id)) return prev;
            const copy = [...prev];
            copy.splice(Math.min(idx, copy.length), 0, snapshot);
            return copy;
          });
        },
      });
    },
    [showToast]
  );

  const setNeedReminder = useCallback((id: string, dateISO: string, formattedLabel: string) => {
    const existing = savedNeedsRef.current.find((item) => item.id === id);
    const isEdit = Boolean(existing?.reminderConfirmed);
    setSavedNeeds((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              reminderDateISO: dateISO,
              reminderLabel: formattedLabel,
              reminderConfirmed: true,
            }
          : item
      )
    );
    setHomeEdit((prev) => ({
      ...prev,
      planItems: prev.planItems.map((p) =>
        p.savedNeedId === id
          ? {
              ...p,
              status: p.status === 'scheduled' ? 'scheduled' : 'reminded',
              reminderLabel: formattedLabel,
            }
          : p
      ),
    }));
    trackEvent(isEdit ? 'reminder_edited' : 'reminder_created', { dateISO });
  }, []);

  const removeNeedReminder = useCallback(
    (id: string) => {
      const target = savedNeedsRef.current.find((item) => item.id === id);
      if (!target) return;
      trackEvent('reminder_removed', { needId: id });

      const snap = {
        dateISO: target.reminderDateISO,
        label: target.reminderLabel,
        confirmed: target.reminderConfirmed,
      };

      setSavedNeeds((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                reminderDateISO: undefined,
                reminderLabel: undefined,
                reminderConfirmed: false,
              }
            : item
        )
      );

      setHomeEdit((prev) => ({
        ...prev,
        planItems: prev.planItems.map((p) =>
          p.savedNeedId === id
            ? {
                ...p,
                status: p.status === 'reminded' ? 'pending' : p.status,
                reminderLabel: undefined,
              }
            : p
        ),
      }));

      showToast({
        text: 'Calendar reminder removed',
        tone: 'neutral',
        undoLabel: 'Undo',
        onUndo: () => {
          setSavedNeeds((prev) =>
            prev.map((item) =>
              item.id === id
                ? {
                    ...item,
                    reminderDateISO: snap.dateISO,
                    reminderLabel: snap.label,
                    reminderConfirmed: snap.confirmed,
                  }
                : item
            )
          );
          setHomeEdit((prev) => ({
            ...prev,
            planItems: prev.planItems.map((p) =>
              p.savedNeedId === id
                ? {
                    ...p,
                    status: p.status === 'pending' && snap.confirmed ? 'reminded' : p.status,
                    reminderLabel: snap.label,
                  }
                : p
            ),
          }));
        },
      });
    },
    [showToast]
  );

  const openReminderForNeed = useCallback(
    (needId: string, returnToScreen?: ScreenName) => {
      setPendingReminderDraft(null);
      setActiveReminderNeedId(needId);
      setReminderReturnScreen(returnToScreen ?? null);
      navigate('reminder');
    },
    [navigate]
  );

  const openReminderForDraft = useCallback(
    (draft: PendingReminderDraft) => {
      setActiveReminderNeedId(null);
      setPendingReminderDraft(draft);
      setReminderReturnScreen(draft.returnToScreen ?? null);
      navigate('reminder');
    },
    [navigate]
  );

  const confirmReminderForDraft = useCallback(
    (dateISO: string, formattedLabel: string): SavedNeed | null => {
      if (!pendingReminderDraft) return null;
      const { need } = saveNeed({
        serviceId: pendingReminderDraft.serviceId,
        title: pendingReminderDraft.title,
        category: pendingReminderDraft.category,
        note: pendingReminderDraft.note,
        description: pendingReminderDraft.description,
        image: pendingReminderDraft.image,
        source: pendingReminderDraft.source,
      });

      setSavedNeeds((prev) =>
        prev.map((item) =>
          item.id === need.id
            ? {
                ...item,
                reminderDateISO: dateISO,
                reminderLabel: formattedLabel,
                reminderConfirmed: true,
              }
            : item
        )
      );
      trackEvent('reminder_created', { dateISO });

      if (pendingReminderDraft.planItemId) {
        const planId = pendingReminderDraft.planItemId;
        setHomeEdit((prev) => ({
          ...prev,
          planItems: prev.planItems.map((p) =>
            p.id === planId
              ? {
                  ...p,
                  status: p.status === 'scheduled' ? 'scheduled' : 'reminded',
                  savedNeedId: need.id,
                  reminderLabel: formattedLabel,
                }
              : p
          ),
        }));
      }

      setActiveReminderNeedId(need.id);
      setPendingReminderDraft(null);
      return {
        ...need,
        reminderDateISO: dateISO,
        reminderLabel: formattedLabel,
        reminderConfirmed: true,
      };
    },
    [pendingReminderDraft, saveNeed]
  );

  // Home Planner Actions (Swipe Categories -> Your Selections)
  const setHomeEditChoice = useCallback(
    (cardId: string, choice: HomeEditChoice, advance = true) => {
      setHomeEdit((prev) => {
        const nextSelections: Record<string, HomeEditChoice> = {
          ...prev.selections,
          [cardId]: choice,
        };
        let nextPlanItems = [...prev.planItems];
        const nextDismissed = prev.dismissedItemIds.filter((id) => id !== `sel-${cardId}`);

        // Immediately remove category from selections if changed to skipped
        if (choice === 'skipped') {
          nextPlanItems = nextPlanItems.filter((item) => item.categoryId !== cardId);
        }

        let nextIndex = advance
          ? Math.min(prev.currentIndex + 1, DISCOVERY_CARDS.length)
          : prev.currentIndex;

        // Round 1 finishes after card 4 -> go straight to selections (no extra screen)
        if (
          advance &&
          !prev.expandedDeck &&
          nextIndex >= HOME_EDIT_FIRST_ROUND_COUNT &&
          DISCOVERY_CARDS.length > HOME_EDIT_FIRST_ROUND_COUNT
        ) {
          if (!areRound1CardsAnswered(nextSelections)) {
            nextIndex = getFirstUnansweredIndex(nextSelections, HOME_EDIT_FIRST_ROUND_COUNT);
            return {
              ...prev,
              selections: nextSelections,
              planItems: nextPlanItems,
              dismissedItemIds: nextDismissed,
              currentIndex: nextIndex,
              phase: 'discover',
            };
          }

          const round1SelectedCount = DISCOVERY_CARDS.slice(0, HOME_EDIT_FIRST_ROUND_COUNT).filter(
            (card) => nextSelections[card.id] === 'selected'
          ).length;

          trackEvent('discover_round1_completed', {
            selectedCount: round1SelectedCount,
            skippedCount: HOME_EDIT_FIRST_ROUND_COUNT - round1SelectedCount,
          });

          const items = buildSelectionItems(nextSelections, nextPlanItems, nextDismissed);
          return {
            ...prev,
            selections: nextSelections,
            planItems: items,
            dismissedItemIds: nextDismissed,
            currentIndex: HOME_EDIT_FIRST_ROUND_COUNT,
            phase: 'selections',
          };
        }

        if (nextIndex >= DISCOVERY_CARDS.length) {
          if (!areAllCardsAnswered(nextSelections)) {
            nextIndex = getFirstUnansweredIndex(nextSelections);
            return {
              ...prev,
              selections: nextSelections,
              planItems: nextPlanItems,
              dismissedItemIds: nextDismissed,
              currentIndex: nextIndex,
              phase: 'discover',
            };
          }

          const selectedCards = getSelectedCards(nextSelections);
          const skippedCount = DISCOVERY_CARDS.length - selectedCards.length;

          trackEvent('home_edit_completed', {
            selectedCount: selectedCards.length,
            skippedCount,
          });

          const items = buildSelectionItems(nextSelections, nextPlanItems, nextDismissed);
          return {
            ...prev,
            selections: nextSelections,
            planItems: items,
            dismissedItemIds: nextDismissed,
            currentIndex: DISCOVERY_CARDS.length,
            phase: 'selections',
          };
        }

        return {
          ...prev,
          selections: nextSelections,
          planItems: nextPlanItems,
          dismissedItemIds: nextDismissed,
          currentIndex: nextIndex,
          phase: 'discover',
        };
      });
    },
    []
  );

  const setHomeEditIndex = useCallback((index: number) => {
    setHomeEdit((prev) => ({
      ...prev,
      phase: 'discover',
      currentIndex: Math.max(0, Math.min(index, DISCOVERY_CARDS.length)),
    }));
  }, []);

  const continueHomeEditMore = useCallback(() => {
    setHomeEdit((prev) => ({
      ...prev,
      phase: 'discover',
      expandedDeck: true,
      currentIndex: HOME_EDIT_FIRST_ROUND_COUNT,
    }));
  }, []);

  const skipAllHomeEdit = useCallback(() => {
    setHomeEdit((prev) => ({
      ...prev,
      phase: 'discover',
      planItems: [],
      dismissedItemIds: [],
      currentIndex: DISCOVERY_CARDS.length,
    }));
  }, []);

  const setHomeEditPhase = useCallback((phase: HomeEditPhase) => {
    setHomeEdit((prev) => {
      if (phase === 'selections') {
        const items = buildSelectionItems(prev.selections, prev.planItems, prev.dismissedItemIds);
        return {
          ...prev,
          phase: 'selections',
          planItems: items,
        };
      }
      return {
        ...prev,
        phase,
      };
    });
  }, []);

  const removeCarePlanItem = useCallback(
    (planItemId: string, trackNotForMe = true) => {
      const currentItems = homeEditRef.current.planItems;
      const idx = currentItems.findIndex((item) => item.id === planItemId);
      const removed = idx >= 0 ? currentItems[idx] : undefined;
      if (!removed) return;

      if (trackNotForMe) {
        trackEvent('recommendation_not_for_me', {
          serviceId: removed.serviceId || removed.categoryId,
          categoryId: removed.categoryId,
          language,
        });
      }

      setHomeEdit((prev) => ({
        ...prev,
        selections: {
          ...prev.selections,
          [removed.categoryId]: 'skipped',
        },
        planItems: prev.planItems.filter((item) => item.id !== planItemId),
        dismissedItemIds: prev.dismissedItemIds.includes(planItemId)
          ? prev.dismissedItemIds
          : [...prev.dismissedItemIds, planItemId],
      }));

      showToast({
        text: `Removed "${removed.title}"`,
        tone: 'neutral',
        undoLabel: 'Undo',
        onUndo: () => {
          setHomeEdit((prev) => {
            if (prev.planItems.some((item) => item.id === removed.id)) return prev;
            const copy = [...prev.planItems];
            copy.splice(Math.min(idx, copy.length), 0, removed);
            return {
              ...prev,
              selections: {
                ...prev.selections,
                [removed.categoryId]: 'selected',
              },
              planItems: copy,
              dismissedItemIds: prev.dismissedItemIds.filter((id) => id !== planItemId),
            };
          });
        },
      });
    },
    [language, showToast]
  );

  const setHomeEditCategoryServices = useCallback(
    (
      planItemId: string,
      selectedOptionIds: string[],
      customOtherText: string,
      services: ScheduledSubService[]
    ) => {
      setHomeEdit((prev) => ({
        ...prev,
        planItems: prev.planItems.map((p) => {
          if (p.id !== planItemId) return p;
          const allScheduled =
            services.length > 0 && services.every((svc) => svc.status === 'scheduled');
          const firstScheduled = services.find((svc) => svc.status === 'scheduled');
          return {
            ...p,
            selectedOptionIds,
            customOtherText,
            selectedServices: services,
            status: allScheduled
              ? 'scheduled'
              : p.status === 'reminded'
                ? 'reminded'
                : 'pending',
            serviceId: services.length === 1 ? services[0].serviceId : firstScheduled?.serviceId,
            scheduledServiceTitle:
              services.length === 1 ? services[0].title : firstScheduled?.title,
            bookingId:
              services.length === 1 ? services[0].bookingId : firstScheduled?.bookingId,
            scheduledSlot:
              services.length === 1 ? services[0].scheduledSlot : firstScheduled?.scheduledSlot,
          };
        }),
      }));
    },
    []
  );

  const resetHomeEdit = useCallback(() => {
    setHomeEdit(INITIAL_HOME_EDIT_STATE);
  }, []);

  const openServiceHandoff = useCallback(
    (draft: BookingDraft) => {
      trackEvent('service_handoff_opened', { serviceId: draft.serviceId });
      setBookingDraft({ ...draft, fromHandoff: true });
      navigate('service-handoff');
    },
    [navigate]
  );

  const openBookingFlow = useCallback(
    (draft: BookingDraft) => {
      setBookingDraft(draft);
      navigate('booking-select');
    },
    [navigate]
  );

  const openBookingDetails = useCallback(
    (booking: SimulatedBooking, fromPlacement = false) => {
      setActiveBooking(booking);
      setJustPlacedBooking(fromPlacement);
      navigate('booking-confirmation');
    },
    [navigate]
  );

  const placeSimulatedBooking = useCallback(
    (params: { dateLabel: string; timeSlot: string }): SimulatedBooking => {
      const service = getServiceById(bookingDraft?.serviceId);
      let linkedNeedId = bookingDraft?.linkedSavedNeedId;

      if (bookingDraft?.sourcePlanItemId && !linkedNeedId) {
        const { need } = saveNeed({
          serviceId: bookingDraft.serviceId || service.id,
          title: bookingDraft.serviceTitle || service.title,
          category: bookingDraft.category || service.category,
          note: bookingDraft.originalNote || bookingDraft.serviceTitle || service.title,
          description: bookingDraft.description || service.description,
          image: bookingDraft.image || service.image,
          source: 'home-edit',
        });
        linkedNeedId = need.id;
      }

      const created: SimulatedBooking = {
        id: `bk-${Date.now()}`,
        bookingCode: 'DEMO',
        serviceId: bookingDraft?.serviceId || service.id,
        serviceTitle: bookingDraft?.serviceTitle || service.title,
        category: bookingDraft?.category || service.category,
        dateLabel: params.dateLabel,
        timeSlot: params.timeSlot,
        address: 'Your address (example)',
        status: 'PLACED',
        createdAt: new Date().toISOString(),
        originalNote: bookingDraft?.originalNote,
        linkedSavedNeedId: linkedNeedId,
        sourcePlanItemId: bookingDraft?.sourcePlanItemId,
        sourceSubServiceId: bookingDraft?.sourceSubServiceId,
        returnToScreen: bookingDraft?.returnToScreen,
      };

      setBookings((prev) => [created, ...prev]);
      trackEvent('simulated_booking_placed', {
        serviceId: created.serviceId,
        bookingCode: created.bookingCode,
        isSimulated: true,
      });
      recordTaskComplete('need-flow', 'simulated_booking');

      setSavedNeeds((prev) =>
        prev.map((need) => {
          if (
            (created.linkedSavedNeedId && need.id === created.linkedSavedNeedId) ||
            (need.serviceId && need.serviceId === created.serviceId)
          ) {
            return { ...need, status: 'booking_placed' };
          }
          return need;
        })
      );

      if (created.sourcePlanItemId) {
        const planId = created.sourcePlanItemId;
        const subId = created.sourceSubServiceId;
        const slotText = `${params.dateLabel}, ${params.timeSlot}`;
        setHomeEdit((prev) => ({
          ...prev,
          planItems: prev.planItems.map((p) => {
            if (p.id !== planId) return p;

            if (p.selectedServices && p.selectedServices.length > 0) {
              const updatedSubServices: ScheduledSubService[] = p.selectedServices.map((sub) => {
                const isMatch = subId ? sub.id === subId : sub.serviceId === created.serviceId;
                return isMatch
                  ? {
                      ...sub,
                      status: 'scheduled',
                      bookingId: created.id,
                      savedNeedId: linkedNeedId || sub.savedNeedId,
                      scheduledSlot: slotText,
                    }
                  : sub;
              });
              const allScheduled = updatedSubServices.every((sub) => sub.status === 'scheduled');
              return {
                ...p,
                selectedServices: updatedSubServices,
                status: allScheduled
                  ? 'scheduled'
                  : p.status === 'reminded'
                    ? 'reminded'
                    : 'pending',
                serviceId: created.serviceId,
                scheduledServiceTitle: created.serviceTitle,
                bookingId: created.id,
                savedNeedId: linkedNeedId || p.savedNeedId,
                scheduledSlot: slotText,
              };
            }

            return {
              ...p,
              status: 'scheduled',
              serviceId: created.serviceId,
              scheduledServiceTitle: created.serviceTitle,
              bookingId: created.id,
              savedNeedId: linkedNeedId || p.savedNeedId,
              scheduledSlot: slotText,
            };
          }),
        }));
      }

      setActiveBooking(created);
      setJustPlacedBooking(true);
      replaceScreen('booking-placed');
      return created;
    },
    [bookingDraft, replaceScreen, saveNeed]
  );

  const clearJustPlacedBooking = useCallback(() => {
    setJustPlacedBooking(false);
  }, []);

  const resetDemo = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setSessionFlag(SESSION_APP_DISCOVERY_KEY, false);
    setSessionFlag(SESSION_BOOKING_DISCOVERY_KEY, false);

    setLanguageState('en');
    setSavedNeeds([]);
    setBookings([]);
    setDraftNoteState('');
    setHomeEdit(INITIAL_HOME_EDIT_STATE);
    setActiveNote('');
    setAiResult(null);
    setAiError(null);
    setIsSubmittingAi(false);
    setActiveReminderNeedId(null);
    setPendingReminderDraft(null);
    setReminderReturnScreen(null);
    setBookingDraft(null);
    setActiveBooking(null);
    setJustPlacedBooking(false);
    setAppDiscoveryDismissed(false);
    setBookingDiscoveryDismissed(false);
    homeScrollTopRef.current = 0;
    setActiveHomeTab('uc');
    setIsAccountOpen(false);
    setHistory(['splash']);
    showToast({ text: 'Demo reset to fresh start', tone: 'neutral' });
  }, [showToast]);

  const contextValue = useMemo<AppContextValue>(
    () => ({
      currentScreen,
      history,
      navigate,
      replaceScreen,
      goBack,
      goHome,
      activeHomeTab,
      setActiveHomeTab,
      getHomeScrollTop,
      setHomeScrollTop,
      language,
      setLanguage,
      draftNote,
      setDraftNote,
      appDiscoveryDismissed,
      dismissAppDiscovery,
      bookingDiscoveryDismissed,
      dismissBookingDiscovery,
      activeNote,
      aiResult,
      aiError,
      isSubmittingAi,
      submitNeed,
      openHazardousGuidance,
      retryLastAiRequest,
      homeEdit,
      setHomeEditChoice,
      setHomeEditIndex,
      setHomeEditPhase,
      continueHomeEditMore,
      skipAllHomeEdit,
      setHomeEditCategoryServices,
      removeCarePlanItem,
      resetHomeEdit,
      savedNeeds,
      activeReminderNeedId,
      pendingReminderDraft,
      reminderReturnScreen,
      setActiveReminderNeedId,
      saveNeed,
      isNeedSaved,
      updateSavedNeedTitle,
      removeSavedNeed,
      setNeedReminder,
      removeNeedReminder,
      openReminderForNeed,
      openReminderForDraft,
      confirmReminderForDraft,
      bookings,
      bookingDraft,
      activeBooking,
      openServiceHandoff,
      openBookingFlow,
      openBookingDetails,
      placeSimulatedBooking,
      justPlacedBooking,
      clearJustPlacedBooking,
      isAccountOpen,
      setIsAccountOpen,
      toast,
      showToast,
      dismissToast,
      resetDemo,
    }),
    [
      currentScreen,
      history,
      navigate,
      replaceScreen,
      goBack,
      goHome,
      activeHomeTab,
      getHomeScrollTop,
      setHomeScrollTop,
      language,
      setLanguage,
      draftNote,
      setDraftNote,
      appDiscoveryDismissed,
      dismissAppDiscovery,
      bookingDiscoveryDismissed,
      dismissBookingDiscovery,
      activeNote,
      aiResult,
      aiError,
      isSubmittingAi,
      submitNeed,
      openHazardousGuidance,
      retryLastAiRequest,
      homeEdit,
      setHomeEditChoice,
      setHomeEditIndex,
      setHomeEditPhase,
      continueHomeEditMore,
      skipAllHomeEdit,
      setHomeEditCategoryServices,
      removeCarePlanItem,
      resetHomeEdit,
      savedNeeds,
      activeReminderNeedId,
      pendingReminderDraft,
      reminderReturnScreen,
      saveNeed,
      isNeedSaved,
      updateSavedNeedTitle,
      removeSavedNeed,
      setNeedReminder,
      removeNeedReminder,
      openReminderForNeed,
      openReminderForDraft,
      confirmReminderForDraft,
      bookings,
      bookingDraft,
      activeBooking,
      openServiceHandoff,
      openBookingFlow,
      openBookingDetails,
      placeSimulatedBooking,
      justPlacedBooking,
      clearJustPlacedBooking,
      isAccountOpen,
      toast,
      showToast,
      dismissToast,
      resetDemo,
    ]
  );

  return <AppStateContext.Provider value={contextValue}>{children}</AppStateContext.Provider>;
};

export function useAppState(): AppContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
