import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BottomSafeArea,
  CompactLanguageDropdown,
  StatusBar,
} from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';
import { I18N } from '../data/i18n';
import { trackEvent } from '../utils/analytics';
import { isHazardousText } from '../utils/homeEditPlan';

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

/**
 * Safely merges base text + finalized chunks + interim text without duplicating
 * repeated tokens emitted by mobile Web Speech engines.
 */
function mergeDictationSegments(base: string, finalChunks: string[], interim: string): string {
  const dedupedFinals: string[] = [];
  for (const raw of finalChunks) {
    const clean = raw.trim();
    if (!clean) continue;
    const prev = dedupedFinals[dedupedFinals.length - 1];
    if (prev && (prev.toLowerCase() === clean.toLowerCase() || prev.toLowerCase().endsWith(clean.toLowerCase()))) {
      continue;
    }
    if (prev && clean.toLowerCase().startsWith(prev.toLowerCase())) {
      dedupedFinals[dedupedFinals.length - 1] = clean;
      continue;
    }
    dedupedFinals.push(clean);
  }

  const finalJoined = dedupedFinals.join(' ').trim();
  const cleanInterim = interim.trim();
  const effectiveInterim =
    cleanInterim && finalJoined.toLowerCase().endsWith(cleanInterim.toLowerCase())
      ? ''
      : cleanInterim;

  return [base.trim(), finalJoined, effectiveInterim].filter(Boolean).join(' ');
}

