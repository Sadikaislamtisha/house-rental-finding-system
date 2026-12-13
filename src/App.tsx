import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, Home, Search, User } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { BookingsScreen } from './components/BookingsScreen';
import { HomeDiscoveryScreen } from './components/HomeDiscoveryScreen';
import { LandlordChatScreen } from './components/LandlordChatScreen';
import { PostListingScreen } from './components/PostListingScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { ScheduleEscrowScreen } from './components/ScheduleEscrowScreen';
import {
  DEFAULT_FILTERS,
  SearchFilterScreen,
  SearchFilterState,
} from './components/SearchFilterScreen';
import { IMG_DHANMONDI, INITIAL_LISTINGS } from './data/dhakaListings';
import {
  ActiveWorkflow,
  Booking,
  BookingStatus,
  ChatMessage,
  DhakaArea,
  MainTab,
  Property,
  PropertyType,
  TenantReview,
  UserAccount,
} from './types';
import { generateSmartLockboxPin, getUpcomingDates } from './utils/formatters';

const STORAGE_KEYS = {
  listings: 'rentease_dhaka_listings_v1',
  saved: 'rentease_saved_ids_v1',
  bookings: 'rentease_bookings_v1',
  chats: 'rentease_chats_v1',
  agreedRent: 'rentease_agreed_rent_v1',
  user: 'rentease_user_v1',
  signedIn: 'rentease_signed_in_v1',
};

const DEFAULT_USER: UserAccount = {
  name: 'Sadika Islam',
  email: 'sadika.dhaka@example.com',
  phone: '01715-482910',
  role: 'tenant',
  nidVerified: true,
  nidNumber: '5514829304',
  occupation: 'Product Analyst · Dhaka',
  preferredArea: 'Dhanmondi',
  monthlyBudgetBdt: 45000,
};

