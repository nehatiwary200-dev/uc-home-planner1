import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BottomSafeArea, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';
import { getServiceById } from '../data/catalog';
import type { SavedNeed } from '../types';
import { downloadIcsReminder, formatShortDate } from '../utils/calendar';
import { trackEvent } from '../utils/analytics';

export const ForYourHomeScreen: React.FC = () => {
  const {
    savedNeeds,
    bookings,
    goBack,
    goHome,
    navigate,
    updateSavedNeedTitle,
    removeSavedNeed,
    openReminderForNeed,
    openServiceHandoff,
    openBookingDetails,
    setDraftNote,
    showToast,
  } = useAppState();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNote, setEditNote] = useState('');
  const [expandedNeedId, setExpandedNeedId] = useState<string | null>(null);

  const reminders = savedNeeds.filter((n) => n.reminderConfirmed && n.reminderDateISO);
  const isEmpty = savedNeeds.length === 0 && bookings.length === 0;

  const startEditing = (need: SavedNeed) => {
    setEditingId(need.id);
    setEditTitle(need.title);
    setEditNote(need.note);
  };

  const commitEdit = (id: string) => {
    if (!editTitle.trim()) return;
    updateSavedNeedTitle(id, editTitle, editNote);
    setEditingId(null);
    showToast({ text: 'Saved need updated', tone: 'success' });
  };

  const handleExploreNeed = (need: SavedNeed) => {
    if (need.serviceId) {
      const svc = getServiceById(need.serviceId);
      openServiceHandoff({
        serviceId: svc.id,
        serviceTitle: need.title,
        category: need.category || svc.category,
        description: need.description || svc.description,
        image: need.image || svc.image,
        originalNote: need.note,
        linkedSavedNeedId: need.id,
      });
    } else {
      setDraftNote(need.note || need.title);
      navigate('describe-need');
    }
  };

  return (
    <div className="h-full w-full bg-white flex flex-col overflow-hidden">
      <header className="border-b border-[#ededed] bg-white shrink-0">
        <StatusBar />
        <div className="px-[16px] py-[8px] flex items-center justify-between">
          <div className="flex items-center gap-[8px]">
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
            <h1 className="font-display text-[20px] leading-[26px] font-bold text-[#0f0f0f]">
              For Your Home
            </h1>
          </div>
          <button
            type="button"
            onClick={goHome}
            className="text-[12px] font-semibold text-[#6e42e5] px-[8px] py-[6px] hover:underline"
          >
            UC Home
          </button>
        </div>
      </header>

      {isEmpty ? (
        /* Approved V5 S7 Empty State */
        <>
          <main className="flex-1 overflow-y-auto no-scrollbar px-[24px] py-[24px] flex flex-col items-center justify-center text-center gap-[16px]">
            <div className="w-16 h-16 rounded-full bg-[#f5f2fd] text-[#6e42e5] flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                home
              </span>
            </div>
            <div>
              <h2 className="font-display text-[23px] leading-[30px] font-semibold text-[#0f0f0f] text-balance">
                Nothing saved here yet
              </h2>
              <p className="text-[14px] leading-[21px] text-[#545454] mt-[8px] text-pretty">
                Needs you save, calendar reminders you add, and your demo plans will
                appear here.
              </p>
            </div>
          </main>

          <footer className="px-[16px] pt-[12px] border-t border-[#ededed] bg-white shrink-0 flex flex-col gap-[8px]">
            <button
              type="button"
              onClick={() => navigate('describe-need')}
              className="w-full min-h-[48px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center gap-[8px] hover:bg-[#5e34d4] active:scale-[0.98] transition-all"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                edit_note
              </span>
              <span>Describe a new need</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('home-edit')}
              className="w-full min-h-[44px] bg-white text-[#6e42e5] border border-[#c5b4f5] font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center hover:bg-[#f5f2fd] active:scale-[0.98] transition-all"
            >
              Explore Home Planner
            </button>
            <BottomSafeArea />
          </footer>
        </>
      ) : (
        /* Approved V5 R3.6 Populated Dashboard */
        <>
          <main className="flex-1 overflow-y-auto no-scrollbar px-[16px] py-[16px] flex flex-col gap-[20px]">
            <button
              type="button"
              onClick={() => navigate('describe-need')}
              className="w-full min-h-[48px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] px-[16px] flex items-center justify-center gap-[8px] shrink-0 hover:bg-[#5e34d4] active:scale-[0.98] transition-all"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                edit_note
              </span>
              <span>Describe a new need</span>
            </button>

            {/* Section 1: Needs you've saved */}
            {savedNeeds.length > 0 && (
              <section className="flex flex-col gap-[10px] shrink-0">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[16px] font-semibold text-[#0f0f0f]">
                    Needs you&apos;ve saved
                  </h2>
                  <span className="text-[12px] text-[#757575] tabular-nums">
                    {savedNeeds.length}
                  </span>
                </div>

                <AnimatePresence initial={false}>
                  {savedNeeds.map((need) => {
                    const isEditing = editingId === need.id;
                    const isExpanded = expandedNeedId === need.id;
                    return (
                      <motion.article
                        key={need.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="bg-white border border-[#e3e3e3] rounded-[10px] overflow-hidden"
                      >
                        {isEditing ? (
                          <div className="p-[12px] flex flex-col gap-[8px]">
                            <label className="text-[11px] font-semibold text-[#545454]">
                              Title
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="mt-[4px] w-full min-h-[40px] rounded-[6px] border border-[#c5b4f5] px-[10px] text-[14px] font-normal text-[#0f0f0f] focus:outline-none focus:ring-2 focus:ring-[#6e42e5]"
                              />
                            </label>
                            <label className="text-[11px] font-semibold text-[#545454]">
                              Your note
                              <textarea
                                rows={2}
                                value={editNote}
                                onChange={(e) => setEditNote(e.target.value)}
                                className="mt-[4px] w-full rounded-[6px] border border-[#e3e3e3] p-[8px] text-[13px] font-normal text-[#0f0f0f] focus:outline-none focus:border-[#6e42e5] resize-none"
                              />
                            </label>
                            <div className="flex items-center gap-[8px] pt-[2px]">
                              <button
                                type="button"
                                onClick={() => commitEdit(need.id)}
                                className="flex-1 min-h-[38px] bg-[#6e42e5] text-white text-[13px] font-semibold rounded-[6px]"
                              >
                                Save changes
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="flex-1 min-h-[38px] bg-[#f5f5f5] text-[#0f0f0f] text-[13px] font-semibold rounded-[6px]"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="p-[12px] flex items-start gap-[12px]">
                              <img
                                src={need.image}
                                alt={need.title}
                                width={64}
                                height={64}
                                decoding="async"
                                className="w-16 h-16 object-cover rounded-[8px] shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-[8px]">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedNeedId(isExpanded ? null : need.id)
                                    }
                                    className="text-left min-w-0 flex-1"
                                  >
                                    <h3 className="text-[14px] leading-[19px] font-semibold text-[#0f0f0f]">
                                      {need.title}
                                    </h3>
                                  </button>
                                  <div className="flex items-center gap-[10px] shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => startEditing(need)}
                                      className="text-[12px] font-semibold text-[#6e42e5] hover:underline py-[2px]"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => removeSavedNeed(need.id)}
                                      className="text-[12px] font-semibold text-[#545454] hover:text-[#0f0f0f] py-[2px]"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>

                                <p className="text-[12px] leading-[17px] text-[#545454] mt-[3px] line-clamp-2">
                                  Saved from your note: &ldquo;{need.note}&rdquo;
                                </p>

                                {need.status === 'booking_placed' && (
                                  <p className="text-[11px] font-semibold text-[#07794c] mt-[4px]">
                                    Demo plan saved
                                  </p>
                                )}
                              </div>
                            </div>

                            {isExpanded && need.description && (
                              <div className="px-[12px] pb-[10px] text-[13px] leading-[18px] text-[#545454]">
                                {need.description}
                              </div>
                            )}

                            <div className="px-[12px] pb-[12px] flex items-center gap-[8px]">
                              <button
                                type="button"
                                onClick={() => handleExploreNeed(need)}
                                className="flex-1 min-h-[42px] bg-white text-[#6e42e5] border border-[#c5b4f5] font-semibold text-[13px] rounded-[8px] px-[12px] flex items-center justify-center hover:bg-[#f5f2fd] active:scale-[0.98] transition-all"
                              >
                                Explore service
                              </button>
                              <button
                                type="button"
                                onClick={() => openReminderForNeed(need.id)}
                                className="min-h-[42px] bg-[#f5f5f5] text-[#0f0f0f] border border-[#e3e3e3] font-semibold text-[13px] rounded-[8px] px-[12px] flex items-center justify-center gap-[4px] hover:bg-[#ededed] active:scale-[0.98] transition-all shrink-0"
                              >
                                <span
                                  className="material-symbols-outlined text-[16px] text-[#545454]"
                                  aria-hidden="true"
                                >
                                  event
                                </span>
                                <span>{need.reminderConfirmed ? 'Reminder' : 'Remind'}</span>
                              </button>
                            </div>
                          </>
                        )}
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </section>
            )}

            {/* Section 2: Upcoming calendar reminders */}
            {reminders.length > 0 && (
              <section className="flex flex-col gap-[10px] shrink-0">
                <h2 className="font-display text-[16px] font-semibold text-[#0f0f0f]">
                  Upcoming calendar reminders
                </h2>
                {reminders.map((rem) => (
                  <article
                    key={`rem-${rem.id}`}
                    className="bg-white border border-[#e3e3e3] rounded-[10px] p-[12px] flex items-center justify-between gap-[10px]"
                  >
                    <div className="flex items-center gap-[12px] min-w-0">
                      <img
                        src={rem.image}
                        alt={rem.title}
                        className="w-12 h-12 object-cover rounded-[8px] shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="text-[14px] font-semibold text-[#0f0f0f] truncate">
                          {rem.title}
                        </h3>
                        <p className="text-[12px] text-[#545454] mt-[1px]">
                          Reminder ready for{' '}
                          {rem.reminderDateISO
                            ? formatShortDate(rem.reminderDateISO)
                            : rem.reminderLabel}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-[4px] shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (!rem.reminderDateISO) return;
                          downloadIcsReminder({
                            title: rem.title,
                            description: `UC Home Planner reminder: ${rem.note}`,
                            dateISO: rem.reminderDateISO,
                            uid: `uc-home-planner-${rem.id}@urbancompany-prototype.local`,
                          });
                          trackEvent('ics_exported', {
                            source: 'for_your_home',
                            dateISO: rem.reminderDateISO,
                          });
                          showToast({
                            text: 'Calendar file (.ics) downloaded',
                            tone: 'success',
                          });
                        }}
                        aria-label={`Download calendar invite for ${rem.title}`}
                        className="w-9 h-9 rounded-[8px] flex items-center justify-center text-[#545454] hover:bg-[#f5f5f5]"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          download
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openReminderForNeed(rem.id)}
                        className="text-[12px] font-semibold text-[#6e42e5] px-[8px] py-[8px] hover:underline"
                      >
                        Manage
                      </button>
                    </div>
                  </article>
                ))}
              </section>
            )}

            {/* Section 3: Demo plans (nothing was booked) */}
            {bookings.length > 0 && (
              <section className="flex flex-col gap-[10px] shrink-0 pb-[8px]">
                <h2 className="font-display text-[16px] font-semibold text-[#0f0f0f]">
                  Demo plans (nothing was booked)
                </h2>
                {bookings.map((bk) => (
                  <article
                    key={bk.id}
                    className="bg-white border border-[#e3e3e3] rounded-[10px] p-[12px] flex items-center justify-between gap-[10px]"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#6e42e5]">
                        Demo plan saved
                      </p>
                      <h3 className="text-[14px] font-semibold text-[#0f0f0f] mt-[2px] truncate">
                        {bk.serviceTitle}
                      </h3>
                      <p className="text-[12px] text-[#545454] mt-[2px]">
                        {bk.dateLabel}, {bk.timeSlot}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openBookingDetails(bk, false)}
                      className="text-[12px] font-semibold text-[#6e42e5] shrink-0 px-[8px] py-[8px] hover:underline"
                    >
                      Details
                    </button>
                  </article>
                ))}
              </section>
            )}
          </main>

          <BottomSafeArea />
        </>
      )}
    </div>
  );
};
