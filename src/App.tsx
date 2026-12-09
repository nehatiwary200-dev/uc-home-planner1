import React, { lazy, Suspense } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  AccountMenuSheet,
  PROTOTYPE_FOOTER_TEXT,
  ToastBanner,
} from './components/MobilePrimitives';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { AiClarificationScreen } from './screens/AiClarificationScreen';
import { AiLoadingScreen } from './screens/AiLoadingScreen';
import {
  AiErrorScreen,
  AiHazardousScreen,
  AiNoServiceScreen,
  AiUnsupportedScreen,
} from './screens/AiOutcomeScreens';
import { AiRecommendationScreen } from './screens/AiRecommendationScreen';
import { BookingConfirmationScreen } from './screens/BookingConfirmationScreen';
import { BookingPlacedScreen } from './screens/BookingPlacedScreen';
import { BookingSelectScreen } from './screens/BookingSelectScreen';
import { DescribeNeedScreen } from './screens/DescribeNeedScreen';
import { ForYourHomeScreen } from './screens/ForYourHomeScreen';
import { HomeEditScreen } from './screens/HomeEditScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ReminderScreen } from './screens/ReminderScreen';
import { ServiceHandoffScreen } from './screens/ServiceHandoffScreen';
import { SplashScreen } from './screens/SplashScreen';

// Lazy-loaded protected developer workspace (zero impact on consumer bundle & initial load)
const DevWorkspace = lazy(() => import('./screens/DevWorkspace'));

const ScreenRouter: React.FC = () => {
  const { currentScreen } = useAppState();

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return <SplashScreen />;
      case 'home':
        return <HomeScreen />;
      case 'home-edit':
        return <HomeEditScreen />;
      case 'describe-need':
        return <DescribeNeedScreen />;
      case 'ai-loading':
        return <AiLoadingScreen />;
      case 'ai-clarification':
        return <AiClarificationScreen />;
      case 'ai-recommendation':
        return <AiRecommendationScreen />;
      case 'ai-no-service':
        return <AiNoServiceScreen />;
      case 'ai-unsupported':
        return <AiUnsupportedScreen />;
      case 'ai-hazardous':
        return <AiHazardousScreen />;
      case 'ai-error':
        return <AiErrorScreen />;
      case 'service-handoff':
        return <ServiceHandoffScreen />;
      case 'booking-select':
        return <BookingSelectScreen />;
      case 'booking-placed':
        return <BookingPlacedScreen />;
      case 'booking-confirmation':
        return <BookingConfirmationScreen />;
      case 'reminder':
        return <ReminderScreen />;
      case 'for-your-home':
        return <ForYourHomeScreen />;
      case 'dev-workspace':
        return (
          <Suspense
            fallback={
              <div className="h-full w-full bg-white flex items-center justify-center text-[13px] text-[#545454]">
                Loading developer workspace...
              </div>
            }
          >
            <DevWorkspace />
          </Suspense>
        );
      default:
        return <HomeScreen />;
    }
  };

  // Urgent safety screen & splash render immediately with zero entrance delay
  const isImmediate =
    currentScreen === 'ai-hazardous' ||
    currentScreen === 'splash' ||
    currentScreen === 'home';

  // Direct non-blocking GPU transition (no AnimatePresence mode="wait" blank frame stall)
  return (
    <motion.div
      key={currentScreen}
      initial={isImmediate ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: isImmediate ? 0 : 0.19, ease: [0.22, 1, 0.36, 1] }}
      className="h-full w-full will-change-[transform,opacity]"
    >
      {renderScreen()}
    </motion.div>
  );
};

