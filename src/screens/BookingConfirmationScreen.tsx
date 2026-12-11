import React, { useEffect, useState } from 'react';
import { BottomSafeArea, PROTOTYPE_FOOTER_TEXT, StatusBar } from '../components/MobilePrimitives';
import { PostBookingDiscoverySheet } from '../components/PostBookingDiscoverySheet';
import { useAppState } from '../context/AppStateContext';
import { trackEvent } from '../utils/analytics';

export const BookingConfirmationScreen: React.FC = () => {
  const {
    activeBooking,
    bookings,
    goHome,
    navigate,
    justPlacedBooking,
    clearJustPlacedBooking,
    bookingDiscoveryDismissed,
    dismissBookingDiscovery,
    showToast,
  } = useAppState();

  const booking = activeBooking || bookings[0] || null;
  const returnToPlan = booking?.returnToScreen === 'home-edit';
  const [showSheet, setShowSheet] = useState(false);

  // Trigger post-booking discovery bottom sheet automatically once per session after booking placement
  // Suppress when returning to an active Home Planner care plan
  useEffect(() => {
    if (!justPlacedBooking || bookingDiscoveryDismissed || returnToPlan) {
      setShowSheet(false);
      return;
    }
    const timer = setTimeout(() => {
      setShowSheet(true);
      trackEvent('discovery_shown', { surface: 'post_booking' });
    }, 520);
    return () => clearTimeout(timer);
  }, [justPlacedBooking, bookingDiscoveryDismissed, returnToPlan]);

  const handleDismissSheet = () => {
    setShowSheet(false);
    dismissBookingDiscovery();
    clearJustPlacedBooking();
    trackEvent('discovery_dismissed', { surface: 'post_booking' });
  };

  const handleDiscoverNow = () => {
    setShowSheet(false);
    dismissBookingDiscovery();
    clearJustPlacedBooking();
    trackEvent('discovery_engaged', { surface: 'post_booking' });
    navigate('home-edit');
  };

  const handleDescribeDirectly = () => {
    setShowSheet(false);
    dismissBookingDiscovery();
    clearJustPlacedBooking();
    trackEvent('discovery_engaged', { surface: 'post_booking' });
    navigate('describe-need');
  };

  const handleClose = () => {
    clearJustPlacedBooking();
    if (returnToPlan) {
      navigate('home-edit');
    } else {
      goHome();
    }
  };

  return (
    <div className="relative h-full w-full bg-white flex flex-col overflow-hidden">
      <div
        aria-hidden={showSheet}
        className={`flex-1 flex flex-col overflow-hidden ${showSheet ? 'pointer-events-none select-none' : ''}`}
      >
        <header className="border-b border-[#ededed] bg-white shrink-0">
          <StatusBar />
          <div className="flex items-center justify-between px-[16px] py-[8px]">
            <div className="flex items-center gap-[10px]">
              <button
                type="button"
                onClick={handleClose}
                aria-label={
                  returnToPlan
                    ? 'Close and return to your selections'
                    : 'Close and return to homepage'
                }
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#0f0f0f] hover:bg-[#f5f5f5] active:scale-[0.94] transition-all"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
              <h1 className="font-display text-[16px] font-semibold text-[#0f0f0f]">
                Demo summary
              </h1>
            </div>
            <button
              type="button"
              onClick={() =>
                showToast({
                  text: 'This is a demo prototype. Nothing is booked and no live visit is scheduled.',
                  tone: 'neutral',
                })
              }
              className="text-[14px] font-semibold text-[#6e42e5] px-[8px] py-[6px]"
            >
              Help
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[16px] flex flex-col gap-[16px]">
          <section className="bg-[#edf7f2] border border-[#07794c]/20 rounded-[10px] p-[16px] flex items-center gap-[12px]">
            <div className="w-10 h-10 rounded-full bg-[#07794c] text-white flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined icon-filled text-[20px]" aria-hidden="true">
                check
              </span>
            </div>
            <div>
              <h2 className="font-display text-[15px] font-semibold text-[#0f0f0f]">
                Saved as a demo plan.
              </h2>
              <p className="text-[12px] text-[#545454] mt-[2px]">
                Demo only. No booking is made.
              </p>
            </div>
          </section>

          {booking && (
            <section className="bg-white border border-[#e3e3e3] rounded-[10px] p-[16px] flex flex-col gap-[12px]">
              <div>
                <p className="text-[12px] text-[#545454]">{booking.category}</p>
                <h3 className="font-display text-[19px] leading-[26px] font-bold text-[#0f0f0f] mt-[2px]">
                  {booking.serviceTitle}
                </h3>
                <p className="text-[14px] text-[#545454] mt-[4px]">
                  {booking.dateLabel}, {booking.timeSlot}
                </p>
              </div>
              <div className="pt-[12px] border-t border-[#ededed] flex flex-col gap-[8px]">
                <div className="flex items-center gap-[8px] text-[14px] text-[#545454]">
                  <span className="material-symbols-outlined text-[18px] text-[#0f0f0f]" aria-hidden="true">
                    location_on
                  </span>
                  <span>{booking.address}</span>
                </div>
                {booking.originalNote && (
                  <div className="bg-[#f5f2fd] rounded-[8px] p-[10px] mt-[4px]">
                    <p className="text-[12px] font-semibold text-[#0f0f0f]">From your note</p>
                    <p className="text-[13px] text-[#545454] mt-[2px]">
                      &ldquo;{booking.originalNote}&rdquo;
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}

          <p className="text-[12px] text-[#757575] text-center px-[8px]">
            {PROTOTYPE_FOOTER_TEXT}
          </p>
        </main>

        <footer className="px-[16px] pt-[12px] border-t border-[#ededed] bg-white shrink-0 flex flex-col gap-[8px]">
          {returnToPlan ? (
            <>
              <button
                type="button"
                onClick={() => {
                  clearJustPlacedBooking();
                  navigate('home-edit');
                }}
                className="w-full min-h-[48px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#5e34d4] active:scale-[0.98] transition-all duration-150"
              >
                Back to your selections
              </button>
              <button
                type="button"
                onClick={() => {
                  clearJustPlacedBooking();
                  navigate('for-your-home');
                }}
                className="w-full min-h-[44px] bg-white text-[#0f0f0f] border border-[#e3e3e3] font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#f5f5f5] active:scale-[0.98] transition-all duration-150"
              >
                View in For Your Home
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  clearJustPlacedBooking();
                  navigate('for-your-home');
                }}
                className="w-full min-h-[48px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#5e34d4] active:scale-[0.98] transition-all duration-150"
              >
                View in For Your Home
              </button>
              <button
                type="button"
                onClick={() => {
                  clearJustPlacedBooking();
                  goHome();
                }}
                className="w-full min-h-[44px] bg-white text-[#0f0f0f] border border-[#e3e3e3] font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#f5f5f5] active:scale-[0.98] transition-all duration-150"
              >
                Back to Urban Company
              </button>
            </>
          )}
          <BottomSafeArea />
        </footer>
      </div>

      {/* Automatic Post-Booking Discovery Bottom Sheet */}
      <PostBookingDiscoverySheet
        visible={showSheet}
        onDismiss={handleDismissSheet}
        onDiscover={handleDiscoverNow}
        onDescribeDirectly={handleDescribeDirectly}
      />
    </div>
  );
};