function getInitialBookings(): Booking[] {
  const firstDate = getUpcomingDates(3)[1]?.fullLabel ?? 'Tomorrow';
  const id = 'RE-DHK-4812';
  return [
    {
      id,
      propertyId: 'prop-dhanmondi-03',
      propertyTitle: 'Lake-View Terrace Apartment on Road 9/A',
      propertyArea: 'Dhanmondi',
      propertyPhoto: IMG_DHANMONDI,
      landlordName: 'Dr. Kamrul Hasan',
      tourMode: 'smart-lockbox',
      dateLabel: firstDate,
      timeSlot: '05:30 PM',
      escrowAmountBdt: 500,
      escrowTier: 'Tour Verification Hold',
      paymentMethod: 'bKash',
      paymentRef: 'BKASH-904182',
      nidVerified: true,
      nidNumber: '5514829304',
      smartLockboxPin: generateSmartLockboxPin(id + 'prop-dhanmondi-03'),
      status: 'Upcoming',
      createdAt: 'Dec 12, 2026',
    },
  ];
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [workflow, setWorkflow] = useState<ActiveWorkflow>('none');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);

  const [listings, setListings] = useState<Property[]>(() =>
    readStorage<Property[]>(STORAGE_KEYS.listings, INITIAL_LISTINGS)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.saved, ['prop-gulshan-01', 'prop-dhanmondi-03'])
  );
  const [bookings, setBookings] = useState<Booking[]>(() =>
    readStorage<Booking[]>(STORAGE_KEYS.bookings, getInitialBookings())
  );
  const [chatThreads, setChatThreads] = useState<Record<string, ChatMessage[]>>(() =>
    readStorage<Record<string, ChatMessage[]>>(STORAGE_KEYS.chats, {})
  );
  const [agreedRents, setAgreedRents] = useState<Record<string, number>>(() =>
    readStorage<Record<string, number>>(STORAGE_KEYS.agreedRent, {})
  );
  const [user, setUser] = useState<UserAccount>(() =>
    readStorage<UserAccount>(STORAGE_KEYS.user, DEFAULT_USER)
  );
  const [isSignedIn, setIsSignedIn] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.signedIn, true)
  );

  const [filters, setFilters] = useState<SearchFilterState>(DEFAULT_FILTERS);
  const [authModalOpen, setAuthModalOpen] = useState<'login' | 'signup' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(listings));
    } catch {
      // Ignore storage quota issues
    }
  }, [listings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
    } catch {
      // Ignore
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
    } catch {
      // Ignore
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.chats, JSON.stringify(chatThreads));
    } catch {
      // Ignore
    }
  }, [chatThreads]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.agreedRent, JSON.stringify(agreedRents));
    } catch {
      // Ignore
    }
  }, [agreedRents]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      localStorage.setItem(STORAGE_KEYS.signedIn, JSON.stringify(isSignedIn));
    } catch {
      // Ignore
    }
  }, [user, isSignedIn]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const selectedProperty = useMemo(
    () => listings.find((p) => p.id === selectedPropertyId) ?? listings[0],
    [listings, selectedPropertyId]
  );

  const savedProperties = useMemo(
    () => listings.filter((p) => savedIds.includes(p.id)),
    [listings, savedIds]
  );

  const ensureInitialMessages = (property: Property): ChatMessage[] => {
    const existing = chatThreads[property.id];
    if (existing && existing.length > 0) return existing;
    return [
      {
        id: `init-${property.id}-1`,
        sender: 'system',
        text: `Ownership deed (${property.documents[0]?.referenceCode ?? 'VERIFIED'}) & NID verified by RentEase`,
        timestamp: '10:00 AM',
      },
      {
        id: `init-${property.id}-2`,
        sender: 'landlord',
        text: `Assalamu Alaikum! I'm ${property.landlordName}, owner of "${property.title}" in ${property.area}. Feel free to ask about the flat, inspect documents, or send a rent offer.`,
        timestamp: '10:01 AM',
      },
    ];
  };

  const navigateTab = (tab: MainTab) => {
    setActiveTab(tab);
    setWorkflow('none');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPropertyDetail = (property: Property) => {
    setSelectedPropertyId(property.id);
    setWorkflow('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPropertyChat = (property: Property) => {
    setSelectedPropertyId(property.id);
    if (!chatThreads[property.id]) {
      setChatThreads((prev) => ({
        ...prev,
        [property.id]: ensureInitialMessages(property),
      }));
    }
    setWorkflow('chat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPropertySchedule = (property: Property, negotiatedRent?: number) => {
    setSelectedPropertyId(property.id);
    if (negotiatedRent) {
      setAgreedRents((prev) => ({ ...prev, [property.id]: negotiatedRent }));
    }
    setWorkflow('schedule');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleQuickSearch = (
    query: string,
    area: DhakaArea | 'All' = 'All',
    type: PropertyType | 'All' = 'All'
  ) => {
    setFilters({
      ...DEFAULT_FILTERS,
      query,
      area,
      propertyType: type,
    });
    navigateTab('search');
  };

  const handleAddReview = (propertyId: string, review: TenantReview) => {
    setListings((prev) =>
      prev.map((item) => {
        if (item.id !== propertyId) return item;
        const nextReviews = [review, ...item.reviews];
        const avg =
          nextReviews.reduce((acc, r) => acc + r.rating, 0) / nextReviews.length;
        return {
          ...item,
          reviews: nextReviews,
          reviewCount: nextReviews.length,
          rating: Number(avg.toFixed(1)),
        };
      })
    );
    showToast('Your tenant review has been published.');
  };

  const handleSendChatMessage = (
    propertyId: string,
    msg: ChatMessage,
    agreedRent?: number
  ) => {
    setChatThreads((prev) => {
      const prop = listings.find((p) => p.id === propertyId) ?? listings[0];
      const base = prev[propertyId] ?? ensureInitialMessages(prop);
      return {
        ...prev,
        [propertyId]: [...base, msg],
      };
    });
    if (agreedRent) {
      setAgreedRents((prev) => ({ ...prev, [propertyId]: agreedRent }));
    }
  };

  const handleConfirmBooking = (booking: Booking, updatedNid?: string) => {
    setBookings((prev) => [booking, ...prev]);
    if (updatedNid) {
      setUser((prev) => ({ ...prev, nidNumber: updatedNid, nidVerified: true }));
    }
    setWorkflow('none');
    setActiveTab('bookings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Tour ${booking.id} confirmed with ${booking.paymentMethod} escrow!`);
  };

  const handleUpdateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
    );
    showToast(`Booking ${bookingId} marked as ${status}.`);
  };

  const handlePublishListing = (newProperty: Property) => {
    setListings((prev) => [newProperty, ...prev]);
    setSelectedPropertyId(newProperty.id);
    setWorkflow('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      newProperty.featured
        ? 'Featured listing published & pinned to Home Discovery!'
        : 'Basic Dhaka listing published live!'
    );
  };

  const upcomingBookingsCount = bookings.filter((b) => b.status === 'Upcoming').length;

  return (
    <div className="min-h-screen bg-[#F8F9FF] text-slate-900 flex flex-col">
      {/* Desktop Top Bar (3-zone contract: Brand — Nav Links — Primary CTA) */}
      <header className="hidden md:block sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigateTab('home')}
            className="font-display text-xl font-extrabold tracking-tight text-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer"
          >
            RentEase
          </button>

          <nav className="flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => navigateTab('home')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'home' && workflow === 'none'
                  ? 'border-[#1D4ED8] text-[#1D4ED8] font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigateTab('search')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'search' && workflow === 'none'
                  ? 'border-[#1D4ED8] text-[#1D4ED8] font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Search Houses
            </button>
            <button
              type="button"
              onClick={() => navigateTab('bookings')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'bookings' && workflow === 'none'
                  ? 'border-[#1D4ED8] text-[#1D4ED8] font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Bookings ({upcomingBookingsCount})
            </button>
            <button
              type="button"
              onClick={() => navigateTab('profile')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'profile' && workflow === 'none'
                  ? 'border-[#1D4ED8] text-[#1D4ED8] font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Profile
            </button>
          </nav>

          <div className="shrink-0">
            {isSignedIn ? (
              <button
                type="button"
                onClick={() => {
                  setWorkflow('post-listing');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Post a Listing
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen('login')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Compact Top App Bar (<=52px height) */}
      <header className="md:hidden sticky top-0 z-40 h-[52px] px-4 bg-white/90 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigateTab('home')}
          className="font-display text-lg font-extrabold tracking-tight text-[#1D4ED8] whitespace-nowrap cursor-pointer"
        >
          RentEase
        </button>

        <button
          type="button"
          onClick={() =>
            isSignedIn ? setWorkflow('post-listing') : setAuthModalOpen('login')
          }
          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
        >
          {isSignedIn ? 'Post Flat' : 'Sign In'}
        </button>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        {workflow === 'detail' && selectedProperty && (
          <PropertyDetailModal
            property={selectedProperty}
            isSaved={savedIds.includes(selectedProperty.id)}
            onToggleSave={handleToggleSave}
            onBack={() => setWorkflow('none')}
            onOpenChat={openPropertyChat}
            onOpenSchedule={(prop) => openPropertySchedule(prop, agreedRents[prop.id])}
            onAddReview={handleAddReview}
            userName={user.name}
          />
        )}

        {workflow === 'chat' && selectedProperty && (
          <LandlordChatScreen
            property={selectedProperty}
            messages={chatThreads[selectedProperty.id] ?? ensureInitialMessages(selectedProperty)}
            agreedRentBdt={agreedRents[selectedProperty.id]}
            onSendMessage={handleSendChatMessage}
            onBack={() => setWorkflow('detail')}
            onProceedToSchedule={openPropertySchedule}
            userNidVerified={user.nidVerified}
          />
        )}

        {workflow === 'schedule' && selectedProperty && (
          <ScheduleEscrowScreen
            property={selectedProperty}
            user={user}
            negotiatedRentBdt={agreedRents[selectedProperty.id]}
            onBack={() => setWorkflow('detail')}
            onConfirmBooking={handleConfirmBooking}
          />
        )}

        {workflow === 'post-listing' && (
          <PostListingScreen
            landlordName={user.name}
            onBack={() => setWorkflow('none')}
            onPublishListing={handlePublishListing}
          />
        )}

        {workflow === 'none' && activeTab === 'home' && (
          <HomeDiscoveryScreen
            listings={listings}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onSelectProperty={openPropertyDetail}
            onQuickSearch={handleQuickSearch}
            onOpenChat={openPropertyChat}
            onOpenSchedule={(prop) => openPropertySchedule(prop, agreedRents[prop.id])}
            onOpenPostListing={() => setWorkflow('post-listing')}
          />
        )}

        {workflow === 'none' && activeTab === 'search' && (
          <SearchFilterScreen
            listings={listings}
            filters={filters}
            onChangeFilters={setFilters}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onSelectProperty={openPropertyDetail}
          />
        )}

        {workflow === 'none' && activeTab === 'bookings' && (
          <BookingsScreen
            bookings={bookings}
            onUpdateStatus={handleUpdateBookingStatus}
            onOpenProperty={(id) => {
              const prop = listings.find((l) => l.id === id);
              if (prop) openPropertyDetail(prop);
            }}
            onOpenChat={(id) => {
              const prop = listings.find((l) => l.id === id);
              if (prop) openPropertyChat(prop);
            }}
            onExploreHomes={() => navigateTab('search')}
          />
        )}

        {workflow === 'none' && activeTab === 'profile' && (
          <ProfileScreen
            user={user}
            isSignedIn={isSignedIn}
            onUpdateUser={setUser}
            onOpenAuth={(mode) => setAuthModalOpen(mode)}
            onSignOut={() => {
              setIsSignedIn(false);
              showToast('Signed out of demo session.');
            }}
            savedProperties={savedProperties}
            onToggleSave={handleToggleSave}
            onSelectProperty={openPropertyDetail}
            onOpenPostListing={() => setWorkflow('post-listing')}
            bookingsCount={bookings.length}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (Home, Search, Bookings, Profile) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 items-center"
      >
        {(
          [
            { id: 'home', label: 'Home', icon: Home },
            { id: 'search', label: 'Search', icon: Search },
            { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
            { id: 'profile', label: 'Profile', icon: User },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id && workflow === 'none';
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTab(item.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                isActive ? 'text-[#1D4ED8]' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.id === 'bookings' && upcomingBookingsCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 px-1 min-w-[16px] h-4 rounded-full bg-[#1D4ED8] text-white font-mono text-[10px] font-bold flex items-center justify-center">
                    {upcomingBookingsCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-semibold tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Auth Modal */}
      {authModalOpen && (
        <AuthModal
          initialMode={authModalOpen}
          currentUser={user}
          onClose={() => setAuthModalOpen(null)}
          onSaveAccount={(nextAccount) => {
            setUser(nextAccount);
            setIsSignedIn(true);
            showToast(`Signed in as ${nextAccount.name}`);
          }}
        />
      )}

      {/* Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs sm:text-sm font-medium max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
