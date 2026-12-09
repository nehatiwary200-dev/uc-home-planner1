import React from 'react';
import { motion } from 'motion/react';
import { BottomSafeArea, PROTOTYPE_FOOTER_TEXT, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';
import { getServiceById } from '../data/catalog';

export const ServiceHandoffScreen: React.FC = () => {
  const { bookingDraft, goBack, openBookingFlow } = useAppState();
  const service = getServiceById(bookingDraft?.serviceId);
  const title = bookingDraft?.serviceTitle || service.title;
  const category = bookingDraft?.category || service.category;
  const description = bookingDraft?.description || service.description;
  const image = bookingDraft?.image || service.image;

  const handleContinue = () => {
    openBookingFlow({
      serviceId: service.id,
      serviceTitle: title,
      category,
      description,
      image,
      originalNote: bookingDraft?.originalNote,
      linkedSavedNeedId: bookingDraft?.linkedSavedNeedId,
      fromHandoff: true,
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
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#0f0f0f] hover:bg-[#f5f5f5] active:scale-[0.94] transition-all"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <span className="text-[13px] font-semibold text-[#545454] truncate max-w-[220px]">
            {category}
          </span>
          <span className="w-10" />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[16px] flex flex-col gap-[16px]">
        <motion.article
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="bg-white border border-[#e3e3e3] rounded-[10px] overflow-hidden shrink-0"
        >
          <img src={image} alt={title} className="w-full h-[168px] object-cover" />
          <div className="p-[16px] flex flex-col gap-[8px]">
            <span className="text-[11px] font-semibold text-[#6e42e5] tracking-wide">
              Simulated booking · Demo only. No booking is made.
            </span>
            <h1 className="font-display text-[20px] leading-[28px] font-bold text-[#0f0f0f]">
              {title}
            </h1>
            <p className="text-[14px] leading-[20px] text-[#545454] text-pretty">{description}</p>
          </div>
        </motion.article>

        {bookingDraft?.originalNote && (
          <section className="bg-[#f5f2fd] rounded-[8px] p-[12px]">
            <p className="text-[13px] font-semibold text-[#0f0f0f]">Your original note</p>
            <p className="text-[14px] leading-[20px] text-[#545454] mt-[3px]">
              &ldquo;{bookingDraft.originalNote}&rdquo;
            </p>
          </section>
        )}

        <section className="bg-[#f5f5f5] rounded-[10px] p-[16px] border border-[#e3e3e3] flex flex-col gap-[10px]">
          <div className="flex items-center gap-[8px] text-[14px] text-[#0f0f0f]">
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              location_on
            </span>
            <span>Your address (example)</span>
          </div>
          <div className="flex items-center gap-[8px] text-[14px] text-[#545454]">
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              schedule
            </span>
            <span>Select a date and slot in the simulated booking flow</span>
          </div>
        </section>

        <p className="text-[12px] leading-[17px] text-[#757575] text-center px-[8px]">
          {PROTOTYPE_FOOTER_TEXT}
        </p>
      </main>

      <footer className="px-[16px] pt-[12px] border-t border-[#ededed] bg-white shrink-0 flex flex-col gap-[8px]">
        <button
          type="button"
          onClick={handleContinue}
          className="w-full min-h-[48px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#5e34d4] active:scale-[0.98] transition-all duration-150"
        >
          Continue to simulated booking
        </button>
        <a
          href={service.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[44px] bg-white text-[#0f0f0f] border border-[#e3e3e3] font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center gap-[6px] hover:bg-[#f5f5f5] active:scale-[0.98] transition-all duration-150"
        >
          <span>Open Urban Company website</span>
          <span className="material-symbols-outlined text-[16px] text-[#545454]" aria-hidden="true">
            open_in_new
          </span>
        </a>
        <BottomSafeArea />
      </footer>
    </div>
  );
};