const DesktopCompanionControls: React.FC = () => {
  const {
    currentScreen,
    navigate,
    goHome,
    resetDemo,
    dismissAppDiscovery,
    savedNeeds,
    bookings,
  } = useAppState();
  const showDevWorkspaceLink =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('dev') === '1';

  return (
    <aside
      aria-label="Prototype navigation shortcuts"
      className="hidden lg:flex flex-col justify-between w-[272px] h-[min(844px,calc(100dvh-32px))] bg-white rounded-[24px] border border-[#e3e3e3] p-[24px] shadow-[0_12px_36px_rgba(15,15,15,0.06)] shrink-0"
    >
      <div className="flex flex-col gap-[20px]">
        <div className="flex items-center gap-[10px]">
          <div className="w-10 h-10 rounded-[10px] bg-[#0f0f0f] text-white flex items-center justify-center font-display font-bold text-[15px]">
            UC
          </div>
          <div>
            <p className="font-display text-[15px] font-bold text-[#0f0f0f]">
              Personalised Care
            </p>
            <p className="text-[12px] text-[#545454]">390 × 844 mobile prototype</p>
          </div>
        </div>

        <p className="text-[13px] leading-[19px] text-[#545454]">
          Explore the mobile journey inside the preview frame — automatic discovery reveals, The
          Home Edit swipe cards, multilingual voice dictation, live Gemini matching, simulated
          bookings, and .ics reminders.
        </p>

        <nav className="flex flex-col gap-[6px]">
          <p className="text-[11px] font-semibold text-[#757575] mb-[2px]">Quick jump</p>
          <button
            type="button"
            onClick={() => {
              dismissAppDiscovery();
              goHome();
            }}
            className={`w-full min-h-[40px] px-[12px] rounded-[8px] text-left text-[13px] font-semibold flex items-center justify-between transition-colors ${
              currentScreen === 'home'
                ? 'bg-[#f5f2fd] text-[#6e42e5]'
                : 'text-[#0f0f0f] hover:bg-[#f5f5f5]'
            }`}
          >
            <span>Urban Company Home</span>
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              home
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              dismissAppDiscovery();
              navigate('home-edit');
            }}
            className={`w-full min-h-[40px] px-[12px] rounded-[8px] text-left text-[13px] font-semibold flex items-center justify-between transition-colors ${
              currentScreen === 'home-edit'
                ? 'bg-[#f5f2fd] text-[#6e42e5]'
                : 'text-[#0f0f0f] hover:bg-[#f5f5f5]'
            }`}
          >
            <span>The Home Edit</span>
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              style
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              dismissAppDiscovery();
              navigate('describe-need');
            }}
            className={`w-full min-h-[40px] px-[12px] rounded-[8px] text-left text-[13px] font-semibold flex items-center justify-between transition-colors ${
              currentScreen === 'describe-need'
                ? 'bg-[#f5f2fd] text-[#6e42e5]'
                : 'text-[#0f0f0f] hover:bg-[#f5f5f5]'
            }`}
          >
            <span>Describe a need (Voice / AI)</span>
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              mic
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              dismissAppDiscovery();
              navigate('for-your-home');
            }}
            className={`w-full min-h-[40px] px-[12px] rounded-[8px] text-left text-[13px] font-semibold flex items-center justify-between transition-colors ${
              currentScreen === 'for-your-home'
                ? 'bg-[#f5f2fd] text-[#6e42e5]'
                : 'text-[#0f0f0f] hover:bg-[#f5f5f5]'
            }`}
          >
            <span>For Your Home</span>
            <span className="text-[12px] tabular-nums text-[#757575]">
              {savedNeeds.length + bookings.length}
            </span>
          </button>
        </nav>
      </div>

      <div className="flex flex-col gap-[8px] pt-[14px] border-t border-[#ededed]">
        {showDevWorkspaceLink && (
          <button
            type="button"
            onClick={() => {
              dismissAppDiscovery();
              navigate('dev-workspace');
            }}
            className={`w-full min-h-[38px] px-[12px] rounded-[8px] border text-[12px] font-semibold flex items-center justify-center gap-[6px] transition-colors ${
              currentScreen === 'dev-workspace'
                ? 'bg-[#f5f2fd] border-[#c5b4f5] text-[#6e42e5]'
                : 'bg-[#fafafa] border-[#e3e3e3] text-[#545454] hover:text-[#0f0f0f] hover:bg-[#f5f5f5]'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              science
            </span>
            <span>Developer eval &amp; analytics</span>
          </button>
        )}

        <button
          type="button"
          onClick={resetDemo}
          className="w-full min-h-[40px] px-[14px] rounded-[8px] border border-[#e3e3e3] bg-white hover:bg-[#f5f5f5] active:scale-[0.98] transition-transform duration-100 text-[13px] font-semibold text-[#0f0f0f] flex items-center justify-center gap-[6px]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            restart_alt
          </span>
          <span>Reset demo session</span>
        </button>
        <p className="text-[11px] leading-[16px] text-[#757575]">
          {PROTOTYPE_FOOTER_TEXT}
        </p>
      </div>
    </aside>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppStateProvider>
        <div className="min-h-[100dvh] w-full bg-[#F2F2F5] flex items-center justify-center sm:p-[16px] lg:gap-[28px]">
          <DesktopCompanionControls />

          {/* Consumer Mobile Product Frame (390 × 844 primary reference) */}
          <div className="relative w-full h-[100dvh] sm:w-[390px] sm:h-[min(844px,calc(100dvh-32px))] sm:rounded-[30px] sm:border sm:border-black/10 sm:shadow-[0_20px_56px_rgba(15,15,15,0.13)] bg-white overflow-hidden flex flex-col">
            <ScreenRouter />
            <ToastBanner />
            <AccountMenuSheet />
          </div>
        </div>
      </AppStateProvider>
    </MotionConfig>
  );
}
