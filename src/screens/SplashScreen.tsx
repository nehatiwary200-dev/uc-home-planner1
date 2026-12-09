import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { BottomSafeArea, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';

export const SplashScreen: React.FC = () => {
  const { replaceScreen } = useAppState();

  useEffect(() => {
    const timer = setTimeout(() => {
      replaceScreen('home');
    }, 680);
    return () => clearTimeout(timer);
  }, [replaceScreen]);

  return (
    <div
      onClick={() => replaceScreen('home')}
      role="button"
      tabIndex={0}
      aria-label="Urban Company loading — tap to continue"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          replaceScreen('home');
        }
      }}
      className="h-full w-full bg-white flex flex-col justify-between cursor-pointer select-none"
    >
      <StatusBar />

      {/* Centered UC Brand Mark */}
      <div className="flex flex-col items-center gap-[16px] px-[24px]">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="w-20 h-20 rounded-[18px] bg-[#0f0f0f] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(15,15,15,0.14)] will-change-transform"
        >
          <span className="font-display text-[26px] font-bold tracking-tight">UC</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.1, ease: 'easeOut' }}
          className="text-center"
        >
          <h1 className="font-display text-[21px] leading-[28px] font-bold text-[#0f0f0f]">
            Urban Company
          </h1>
          <p className="text-[12px] leading-[16px] text-[#545454] mt-[4px]">
            Home services, delivered.
          </p>
        </motion.div>
      </div>

      {/* Loading indicator + Safe area */}
      <div className="flex flex-col items-center shrink-0">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18, delay: 0.12 }}
          className="w-40 flex flex-col items-center gap-[8px] pb-[10px]"
        >
          <div className="w-full h-1 rounded-full bg-[#ededed] overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.52, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="w-full h-full rounded-full bg-[#6e42e5] will-change-transform"
            />
          </div>
          <span className="text-[10px] leading-[14px] font-semibold text-[#545454]">
            Your address (example)
          </span>
        </motion.div>
        <BottomSafeArea />
      </div>
    </div>
  );
};
