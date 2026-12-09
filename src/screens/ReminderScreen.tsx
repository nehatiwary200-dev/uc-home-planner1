import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { BottomSafeArea, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';
import {
  downloadIcsReminder,
  formatReadableDate,
  getReminderPresets,
  getTomorrowISO,
  isDateInPast,
} from '../utils/calendar';
import { trackEvent } from '../utils/analytics';

type ReminderChoice = 'week' | 'two-weeks' | 'next-month' | 'three-months' | 'custom' | null;

// prototype test defaults, not findings
function getSuggestedReminderChoice(serviceId?: string, category?: string): ReminderChoice {
  const id = (serviceId || '').toLowerCase();
  const cat = (category || '').toLowerCase();

  // Salon & beauty: at most 1 month; all other categories (including cleaning, AC, pest control) preselect nothing
  if (id === 'salon-women' || id === 'salon-men' || /\b(salon|spa|massage|beauty)\b/.test(cat)) {
    return 'next-month';
  }

  return null;
}

export const ReminderScreen: React.FC = () => {
  const {
    savedNeeds,
    activeReminderNeedId,
    pendingReminderDraft,
    reminderReturnScreen,
    setNeedReminder,
    confirmReminderForDraft,
    removeNeedReminder,
    goBack,
    navigate,
    showToast,
  } = useAppState();

  const existingNeed = activeReminderNeedId
    ? savedNeeds.find((n) => n.id === activeReminderNeedId) || null
    : !pendingReminderDraft
      ? savedNeeds[0] || null
      : null;

  const target = existingNeed || pendingReminderDraft;
  const returnToPlan = reminderReturnScreen === 'home-edit';

  const presets = useMemo(() => getReminderPresets(), []);
  const tomorrowISO = useMemo(() => getTomorrowISO(), []);
  const suggestedChoice = useMemo(
    () => getSuggestedReminderChoice(target?.serviceId, target?.category),
    [target?.serviceId, target?.category]
  );

  const [mode, setMode] = useState<'select' | 'confirm'>(() =>
    existingNeed?.reminderConfirmed && existingNeed?.reminderDateISO ? 'confirm' : 'select'
  );
  const [selectedChoice, setSelectedChoice] = useState<ReminderChoice>(() => {
    if (existingNeed?.reminderDateISO) {
      const matched = presets.find((p) => p.dateISO === existingNeed.reminderDateISO);
      return matched ? matched.id : 'custom';
    }
    return suggestedChoice;
  });
  const [customDateISO, setCustomDateISO] = useState<string>(
    () => existingNeed?.reminderDateISO || tomorrowISO
  );
  const [dateError, setDateError] = useState<string | null>(null);
  const [downloadedOnce, setDownloadedOnce] = useState(false);

  if (!target) {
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
            <span className="text-[13px] font-semibold text-[#545454]">Care reminder</span>
            <span className="w-10" />
          </div>
        </header>
        <main className="flex-1 flex flex-col items-center justify-center px-[24px] text-center gap-[12px]">
          <p className="text-[14px] text-[#545454]">
            Save a home need first to schedule a calendar reminder.
          </p>
          <button
            type="button"
            onClick={() => navigate('for-your-home')}
            className="min-h-[44px] px-[18px] bg-[#6e42e5] text-white rounded-[8px] text-[14px] font-semibold"
          >
            Go to For Your Home
          </button>
        </main>
        <BottomSafeArea />
      </div>
    );
  }

  const chosenDateISO =
    selectedChoice === 'custom'
      ? customDateISO
      : presets.find((p) => p.id === selectedChoice)?.dateISO || '';

  const isValidSelection =
    Boolean(selectedChoice) && Boolean(chosenDateISO) && !isDateInPast(chosenDateISO);

  const chosenReadable = chosenDateISO ? formatReadableDate(chosenDateISO) : '';

  const handleConfirmReminder = () => {
    if (!chosenDateISO || isDateInPast(chosenDateISO)) {
      setDateError('Please select today or a future date.');
      return;
    }
    setDateError(null);
    const label = formatReadableDate(chosenDateISO);
    if (existingNeed) {
      setNeedReminder(existingNeed.id, chosenDateISO, label);
    } else {
      confirmReminderForDraft(chosenDateISO, label);
    }
    setDownloadedOnce(false);
    setMode('confirm');
  };

  const handleDownloadIcs = () => {
    const iso = existingNeed?.reminderDateISO || chosenDateISO;
    if (!iso) return;
    const uidPart = existingNeed?.id || target.serviceId || 'planned';
    downloadIcsReminder({
      title: target.title,
      description: `Urban Company Personalised Care reminder.\nSaved note: ${target.note}\nCategory: ${target.category}`,
      dateISO: iso,
      uid: `uc-care-${uidPart}@urbancompany-prototype.local`,
    });
    trackEvent('ics_exported', { source: 'reminder_screen', dateISO: iso });
    setDownloadedOnce(true);
    showToast({
      text: 'Calendar file (.ics) downloaded — open to add to your calendar',
      tone: 'success',
    });
  };

  const handleRemove = () => {
    if (existingNeed) {
      removeNeedReminder(existingNeed.id);
    }
    navigate(returnToPlan ? 'home-edit' : 'for-your-home');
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
          <span className="text-[13px] font-semibold text-[#545454]">Care reminder</span>
          <span className="w-10" />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[16px] flex flex-col gap-[16px]">
        {/* Saved Need Summary */}
        <div className="bg-[#f5f5f5] rounded-[10px] p-[12px] flex items-center gap-[12px] border border-[#e3e3e3] shrink-0">
          <img
            src={target.image}
            alt={target.title}
            className="w-14 h-14 object-cover rounded-[8px] shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[12px] text-[#545454]">Planned care</p>
            <h2 className="text-[14px] font-semibold text-[#0f0f0f] truncate">{target.title}</h2>
          </div>
        </div>

        {mode === 'select' ? (
          <div className="flex flex-col gap-[16px]">
            <div>
              <h1 className="font-display text-[23px] leading-[30px] font-semibold text-[#0f0f0f] text-balance">
                Add a reminder to your calendar
              </h1>
              <p className="text-[14px] leading-[20px] text-[#545454] mt-[6px]">
                Choose when you&apos;d like to revisit this in your device calendar.
              </p>
            </div>

            <div className="flex flex-col gap-[8px]" role="radiogroup" aria-label="Reminder timing">
              {presets.map((preset) => {
                const active = selectedChoice === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setSelectedChoice(preset.id);
                      setDateError(null);
                    }}
                    className={`w-full min-h-[56px] flex items-center justify-between rounded-[8px] px-[16px] py-[12px] text-left border transition-colors duration-150 active:scale-[0.98] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5] ${
                      active
                        ? 'bg-[#f5f2fd] border-[#6e42e5]'
                        : 'bg-white border-[#e3e3e3] hover:bg-[#f5f5f5]'
                    }`}
                  >
                    <div>
                      <p
                        className={`text-[14px] font-semibold ${
                          active ? 'text-[#6e42e5]' : 'text-[#0f0f0f]'
                        }`}
                      >
                        {preset.title}
                      </p>
                      <p className="text-[12px] text-[#545454]">{preset.formattedDate}</p>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        active ? 'bg-[#6e42e5] text-white' : 'border border-[#d4d4d4]'
                      }`}
                    >
                      {active && (
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          check
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}

              {/* Custom Date Option */}
              <div
                className={`rounded-[8px] border transition-all duration-150 ${
                  selectedChoice === 'custom'
                    ? 'bg-[#f5f2fd] border-[#6e42e5]'
                    : 'bg-white border-[#e3e3e3] hover:bg-[#f5f5f5]'
                }`}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedChoice === 'custom'}
                  onClick={() => {
                    setSelectedChoice('custom');
                    setDateError(null);
                  }}
                  className="w-full min-h-[56px] flex items-center justify-between px-[16px] py-[12px] text-left rounded-[8px] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5]"
                >
                  <div className="flex items-center gap-[8px]">
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        selectedChoice === 'custom' ? 'text-[#6e42e5]' : 'text-[#545454]'
                      }`}
                      aria-hidden="true"
                    >
                      calendar_today
                    </span>
                    <div>
                      <p
                        className={`text-[14px] font-semibold ${
                          selectedChoice === 'custom' ? 'text-[#6e42e5]' : 'text-[#0f0f0f]'
                        }`}
                      >
                        Custom date
                      </p>
                      {selectedChoice === 'custom' && customDateISO && !isDateInPast(customDateISO) && (
                        <p className="text-[12px] text-[#545454]">
                          {formatReadableDate(customDateISO)}
                        </p>
                      )}
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                      selectedChoice === 'custom'
                        ? 'bg-[#6e42e5] text-white'
                        : 'border border-[#d4d4d4]'
                    }`}
                  >
                    {selectedChoice === 'custom' && (
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        check
                      </span>
                    )}
                  </span>
                </button>

                {selectedChoice === 'custom' && (
                  <div className="px-[16px] pb-[14px] pt-[2px] flex flex-col gap-[6px]">
                    <label
                      htmlFor="custom-reminder-date"
                      className="text-[12px] font-medium text-[#545454]"
                    >
                      Pick a date
                    </label>
                    <input
                      id="custom-reminder-date"
                      type="date"
                      min={tomorrowISO}
                      value={customDateISO}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomDateISO(val);
                        if (!val || isDateInPast(val)) {
                          setDateError('Please choose a future date.');
                        } else {
                          setDateError(null);
                        }
                      }}
                      className="w-full min-h-[44px] rounded-[8px] border border-[#c5b4f5] bg-white px-[12px] text-[14px] text-[#0f0f0f] focus:outline-none focus:ring-2 focus:ring-[#6e42e5]"
                    />
                    {dateError && (
                      <p role="alert" className="text-[12px] text-[#b91c1c] font-medium">
                        {dateError}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <p className="text-[12px] leading-[18px] text-[#545454]">
              Suggested time is a guess, not tested.
            </p>
          </div>
        ) : (
          /* Confirmation State (V5 S8) */
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="flex flex-col gap-[16px] pt-[4px]"
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 18, stiffness: 280 }}
              className="w-12 h-12 rounded-[10px] bg-[#edf7f2] text-[#07794c] flex items-center justify-center"
            >
              <span className="material-symbols-outlined icon-filled text-[24px]" aria-hidden="true">
                event_available
              </span>
            </motion.div>

            <div>
              <h1 className="font-display text-[23px] leading-[30px] font-semibold text-[#0f0f0f] text-balance">
                Calendar reminder ready
              </h1>
              <p className="text-[14px] leading-[20px] text-[#545454] mt-[6px]">
                Saved in For Your Home for{' '}
                <strong className="font-semibold text-[#0f0f0f]">
                  {existingNeed?.reminderLabel || chosenReadable}
                </strong>
                . Download the calendar invite below to add it to your device calendar.
              </p>
              {downloadedOnce && (
                <p className="text-[12px] text-[#07794c] font-medium mt-[6px]">
                  .ics file downloaded — open the file to confirm adding it to your calendar app.
                </p>
              )}
            </div>

            <div className="flex items-center gap-[8px] pt-[4px]">
              <button
                type="button"
                onClick={() => setMode('select')}
                className="flex-1 min-h-[44px] bg-white text-[#6e42e5] border border-[#c5b4f5] font-semibold text-[14px] rounded-[8px] px-[12px] flex items-center justify-center hover:bg-[#f5f2fd] active:scale-[0.98] transition-all"
              >
                Edit date
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="flex-1 min-h-[44px] bg-white text-[#0f0f0f] border border-[#e3e3e3] font-semibold text-[14px] rounded-[8px] px-[12px] flex items-center justify-center hover:bg-[#f5f5f5] active:scale-[0.98] transition-all"
              >
                Remove
              </button>
            </div>
          </motion.div>
        )}
      </main>

      <footer className="px-[16px] pt-[12px] border-t border-[#ededed] bg-white shrink-0 flex flex-col gap-[8px]">
        {mode === 'select' ? (
          <button
            type="button"
            onClick={handleConfirmReminder}
            disabled={!isValidSelection}
            className={`w-full min-h-[48px] rounded-[8px] px-[16px] font-semibold text-[14px] flex items-center justify-center transition-all duration-150 ${
              isValidSelection
                ? 'bg-[#6e42e5] text-white hover:bg-[#5e34d4] active:scale-[0.98]'
                : 'bg-[#ededed] text-[#757575] cursor-not-allowed'
            }`}
          >
            {isValidSelection ? `Confirm for ${chosenReadable}` : 'Select a reminder date'}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handleDownloadIcs}
              className="w-full min-h-[48px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center gap-[8px] hover:bg-[#5e34d4] active:scale-[0.98] transition-all"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                event
              </span>
              <span>Add to calendar (.ics)</span>
            </button>
            {returnToPlan ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('home-edit')}
                  className="w-full min-h-[44px] bg-white text-[#6e42e5] border border-[#c5b4f5] font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#f5f2fd] active:scale-[0.98] transition-all"
                >
                  Back to your selections
                </button>
                <button
                  type="button"
                  onClick={() => navigate('for-your-home')}
                  className="w-full min-h-[34px] text-[13px] font-semibold text-[#545454] hover:text-[#0f0f0f] flex items-center justify-center"
                >
                  View For Your Home
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => navigate('for-your-home')}
                className="w-full min-h-[44px] bg-white text-[#0f0f0f] border border-[#e3e3e3] font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#f5f5f5] active:scale-[0.98] transition-all"
              >
                Done — View For Your Home
              </button>
            )}
          </>
        )}
        <BottomSafeArea />
      </footer>
    </div>
  );
};