export const DescribeNeedScreen: React.FC = () => {
  const {
    language,
    draftNote,
    setDraftNote,
    goBack,
    submitNeed,
    openHazardousGuidance,
    isSubmittingAi,
  } = useAppState();

  const t = I18N[language];
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Local note state eliminates global AppStateContext re-renders on every keystroke
  const [localNote, setLocalNote] = useState<string>(draftNote);
  const localNoteRef = useRef<string>(localNote);
  localNoteRef.current = localNote;

  const [isFocused, setIsFocused] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [hasLiveAudio, setHasLiveAudio] = useState(false);
  const [micError, setMicError] = useState<{ title: string; body: string } | null>(null);
  const [activePromptIdx, setActivePromptIdx] = useState<number | null>(null);

  // Direct DOM refs for 60 FPS audio bars — ZERO React re-renders during live dictation!
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const baseTextRef = useRef<string>('');
  const manualStopRef = useRef<boolean>(false);

  // Keep local state in sync if draftNote was seeded externally (e.g. from search bar)
  useEffect(() => {
    if (draftNote !== localNoteRef.current) {
      setLocalNote(draftNote);
    }
  }, [draftNote]);

  // Debounced sync back to context so persistence works without per-keystroke tree re-renders
  useEffect(() => {
    const timer = setTimeout(() => {
      setDraftNote(localNote);
    }, 320);
    return () => clearTimeout(timer);
  }, [localNote, setDraftNote]);

  const stopAudioMeter = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setHasLiveAudio(false);
  }, []);

  const stopVoiceCapture = useCallback(() => {
    manualStopRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already stopped
      }
      recognitionRef.current = null;
    }
    stopAudioMeter();
    setIsListening(false);
  }, [stopAudioMeter]);

  // Clean up mic and flush latest draft on unmount
  useEffect(() => {
    return () => {
      stopVoiceCapture();
      setDraftNote(localNoteRef.current);
    };
  }, [stopVoiceCapture, setDraftNote]);

  // Stop active voice capture cleanly if user switches language
  useEffect(() => {
    if (isListening) {
      stopVoiceCapture();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const startAudioMeter = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const bins = [2, 5, 8, 12, 16];
      setHasLiveAudio(true);

      const tick = () => {
        analyser.getByteFrequencyData(dataArray);
        for (let i = 0; i < bins.length; i++) {
          const el = barRefs.current[i];
          if (el) {
            const val = dataArray[bins[i]] || 0;
            const scale = Math.max(0.24, Math.min(1, val / 165));
            el.style.transform = `scaleY(${scale.toFixed(2)})`;
          }
        }
        rafIdRef.current = requestAnimationFrame(tick);
      };
      rafIdRef.current = requestAnimationFrame(tick);
    } catch {
      // Fallback CSS wave bars remain active cleanly
    }
  };

  const startVoiceCapture = async () => {
    setMicError(null);
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRec) {
      trackEvent('voice_error', { errorType: 'unsupported', language });
      setMicError({
        title: t.micUnsupportedTitle,
        body: t.micUnsupportedBody,
      });
      return;
    }

    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const permStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        permStream.getTracks().forEach((tr) => tr.stop());
      } catch {
        trackEvent('voice_error', { errorType: 'permission_denied', language });
        setMicError({
          title: t.micDeniedTitle,
          body: t.micDeniedBody,
        });
        return;
      }
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = t.speechLang;
      recognition.interimResults = true;
      recognition.continuous = true;

      baseTextRef.current = localNoteRef.current.trim();
      manualStopRef.current = false;

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        if (manualStopRef.current) return;
        const finals: string[] = [];
        let interimSegment = '';

        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res[0]?.transcript || '';
          if (res.isFinal) {
            finals.push(text);
          } else {
            interimSegment += text;
          }
        }

        const merged = mergeDictationSegments(baseTextRef.current, finals, interimSegment);
        setLocalNote(merged);
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        const errCode = event.error;
        if (errCode !== 'aborted') {
          trackEvent('voice_error', { errorType: errCode, language });
        }
        if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
          setMicError({
            title: t.micDeniedTitle,
            body: t.micDeniedBody,
          });
        } else if (errCode === 'no-speech') {
          setMicError({
            title: t.micDeniedTitle,
            body: t.micNoSpeechBody,
          });
        } else if (errCode !== 'aborted') {
          setMicError({
            title: t.micUnsupportedTitle,
            body: t.micNoSpeechBody,
          });
        }
        stopAudioMeter();
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognition.onend = () => {
        stopAudioMeter();
        setIsListening(false);
        recognitionRef.current = null;
        setDraftNote(localNoteRef.current);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      trackEvent('voice_started', { language });
      recognition.start();
      void startAudioMeter();
    } catch {
      trackEvent('voice_error', { errorType: 'start_failed', language });
      setMicError({
        title: t.micUnsupportedTitle,
        body: t.micUnsupportedBody,
      });
      stopAudioMeter();
      setIsListening(false);
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      trackEvent('voice_stopped', { language });
      stopVoiceCapture();
      textareaRef.current?.focus();
    } else {
      void startVoiceCapture();
    }
  };

  const handlePromptClick = (idx: number) => {
    if (isListening) stopVoiceCapture();
    setActivePromptIdx(idx);
    const chosen = t.prompts[idx];
    setLocalNote(chosen);
    setDraftNote(chosen);
    setMicError(null);
    setTimeout(() => setActivePromptIdx(null), 180);
    textareaRef.current?.focus();
  };

  const handleSubmit = () => {
    if (isListening) {
      stopVoiceCapture();
    }
    const clean = localNote.trim();
    if (!clean || isSubmittingAi) return;
    setDraftNote(clean);
    if (isHazardousText(clean)) {
      openHazardousGuidance(clean);
      return;
    }
    void submitNeed(clean);
  };

  const canSubmit = localNote.trim().length >= 2 && !isSubmittingAi && !isListening;

  return (
    <div className="h-full w-full bg-white flex flex-col overflow-hidden">
      {/* Header with Compact Language Dropdown */}
      <header className="border-b border-[#ededed] bg-white shrink-0">
        <StatusBar />
        <div className="px-[16px] py-[8px] flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              stopVoiceCapture();
              setDraftNote(localNoteRef.current);
              goBack();
            }}
            aria-label="Go back"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#0f0f0f] hover:bg-[#f5f5f5] active:scale-[0.94] transition-transform duration-100"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>

          <span className="text-[13px] font-semibold text-[#545454]">{t.headerTitle}</span>

          <CompactLanguageDropdown />
        </div>
      </header>

      {/* Scrollable Content */}
      <main className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[16px] flex flex-col gap-[16px]">
        <div>
          <h1 className="font-display text-[23px] leading-[30px] font-semibold text-[#0f0f0f] text-balance">
            {t.headline}
          </h1>
          <p className="text-[14px] leading-[20px] text-[#545454] mt-[6px] text-pretty">
            {t.subtitle}
          </p>
        </div>

        {/* Natural-Language Multiline Input + Real Voice Dictation */}
        <div
          className={`relative bg-[#f5f5f5] rounded-[10px] p-[14px] transition-colors duration-150 ${
            isListening
              ? 'border-2 border-[#6e42e5] bg-[#faf8ff]'
              : isFocused
                ? 'border-2 border-[#6e42e5] bg-white'
                : 'border border-[#e3e3e3]'
          }`}
        >
          <textarea
            ref={textareaRef}
            rows={4}
            value={localNote}
            onChange={(e) => {
              const nextVal = e.target.value;
              setLocalNote(nextVal);
              // If user edits manually during live dictation, stop capture cleanly so speech never overwrites edits
              if (isListening) {
                stopVoiceCapture();
                baseTextRef.current = nextVal;
              }
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            aria-label={t.headline}
            placeholder={t.placeholder}
            className="w-full bg-transparent border-0 p-0 pr-[42px] text-[14px] leading-[21px] text-[#0f0f0f] placeholder:text-[#757575] focus:outline-none resize-none"
          />

          {/* Idle Mic Button OR Active Listening Bar */}
          {!isListening ? (
            <div className="flex items-center justify-between pt-[6px]">
              <span className="text-[11px] text-[#757575]">
                {localNote.trim().length > 0 ? `${localNote.trim().length} chars` : 'Dictate or type · never auto-submits'}
              </span>
              <button
                type="button"
                onClick={handleToggleMic}
                aria-label="Start voice dictation"
                aria-pressed={false}
                className="w-9 h-9 rounded-full bg-white border border-[#e3e3e3] text-[#545454] flex items-center justify-center hover:text-[#6e42e5] hover:border-[#c5b4f5] active:scale-[0.94] transition-transform duration-100"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {micError ? 'mic_off' : 'mic'}
                </span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-[10px] mt-[4px] border-t border-[#ededed] gap-[8px]">
              <div className="flex items-center gap-[8px] min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full bg-[#6e42e5] animate-pulse shrink-0"
                  aria-hidden="true"
                />
                {/* Zero-rerender GPU waveform meter */}
                <div className="flex items-center gap-[3px] h-5 shrink-0" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <span
                      key={idx}
                      ref={(el) => {
                        barRefs.current[idx] = el;
                      }}
                      className={`w-[3px] h-5 rounded-full bg-[#6e42e5] will-change-transform ${
                        hasLiveAudio ? '' : 'animate-wave-bar'
                      }`}
                      style={hasLiveAudio ? { transform: 'scaleY(0.3)' } : { animationDelay: `${idx * 120}ms` }}
                    />
                  ))}
                </div>
                <span className="text-[12px] font-semibold text-[#6e42e5] truncate">
                  {t.listeningHint}
                </span>
              </div>

              <button
                type="button"
                onClick={handleToggleMic}
                aria-label="Stop recording"
                className="h-9 px-[12px] rounded-full bg-[#6e42e5] text-white text-[12px] font-semibold flex items-center gap-[4px] shrink-0 hover:bg-[#5e34d4] active:scale-[0.96] transition-transform duration-100"
              >
                <span className="material-symbols-outlined icon-filled text-[16px]" aria-hidden="true">
                  stop
                </span>
                <span>{t.stopLabel}</span>
              </button>
            </div>
          )}
        </div>

        <p className="text-[14px] leading-[20px] text-[#545454] -mt-[8px]">
          Please don&apos;t type names, phone numbers or addresses.
        </p>

        {/* Compact Inline Microphone Permission / Browser Limitation State (V5 S11) */}
        <AnimatePresence>
          {micError && (
            <motion.section
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="bg-[#fff8e6] border border-[#e3e3e3] rounded-[10px] p-[12px] flex items-start gap-[10px]"
            >
              <span
                className="material-symbols-outlined text-[20px] text-[#0f0f0f] shrink-0 mt-[1px]"
                aria-hidden="true"
              >
                mic_off
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-semibold text-[#0f0f0f]">{micError.title}</p>
                <p className="text-[12px] leading-[17px] text-[#545454] mt-[2px] text-pretty">
                  {micError.body}
                </p>
                <p className="text-[11px] leading-[15px] text-[#757575] mt-[4px]">
                  Live speech dictation depends on browser Web Speech API support (best in Chrome, Edge, and Safari). Manual typing works everywhere.
                </p>
                <button
                  type="button"
                  onClick={() => void startVoiceCapture()}
                  className="mt-[6px] text-[12px] font-semibold text-[#6e42e5] hover:underline"
                >
                  {t.tryAgain}
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Example Prompt Chips (populate input, never auto-submit) */}
        <section>
          <p className="text-[12px] font-semibold text-[#545454] mb-[8px]">{t.promptsTitle}</p>
          <div className="flex flex-col gap-[8px]">
            {t.prompts.map((promptText, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handlePromptClick(idx)}
                className={`w-full min-h-[48px] text-left flex items-center justify-between gap-[8px] rounded-[8px] px-[12px] py-[11px] border transition-colors duration-150 active:scale-[0.98] ${
                  activePromptIdx === idx
                    ? 'bg-[#f5f2fd] border-[#6e42e5] text-[#6e42e5]'
                    : 'bg-[#f5f5f5] text-[#0f0f0f] border-[#e3e3e3] hover:bg-[#f5f2fd] hover:border-[#c5b4f5]'
                }`}
              >
                <span className="text-[14px] leading-[20px]">{promptText}</span>
                <span
                  className="material-symbols-outlined text-[#545454] text-[18px] shrink-0"
                  aria-hidden="true"
                >
                  north_west
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* Bottom CTA */}
      <footer className="px-[16px] pt-[12px] border-t border-[#ededed] bg-white shrink-0">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className={`w-full min-h-[48px] rounded-[8px] px-[16px] font-semibold text-[14px] flex items-center justify-center transition-colors duration-150 ${
            canSubmit
              ? 'bg-[#6e42e5] text-white hover:bg-[#5e34d4] active:scale-[0.98]'
              : 'bg-[#ededed] text-[#757575] cursor-not-allowed'
          }`}
        >
          <span>{isListening ? `${t.stopLabel} recording to submit` : t.ctaFind}</span>
        </button>
        <BottomSafeArea />
      </footer>
    </div>
  );
};
