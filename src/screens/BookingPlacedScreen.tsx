import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { BottomSafeArea, PROTOTYPE_FOOTER_TEXT, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';

export const BookingPlacedScreen: React.FC = () => {
  const { activeBooking, replaceScreen } = useAppState();

  useEffect(() => {
    const timer = setTimeout(() => {
      replaceScreen('booking-confirmation');
    }, 780);
    return () => clearTimeout(timer);
  }, [replaceScreen]);

  return (
    <div
      onClick={() => replaceScreen('booking-confirmation')}
      role="button"
      tabIndex={0}
      aria-label="Demo only: nothing was booked — tap to view demo summary"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          replaceScreen('booking-confirmation');
        }
      }}
      className="h-full w-full bg-white flex flex-col justify-between cursor-pointer select-none"
    >
      <StatusBar />

      <div className="px-[20px] flex flex-col items-center text-center gap-[18px]">
        {/* Animated Green Success Checkmark (400–550ms GPU-only) */}
        <div className="relative flex items-center justify-center">
          <div className="absolute w-24 h-24 rounded-full bg-[#07794c]/22 animate-ring-once" />
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-20 h-20 rounded-full bg-[#edf7f2] border border-[#07794c]/30 flex items-center justify-center text-[#07794c] will-change-transform"
          >
            <span className="material-symbols-outlined icon-filled text-[42px]" aria-hidden="true">
              check_circle
            </span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.1, ease: 'easeOut' }}
          className="flex flex-col items-center gap-[4px]"
        >
          <span className="text-[11px] font-semibold text-[#545454] tracking-wide">
            DEMO
          </span>
          <h1 className="font-display text-[24px] leading-[32px] font-semibold text-[#0f0f0f] mt-[2px]">
            Demo only: nothing was booked
          </h1>
          <p className="text-[14px] leading-[20px] text-[#545454]">
            This prototype never books a service or contacts anyone.
          </p>
        </motion.div>

        {activeBooking && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, delay: 0.16, ease: 'easeOut' }}
            className="w-full bg-[#f5f5f5] border border-[#e3e3e3] rounded-[10px] p-[16px] text-left flex flex-col gap-[8px]"
          >
            <p className="font-display text-[16px] font-semibold text-[#0f0f0f]">
              {activeBooking.serviceTitle}
            </p>
            <div className="flex items-center gap-[8px] text-[13px] text-[#545454]">
              <span className="material-symbols-outlined text-[17px] text-[#0f0f0f]" aria-hidden="true">
                schedule
              </span>
              <span>
                {activeBooking.dateLabel}, {activeBooking.timeSlot}
              </span>
            </div>
            <div className="flex items-center gap-[8px] text-[13px] text-[#545454]">
              <span className="material-symbols-outlined text-[17px] text-[#0f0f0f]" aria-hidden="true">
                location_on
              </span>
              <span>{activeBooking.address}</span>
            </div>
          </motion.div>
        )}

        <p className="text-[12px] text-[#757575] text-center px-[8px]">
          {PROTOTYPE_FOOTER_TEXT}
        </p>
      </div>

      <div className="flex flex-col items-center shrink-0">
        <span className="text-[12px] text-[#545454] pb-[6px]">Loading demo summary...</span>
        <BottomSafeArea />
      </div>
    </div>
  );
};
