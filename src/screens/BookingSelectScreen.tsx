import React, { useMemo, useState } from 'react';
import { BottomSafeArea, PROTOTYPE_FOOTER_TEXT, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';
import { getServiceById } from '../data/catalog';
import { addDays } from '../utils/calendar';

const TIME_SLOTS = [
  '10:00 AM – 11:00 AM',
  '12:00 PM – 1:00 PM',
  '4:00 PM – 5:00 PM',
  '6:00 PM – 7:00 PM',
];

export const BookingSelectScreen: React.FC = () => {
  const { bookingDraft, goBack, placeSimulatedBooking } = useAppState();
  const service = getServiceById(bookingDraft?.serviceId);
  const title = bookingDraft?.serviceTitle || service.title;
  const category = bookingDraft?.category || service.category;
  const description = bookingDraft?.description || service.description;
  const image = bookingDraft?.image || service.image;

  const dateOptions = useMemo(() => {
    const today = new Date();
    return [0, 1, 2, 3].map((offset) => {
      const d = addDays(today, offset);
      const dayShort =
        offset === 0
          ? 'Today'
          : offset === 1
            ? 'Tomorrow'
            : d.toLocaleDateString('en-IN', { weekday: 'short' });
      const dateNum = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      return {
        id: `d-${offset}`,
        dayShort,
        dateNum,
        fullLabel: offset === 0 ? 'Today' : offset === 1 ? `Tomorrow, ${dateNum}` : `${dayShort}, ${dateNum}`,
      };
    });
  }, []);

  const [selectedDateId, setSelectedDateId] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const selectedDateObj = dateOptions.find((d) => d.id === selectedDateId) || null;
  const canConfirm = Boolean(selectedDateObj && selectedSlot);

  const handleConfirm = () => {
    if (!canConfirm || !selectedDateObj || !selectedSlot) return;
    placeSimulatedBooking({
      dateLabel: selectedDateObj.fullLabel,
      timeSlot: selectedSlot,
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
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#0f0f0f] hover:bg-[#f5f5f5] active:scale-[0.94] transition-transform duration-100"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <span className="text-[13px] font-semibold text-[#545454]">
            Simulated booking · Demo only
          </span>
          <span className="w-10" />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[16px] flex flex-col gap-[18px]">
        {/* Service Summary Card */}
        <article className="bg-white border border-[#e3e3e3] rounded-[10px] overflow-hidden shrink-0">
          <div className="flex items-center gap-[12px] p-[12px]">
            <img
              src={image}
              alt={title}
              width={64}
              height={64}
              decoding="async"
              className="w-16 h-16 rounded-[8px] object-cover shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-[#6e42e5] truncate">{category}</p>
              <h1 className="font-display text-[17px] leading-[22px] font-bold text-[#0f0f0f]">
                {title}
              </h1>
              <p className="text-[12px] text-[#545454] mt-[2px]">{service.estimatedDuration}</p>
            </div>
          </div>
          <div className="px-[12px] pb-[12px] pt-[8px] border-t border-[#ededed] flex flex-col gap-[6px]">
            <p className="text-[13px] leading-[18px] text-[#545454]">{description}</p>
            <ul className="flex flex-col gap-[4px] mt-[2px]">
              {service.includedHighlights.map((item) => (
                <li
                  key={item}
                  className="text-[12px] leading-[17px] text-[#545454] flex items-start gap-[6px]"
                >
                  <span
                    className="material-symbols-outlined text-[15px] text-[#07794c] mt-[1px] shrink-0"
                    aria-hidden="true"
                  >
                    check
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        {/* Date Selector */}
        <section className="flex flex-col gap-[8px]">
          <h2 className="font-display text-[15px] font-semibold text-[#0f0f0f]">
            1. Select a simulated date
          </h2>
          <div className="grid grid-cols-4 gap-[8px]" role="radiogroup" aria-label="Choose a date">
            {dateOptions.map((opt) => {
              const active = selectedDateId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelectedDateId(opt.id)}
                  className={`min-h-[60px] rounded-[8px] border px-[6px] py-[8px] flex flex-col items-center justify-center gap-[2px] transition-colors duration-150 active:scale-[0.96] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5] ${
                    active
                      ? 'bg-[#f5f2fd] border-[#6e42e5] text-[#6e42e5] shadow-xs'
                      : 'bg-white border-[#e3e3e3] text-[#0f0f0f] hover:bg-[#f5f5f5]'
                  }`}
                >
                  <span className="text-[11px] font-semibold">{opt.dayShort}</span>
                  <span className="text-[12px] font-bold tabular-nums">{opt.dateNum}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Time Slot Selector */}
        <section className="flex flex-col gap-[8px]">
          <h2 className="font-display text-[15px] font-semibold text-[#0f0f0f]">
            2. Select a simulated time slot
          </h2>
          <div className="grid grid-cols-2 gap-[8px]" role="radiogroup" aria-label="Choose a time slot">
            {TIME_SLOTS.map((slot) => {
              const active = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelectedSlot(slot)}
                  className={`min-h-[48px] rounded-[8px] border px-[10px] py-[10px] text-[12.5px] font-semibold tabular-nums transition-colors duration-150 active:scale-[0.97] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e42e5] ${
                    active
                      ? 'bg-[#f5f2fd] border-[#6e42e5] text-[#6e42e5]'
                      : 'bg-white border-[#e3e3e3] text-[#0f0f0f] hover:bg-[#f5f5f5]'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </section>

        {/* Address & Disclosure */}
        <section className="bg-[#f5f5f5] border border-[#e3e3e3] rounded-[8px] p-[12px] flex items-center gap-[8px] text-[13px] text-[#545454]">
          <span className="material-symbols-outlined text-[18px] text-[#0f0f0f] shrink-0" aria-hidden="true">
            location_on
          </span>
          <span>Your address (example)</span>
        </section>

        <p className="text-[12px] leading-[17px] text-[#757575] text-center px-[6px]">
          {PROTOTYPE_FOOTER_TEXT}
        </p>
      </main>

      <footer className="px-[16px] pt-[12px] border-t border-[#ededed] bg-white shrink-0">
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!canConfirm}
          className={`w-full min-h-[48px] rounded-[8px] px-[16px] font-semibold text-[14px] flex items-center justify-center gap-[8px] transition-colors duration-150 ${
            canConfirm
              ? 'bg-[#6e42e5] text-white hover:bg-[#5e34d4] active:scale-[0.98]'
              : 'bg-[#ededed] text-[#757575] cursor-not-allowed'
          }`}
        >
          <span>
            {selectedDateObj && selectedSlot
              ? 'Save demo plan'
              : 'Select date and time to continue'}
          </span>
        </button>
        <BottomSafeArea />
      </footer>
    </div>
  );
};
