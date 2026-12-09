import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppOpenDiscoveryOverlay } from '../components/AppOpenDiscoveryOverlay';
import { CategoryTileArt } from '../components/CategoryIcons';
import { BottomSafeArea, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';
import { ASSETS } from '../data/assets';
import {
  getServiceById,
  HOME_CATEGORIES,
  NATIVE_PRODUCTS,
  SERVICE_CATALOG,
  SPOTLIGHT_SERVICE_IDS,
} from '../data/catalog';
import type { HomeTab } from '../types';
import { trackEvent } from '../utils/analytics';

const NAV_ITEMS: { id: HomeTab; label: string; icon: string }[] = [
  { id: 'uc', label: 'UC', icon: 'home' },
  { id: 'househelp', label: 'Househelp', icon: 'cleaning_services' },
  { id: 'beauty', label: 'Beauty', icon: 'face_3' },
  { id: 'native', label: 'Native', icon: 'water_drop' },
  { id: 'cleaning', label: 'Cleaning', icon: 'mop' },
  { id: 'repairs', label: 'Repairs', icon: 'build' },
];

export const HomeScreen: React.FC = () => {
  const {
    appDiscoveryDismissed,
    dismissAppDiscovery,
    navigate,
    openBookingFlow,
    activeHomeTab,
    setActiveHomeTab,
    getHomeScrollTop,
    setHomeScrollTop,
    setIsAccountOpen,
    setDraftNote,
    showToast,
    savedNeeds,
    bookings,
  } = useAppState();

  const [showOverlay, setShowOverlay] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const mainScrollRef = useRef<HTMLDivElement>(null);
  const nativeSectionRef = useRef<HTMLElement>(null);

  // Restore scroll position strictly once on mount (never fighting active scroll momentum)
  useEffect(() => {
    const savedY = getHomeScrollTop();
    if (mainScrollRef.current && savedY > 0) {
      mainScrollRef.current.scrollTop = savedY;
    }
  }, [getHomeScrollTop]);

  // Automatic app-opening discovery reveal once per session, after prompt homepage paint
  useEffect(() => {
    if (appDiscoveryDismissed) {
      setShowOverlay(false);
      return;
    }
    const timer = setTimeout(() => {
      setShowOverlay(true);
      trackEvent('discovery_shown', { surface: 'app_open' });
    }, 380);
    return () => clearTimeout(timer);
  }, [appDiscoveryDismissed]);

  const handleDismissOverlay = useCallback(() => {
    setShowOverlay(false);
    dismissAppDiscovery();
    trackEvent('discovery_dismissed', { surface: 'app_open' });
  }, [dismissAppDiscovery]);

  const handleDiscoverNow = useCallback(() => {
    setShowOverlay(false);
    dismissAppDiscovery();
    trackEvent('discovery_engaged', { surface: 'app_open' });
    navigate('home-edit');
  }, [dismissAppDiscovery, navigate]);

  const handleDescribeDirectly = useCallback(() => {
    setShowOverlay(false);
    dismissAppDiscovery();
    trackEvent('discovery_engaged', { surface: 'app_open' });
    navigate('describe-need');
  }, [dismissAppDiscovery, navigate]);

  const handleSelectService = useCallback(
    (serviceId: string) => {
      const svc = getServiceById(serviceId);
      openBookingFlow({
        serviceId: svc.id,
        serviceTitle: svc.title,
        category: svc.category,
        description: svc.description,
        image: svc.image,
        fromHandoff: false,
      });
    },
    [openBookingFlow]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return Object.values(SERVICE_CATALOG).filter(
      (svc) =>
        svc.title.toLowerCase().includes(q) ||
        svc.category.toLowerCase().includes(q) ||
        svc.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleBottomTabClick = (tab: HomeTab) => {
    setActiveHomeTab(tab);
    if (tab === 'uc') {
      mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tab === 'househelp') {
      handleSelectService('home-cleaning');
    } else if (tab === 'beauty') {
      handleSelectService('salon-women');
    } else if (tab === 'native') {
      nativeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (tab === 'cleaning') {
      handleSelectService('bathroom-cleaning');
    } else if (tab === 'repairs') {
      handleSelectService('plumbing-tap');
    }
  };

  const badgeCount = savedNeeds.length + bookings.length;

  return (
    <div className="relative h-full w-full bg-white flex flex-col overflow-hidden">
      {/* Main Homepage Surface — exact V5 R1.2 Urban Company campaign layout, zero animated filter blur */}
      <div
        aria-hidden={showOverlay}
        className={`flex-1 flex flex-col overflow-hidden ${showOverlay ? 'pointer-events-none select-none' : ''}`}
      >
        <main
          ref={mainScrollRef}
          onScroll={(e) => setHomeScrollTop(e.currentTarget.scrollTop)}
          className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-[16px] pb-[20px]"
        >
          {/* Seamless Bright Teal Campaign Header + Scrub Scrub Banner */}
          <div className="bg-gradient-to-b from-[#017882] via-[#018693] to-[#0099AA] rounded-b-[16px] overflow-hidden shrink-0">
            <header className="text-white px-[16px] pb-[10px]">
              <StatusBar light />

              <div className="flex items-start justify-between gap-[8px] mt-[2px] mb-[12px]">
                <button
                  type="button"
                  onClick={() =>
                    showToast({ text: 'Service area set to Your address (example)', tone: 'neutral' })
                  }
                  className="min-w-0 text-left active:opacity-85 transition-opacity"
                >
                  <h1 className="font-display text-[20px] leading-[26px] font-bold text-white">
                    Home
                  </h1>
                  <div className="flex items-center gap-[3px] mt-[1px]">
                    <span className="text-[12px] leading-[16px] text-white/95 truncate max-w-[240px]">
                      Your address (example)
                    </span>
                    <span
                      className="material-symbols-outlined text-[16px] text-white shrink-0"
                      aria-hidden="true"
                    >
                      expand_more
                    </span>
                  </div>
                </button>

                <div className="flex items-center gap-[8px] shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsAccountOpen(true)}
                    aria-label="Open For Your Home and account menu"
                    className="relative w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-[#0f0f0f] active:scale-[0.94] transition-transform duration-100"
                  >
                    <span
                      className="material-symbols-outlined icon-filled text-[20px]"
                      aria-hidden="true"
                    >
                      person
                    </span>
                    {badgeCount > 0 && (
                      <span
                        className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-[4px] rounded-full bg-[#6e42e5] text-white text-[10px] font-bold flex items-center justify-center tabular-nums"
                        aria-hidden="true"
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Search Field with Clear Focus State */}
              <div
                className={`flex items-center gap-[8px] bg-white rounded-full px-[14px] py-[9px] shadow-sm transition-shadow duration-150 ${
                  searchFocused ? 'ring-2 ring-white/90 shadow-md' : ''
                }`}
              >
                <span
                  className="material-symbols-outlined text-[#757575] text-[20px]"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  placeholder="Search for a service"
                  aria-label="Search for a service"
                  className="w-full bg-transparent border-0 p-0 text-[14px] leading-[20px] text-[#0f0f0f] placeholder:text-[#757575] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[#757575] hover:bg-[#f5f5f5]"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                )}
              </div>
            </header>

            {/* Search Dropdown Results OR Promotional Campaign Banner */}
            {searchQuery.trim() ? (
              <div className="bg-white mx-[12px] mb-[12px] rounded-[12px] p-[10px] shadow-md flex flex-col gap-[6px]">
                {searchResults.length > 0 ? (
                  searchResults.slice(0, 4).map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => handleSelectService(svc.id)}
                      className="w-full min-h-[48px] px-[10px] py-[8px] rounded-[8px] hover:bg-[#f5f5f5] active:scale-[0.99] transition-transform duration-100 flex items-center justify-between text-left gap-[10px]"
                    >
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#0f0f0f] truncate">
                          {svc.title}
                        </p>
                        <p className="text-[12px] text-[#545454] truncate">{svc.category}</p>
                      </div>
                      <span
                        className="material-symbols-outlined text-[18px] text-[#757575] shrink-0"
                        aria-hidden="true"
                      >
                        chevron_right
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="text-[13px] text-[#545454] px-[8px] py-[4px]">
                    No direct catalog match for &ldquo;{searchQuery}&rdquo;.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDraftNote(searchQuery.trim());
                    setSearchQuery('');
                    navigate('describe-need');
                  }}
                  className="w-full min-h-[44px] px-[12px] rounded-[8px] bg-[#f5f2fd] text-[#6e42e5] text-[13px] font-semibold flex items-center justify-between hover:bg-[#ebe4fb] transition-colors"
                >
                  <span>Describe &ldquo;{searchQuery.trim()}&rdquo; with Personalised Care</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    auto_awesome
                  </span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleSelectService('bathroom-cleaning')}
                aria-label="Scrub Scrub — Intense Bathroom Cleaning"
                className="relative w-full h-[160px] overflow-hidden block text-left active:opacity-95 transition-opacity"
              >
                <img
                  src={ASSETS.scrubScrubBanner}
                  alt="Bathroom deep cleaning with rotary scrub brush"
                  width={780}
                  height={435}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-x-0 top-0 h-[28px] bg-gradient-to-b from-[#018B99] to-transparent pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#008b9a]/75 via-[#008b9a]/20 to-transparent pointer-events-none" />

                {/* Iconic Campaign Wordmark Overlay matching reference screenshot */}
                <div className="absolute inset-y-0 left-[18px] flex flex-col justify-center pointer-events-none select-none">
                  <span
                    className="font-display text-[38px] leading-[34px] font-extrabold tracking-tight text-[#EAFF00] drop-shadow-[0_2px_6px_rgba(0,68,78,0.45)]"
                    style={{ transform: 'rotate(-2deg)' }}
                  >
                    SCRUB
                  </span>
                  <span
                    className="font-display text-[38px] leading-[34px] font-extrabold tracking-tight text-[#EAFF00] drop-shadow-[0_2px_6px_rgba(0,68,78,0.45)] pl-[6px]"
                    style={{ transform: 'rotate(-2deg)' }}
                  >
                    SCRUB
                  </span>
                </div>

                <div
                  className="absolute bottom-[10px] right-[16px] flex items-center gap-[4px]"
                  aria-hidden="true"
                >
                  <span className="w-2 h-1 rounded-full bg-white/70" />
                  <span className="w-4 h-1 rounded-full bg-white" />
                  <span className="w-2 h-1 rounded-full bg-white/70" />
                </div>
              </button>
            )}
          </div>

          {/* Eight Service Categories Grid (Original V5 R1.2 UC Layout) */}
          <section aria-label="Home service categories" className="px-[16px] shrink-0">
            <div className="grid grid-cols-4 gap-x-[8px] gap-y-[14px]">
              {HOME_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectService(cat.defaultServiceId)}
                  className="flex flex-col items-center text-center gap-[6px] group active:scale-[0.95] transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-[#6e42e5] rounded-[10px]"
                >
                  <div className="relative w-full aspect-square bg-[#F5F5F5] rounded-[10px] p-[6px] flex items-center justify-center overflow-hidden group-hover:bg-[#efefef] transition-colors">
                    <CategoryTileArt iconKey={cat.iconKey} />
                    {cat.badge && (
                      <span className="absolute bottom-0 bg-[#961B51] text-white text-[10px] leading-[14px] font-semibold px-[8px] py-[1px] rounded-[4px]">
                        {cat.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[11.5px] leading-[14.5px] text-[#0f0f0f] font-medium">
                    {cat.label}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Native Smart Products (Positioned cleanly right beneath categories matching V5 R1.2) */}
          <section ref={nativeSectionRef} className="px-[16px] shrink-0">
            <h2 className="font-display text-[16px] leading-[22px] font-semibold text-[#0f0f0f] mb-[10px]">
              Native Smart Products
            </h2>
            <div className="grid grid-cols-3 gap-[8px]">
              {NATIVE_PRODUCTS.map((prod) => (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => handleSelectService(prod.defaultServiceId)}
                  className="flex flex-col items-center text-center gap-[6px] group active:scale-[0.95] transition-transform duration-100 rounded-[10px]"
                >
                  <div className="w-full aspect-square bg-[#F5F5F5] rounded-[10px] p-[6px] flex items-center justify-center overflow-hidden group-hover:bg-[#efefef] transition-colors">
                    <CategoryTileArt iconKey={prod.iconKey} />
                  </div>
                  <span className="text-[12px] leading-[15px] text-[#0f0f0f] font-medium">
                    {prod.label}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Section Divider & In the spotlight */}
          <div className="h-[8px] bg-[#F4F4F4] shrink-0" />

          <section className="px-[16px] shrink-0 flex flex-col gap-[12px]">
            <h2 className="font-display text-[19px] leading-[26px] font-bold text-[#0f0f0f]">
              In the spotlight
            </h2>
            <div className="grid grid-cols-2 gap-[10px]">
              {SPOTLIGHT_SERVICE_IDS.map((svcId) => {
                const svc = getServiceById(svcId);
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => handleSelectService(svc.id)}
                    className="bg-white border border-[#e3e3e3] rounded-[10px] overflow-hidden text-left active:scale-[0.97] transition-transform duration-100 flex flex-col"
                  >
                    <img
                      src={svc.image}
                      alt={svc.title}
                      width={720}
                      height={538}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-[96px] object-cover"
                    />
                    <div className="p-[10px] flex flex-col gap-[2px]">
                      <p className="text-[13px] leading-[17px] font-semibold text-[#0f0f0f] line-clamp-2">
                        {svc.title}
                      </p>
                      <p className="text-[11px] leading-[15px] text-[#545454] truncate">
                        {svc.category}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </main>

        {/* Six-Item Clean Bottom Navigation + Safe Area */}
        <footer className="shrink-0 w-full bg-white rounded-t-[16px] border-t border-[#ededed] shadow-[0_-3px_12px_rgba(0,0,0,0.05)]">
          <nav aria-label="Primary navigation" className="px-[4px] pt-[8px] pb-[2px] grid grid-cols-6">
            {NAV_ITEMS.map((item) => {
              const active = activeHomeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleBottomTabClick(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[44px] flex flex-col items-center justify-center gap-[2px] transition-colors duration-150 active:scale-[0.94] ${
                    active ? 'text-[#0f0f0f]' : 'text-[#757575] hover:text-[#0f0f0f]'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[21px] ${active ? 'icon-filled' : ''}`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className={`text-[10px] leading-[13px] ${active ? 'font-semibold' : 'font-normal'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
          <BottomSafeArea />
        </footer>
      </div>

      {/* Automatic App-Opening Discovery Reveal */}
      <AppOpenDiscoveryOverlay
        visible={showOverlay}
        onDismiss={handleDismissOverlay}
        onDiscover={handleDiscoverNow}
        onDescribeDirectly={handleDescribeDirectly}
      />
    </div>
  );
};
