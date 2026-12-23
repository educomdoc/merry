import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import {
  BUNDANG_NEIGHBORHOODS,
  CUISINE_CATEGORIES,
  HERO_IMAGE_PATH,
  INITIAL_RESTAURANTS,
  RESERVATION_TIPS,
} from './data/bundangRestaurants';
import {
  BundangNeighborhood,
  CuisineCategory,
  PlannerStage,
  Restaurant,
  WishlistEntry,
} from './types/restaurant';
import { RestaurantCard } from './components/RestaurantCard';
import { RestaurantDetailDrawer } from './components/RestaurantDetailDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { SubmitRestaurantModal } from './components/SubmitRestaurantModal';

type SortOption = 'recommended' | 'rating' | 'price-asc' | 'price-desc';

const STORAGE_KEYS = {
  wishlist: 'bundang_noel_wishlist_v1',
  userRestaurants: 'bundang_noel_user_restaurants_v1',
  partySize: 'bundang_noel_party_size_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [userRestaurants, setUserRestaurants] = useState<Restaurant[]>(() =>
    readStorage<Restaurant[]>(STORAGE_KEYS.userRestaurants, [])
  );
  const [wishlist, setWishlist] = useState<WishlistEntry[]>(() =>
    readStorage<WishlistEntry[]>(STORAGE_KEYS.wishlist, [])
  );
  const [partySize, setPartySize] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.partySize, 2)
  );

  // Filter & sort states
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<'전체' | BundangNeighborhood>(
    '전체'
  );
  const [selectedCuisine, setSelectedCuisine] = useState<'전체' | CuisineCategory>('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyPrivateRoom, setOnlyPrivateRoom] = useState(false);
  const [onlyChristmasCourse, setOnlyChristmasCourse] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  // Interactive drawer & modal states
  const [activeRestaurant, setActiveRestaurant] = useState<Restaurant | null>(null);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [heroImageError, setHeroImageError] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.userRestaurants, JSON.stringify(userRestaurants));
    } catch {
      // Ignore storage quota errors
    }
  }, [userRestaurants]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.partySize, JSON.stringify(partySize));
    } catch {
      // Ignore storage quota errors
    }
  }, [partySize]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const allRestaurants = useMemo(
    () => [...userRestaurants, ...INITIAL_RESTAURANTS],
    [userRestaurants]
  );

  const wishlistMap = useMemo(() => {
    const map = new Map<string, WishlistEntry>();
    for (const entry of wishlist) {
      map.set(entry.restaurantId, entry);
    }
    return map;
  }, [wishlist]);

  const filteredRestaurants = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = allRestaurants.filter((r) => {
      if (selectedNeighborhood !== '전체' && r.neighborhood !== selectedNeighborhood) {
        return false;
      }
      if (selectedCuisine !== '전체' && r.cuisine !== selectedCuisine) {
        return false;
      }
      if (onlyAvailable && r.reservationStatus !== '예약 가능') {
        return false;
      }
      if (onlyPrivateRoom && !r.hasPrivateRoom) {
        return false;
      }
      if (onlyChristmasCourse && !r.hasChristmasCourse) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = [
          r.name,
          r.englishName,
          r.neighborhood,
          r.subArea,
          r.cuisine,
          r.summary,
          r.christmasCourse.name,
          ...r.signatureMenus,
          ...r.occasions,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    });

    if (sortBy === 'rating') {
      return [...filtered].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    }
    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.pricePerPerson - b.pricePerPerson);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.pricePerPerson - a.pricePerPerson);
    }
    return filtered;
  }, [
    allRestaurants,
    selectedNeighborhood,
    selectedCuisine,
    onlyAvailable,
    onlyPrivateRoom,
    onlyChristmasCourse,
    searchQuery,
    sortBy,
  ]);

  const availableCount = useMemo(
    () => allRestaurants.filter((r) => r.reservationStatus === '예약 가능').length,
    [allRestaurants]
  );

  const privateRoomCount = useMemo(
    () => allRestaurants.filter((r) => r.hasPrivateRoom).length,
    [allRestaurants]
  );

  const hasActiveFilters =
    selectedNeighborhood !== '전체' ||
    selectedCuisine !== '전체' ||
    Boolean(searchQuery.trim()) ||
    onlyAvailable ||
    onlyPrivateRoom ||
    onlyChristmasCourse;

  const handleResetFilters = () => {
    setSelectedNeighborhood('전체');
    setSelectedCuisine('전체');
    setSearchQuery('');
    setOnlyAvailable(false);
    setOnlyPrivateRoom(false);
    setOnlyChristmasCourse(false);
    setSortBy('recommended');
  };

  const handleToggleWishlist = (restaurantId: string) => {
    const target = allRestaurants.find((r) => r.id === restaurantId);
    setWishlist((prev) => {
      const exists = prev.some((item) => item.restaurantId === restaurantId);
      if (exists) {
        if (target) showToast(`${target.name}을(를) 후보에서 제외했습니다.`);
        return prev.filter((item) => item.restaurantId !== restaurantId);
      }
      if (target) showToast(`${target.name}을(를) 크리스마스 후보에 담았습니다.`);
      return [
        {
          restaurantId,
          stage: '후보',
          note: '',
          preferredSession: '2부 (20:00)',
          addedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const handleUpdateNote = (restaurantId: string, note: string) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => item.restaurantId === restaurantId);
      if (exists) {
        return prev.map((item) =>
          item.restaurantId === restaurantId ? { ...item, note } : item
        );
      }
      return [
        {
          restaurantId,
          stage: '후보',
          note,
          preferredSession: '2부 (20:00)',
          addedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const handleUpdateStage = (restaurantId: string, stage: PlannerStage) => {
    setWishlist((prev) =>
      prev.map((item) => (item.restaurantId === restaurantId ? { ...item, stage } : item))
    );
  };

  const handleUpdateSession = (
    restaurantId: string,
    preferredSession: WishlistEntry['preferredSession']
  ) => {
    setWishlist((prev) =>
      prev.map((item) =>
        item.restaurantId === restaurantId ? { ...item, preferredSession } : item
      )
    );
  };

  const handleAddRestaurant = (restaurant: Restaurant) => {
    setUserRestaurants((prev) => [restaurant, ...prev]);
    setSelectedNeighborhood('전체');
    setSelectedCuisine('전체');
    setSearchQuery('');
    setOnlyAvailable(false);
    setOnlyPrivateRoom(false);
    setOnlyChristmasCourse(false);
    showToast(`${restaurant.name}이(가) 분당 리스트에 추가되었습니다.`);
  };

  const handleJumpToNeighborhood = (area: BundangNeighborhood) => {
    setSelectedNeighborhood(area);
    const el = document.getElementById('directory');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1B19] flex flex-col">
      {/* Top Bar: Strict 1-row, 3-zone contract */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E6E3DA]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-editorial text-lg font-bold tracking-tight text-[#1C1B19] whitespace-nowrap shrink-0"
          >
            분당 노엘 테이블
          </a>

          {/* Zone 2: 4 clean single-line text nav links */}
          <nav
            aria-label="주요 메뉴"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5952]"
          >
            <a
              href="#directory"
              className="hover:text-[#1C1B19] transition-colors whitespace-nowrap shrink-0"
            >
              전체 맛집
            </a>
            <a
              href="#neighborhood-bar"
              className="hover:text-[#1C1B19] transition-colors whitespace-nowrap shrink-0"
            >
              동네별 보기
            </a>
            <a
              href="#tips"
              className="hover:text-[#1C1B19] transition-colors whitespace-nowrap shrink-0"
            >
              예약 가이드
            </a>
            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              className="hover:text-[#8A2633] transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              내 후보 ({wishlist.length})
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              className="md:hidden text-xs font-medium text-[#1C1B19] px-2.5 py-2 whitespace-nowrap shrink-0 tabular-nums"
            >
              내 후보 ({wishlist.length})
            </button>
            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(true)}
              className="px-4 py-2 text-xs font-medium bg-[#1B3B2B] text-white hover:bg-[#142C20] transition-colors whitespace-nowrap shrink-0"
            >
              맛집 제보하기
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section: Balanced 2-column split + full-width 4-column summary strip */}
        <section className="border-b border-[#E6E3DA]">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Editorial Copy */}
              <div className="lg:col-span-5 flex flex-col justify-between py-1">
                <div>
                  <p className="text-xs text-[#8A2633] font-medium">
                    2026 겨울 에디션 · 정자 · 판교 · 백현 · 서현 · 수내
                  </p>
                  <h1
                    className="mt-4 font-editorial font-bold text-[#1C1B19] leading-[1.22] tracking-tight"
                    style={{
                      fontSize: 'clamp(2.1rem, 3.6vw, 3.2rem)',
                      textWrap: 'balance',
                    }}
                  >
                    분당에서 보내는 가장 따뜻한 크리스마스 저녁
                  </h1>
                  <p className="mt-5 text-[15px] text-[#5C5952] leading-relaxed max-w-[44ch]">
                    정자동 탄천변 스테이크하우스부터 백현동 프렌치 비스트로, 판교 겨울 오마카세까지.
                    크리스마스 특별 코스 가격과 예약 현황, 주차 정보까지 한눈에 비교해 보세요.
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#directory"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#8A2633] text-white hover:bg-[#701D28] transition-colors whitespace-nowrap shrink-0"
                  >
                    맛집 리스트 보기
                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsWishlistOpen(true)}
                    className="px-4 py-3 text-sm font-medium text-[#1C1B19] border border-[#E6E3DA] bg-white hover:bg-[#F3F1EB] transition-colors whitespace-nowrap shrink-0 tabular-nums"
                  >
                    후보 플래너 열기 ({wishlist.length})
                  </button>
                </div>
              </div>

              {/* Right Hero Photograph */}
              <div className="lg:col-span-7 border border-[#E6E3DA] bg-[#1B3B2B] overflow-hidden min-h-[260px] lg:min-h-[380px]">
                {!heroImageError ? (
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="촛불과 소나무 장식으로 꾸며진 겨울 크리스마스 파인 다이닝 테이블"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageError(true)}
                    className="w-full h-full object-cover lg:h-full"
                  />
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center p-10 text-center text-[#FAF9F6]">
                    <span className="font-numeral text-3xl">Bundang Noël Table</span>
                    <span className="mt-2 text-xs text-[#D6D1C2]">
                      2026 Winter Dining Curation
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Full-width 4-column summary strip directly below hero split */}
            <div className="mt-10 pt-8 border-t border-[#E6E3DA] grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="text-xs text-[#858178]">큐레이션 식당</p>
                <p className="mt-1 text-xl font-bold text-[#1C1B19] tabular-nums">
                  {allRestaurants.length}곳
                </p>
                <p className="mt-0.5 text-xs text-[#5C5952]">분당 6개 핵심 생활권</p>
              </div>
              <div>
                <p className="text-xs text-[#858178]">현재 예약 가능</p>
                <p className="mt-1 text-xl font-bold text-[#1B3B2B] tabular-nums">
                  {availableCount}곳
                </p>
                <p className="mt-0.5 text-xs text-[#5C5952]">캐치테이블·네이버·전화</p>
              </div>
              <div>
                <p className="text-xs text-[#858178]">프라이빗 룸 보유</p>
                <p className="mt-1 text-xl font-bold text-[#1C1B19] tabular-nums">
                  {privateRoomCount}곳
                </p>
                <p className="mt-0.5 text-xs text-[#5C5952]">가족·연말 소모임 추천</p>
              </div>
              <div>
                <p className="text-xs text-[#858178]">내 크리스마스 후보</p>
                <p className="mt-1 text-xl font-bold text-[#8A2633] tabular-nums">
                  {wishlist.length}곳
                </p>
                <p className="mt-0.5 text-xs text-[#5C5952] tabular-nums">
                  {partySize}인 기준 자동 예산 계산
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Main Restaurant Directory */}
        <section id="directory" className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          {/* Section Heading */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs text-[#5C5952]">분당구 크리스마스 다이닝 큐레이션</p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1C1B19]">
                동네별 크리스마스 맛집 리스트
              </h2>
            </div>
            <p className="text-sm text-[#5C5952] tabular-nums">
              검색 결과 <span className="font-semibold text-[#1C1B19]">{filteredRestaurants.length}</span>곳
            </p>
          </div>

          {/* Neighborhood Segmented Filter Bar */}
          <div id="neighborhood-bar" className="mt-7 space-y-4">
            <div
              role="tablist"
              aria-label="분당 동네별 필터"
              className="flex items-center gap-1.5 overflow-x-auto pb-1"
            >
              {BUNDANG_NEIGHBORHOODS.map((area) => {
                const isActive = selectedNeighborhood === area;
                const count =
                  area === '전체'
                    ? allRestaurants.length
                    : allRestaurants.filter((r) => r.neighborhood === area).length;
                return (
                  <button
                    key={area}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedNeighborhood(area)}
                    className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums border ${
                      isActive
                        ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                        : 'bg-white text-[#5C5952] border-[#E6E3DA] hover:text-[#1C1B19] hover:bg-[#F3F1EB]'
                    }`}
                  >
                    {area} ({count})
                  </button>
                );
              })}
            </div>

            {/* Search, Cuisine, Quick Toggles & Sort Row */}
            <div className="bg-white border border-[#E6E3DA] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
              {/* Search + Cuisine */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-4 h-4 text-[#858178] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="식당명, 메뉴(트러플·오마카세·스테이크), 역 검색..."
                    aria-label="분당 크리스마스 맛집 검색"
                    className="w-full bg-[#FAF9F6] border border-[#E6E3DA] pl-9 pr-3 py-2 text-sm text-[#1C1B19] placeholder:text-[#858178] focus:border-[#1B3B2B] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <SlidersHorizontal className="w-4 h-4 text-[#858178] hidden sm:block" aria-hidden="true" />
                  <select
                    aria-label="음식 장르 필터"
                    value={selectedCuisine}
                    onChange={(e) =>
                      setSelectedCuisine(e.target.value as '전체' | CuisineCategory)
                    }
                    className="bg-[#FAF9F6] border border-[#E6E3DA] px-3 py-2 text-xs font-medium text-[#1C1B19] focus:border-[#1B3B2B] focus:outline-none"
                  >
                    {CUISINE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        장르: {cat}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="정렬 기준"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="bg-[#FAF9F6] border border-[#E6E3DA] px-3 py-2 text-xs font-medium text-[#1C1B19] focus:border-[#1B3B2B] focus:outline-none"
                  >
                    <option value="recommended">에디터 추천순</option>
                    <option value="rating">평점 높은순</option>
                    <option value="price-asc">예산 낮은순</option>
                    <option value="price-desc">예산 높은순</option>
                  </select>
                </div>
              </div>

              {/* Functional Quick Filter Toggles */}
              <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#E6E3DA]">
                <button
                  type="button"
                  aria-pressed={onlyAvailable}
                  onClick={() => setOnlyAvailable((v) => !v)}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    onlyAvailable
                      ? 'bg-[#8A2633] text-white border-[#8A2633]'
                      : 'bg-[#FAF9F6] text-[#5C5952] border-[#E6E3DA] hover:text-[#1C1B19]'
                  }`}
                >
                  예약 가능만
                </button>
                <button
                  type="button"
                  aria-pressed={onlyPrivateRoom}
                  onClick={() => setOnlyPrivateRoom((v) => !v)}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    onlyPrivateRoom
                      ? 'bg-[#8A2633] text-white border-[#8A2633]'
                      : 'bg-[#FAF9F6] text-[#5C5952] border-[#E6E3DA] hover:text-[#1C1B19]'
                  }`}
                >
                  프라이빗 룸
                </button>
                <button
                  type="button"
                  aria-pressed={onlyChristmasCourse}
                  onClick={() => setOnlyChristmasCourse((v) => !v)}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    onlyChristmasCourse
                      ? 'bg-[#8A2633] text-white border-[#8A2633]'
                      : 'bg-[#FAF9F6] text-[#5C5952] border-[#E6E3DA] hover:text-[#1C1B19]'
                  }`}
                >
                  크리스마스 코스
                </button>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5C5952] hover:text-[#1C1B19] transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    초기화
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 3-Column Restaurant Grid */}
          {filteredRestaurants.length === 0 ? (
            <div className="mt-10 bg-white border border-[#E6E3DA] py-16 px-6 text-center space-y-3">
              <p className="text-lg font-bold text-[#1C1B19]">
                조건에 맞는 분당 크리스마스 맛집이 없습니다
              </p>
              <p className="text-sm text-[#5C5952]">
                선택한 동네나 필터 조건을 조금 넓히거나 전체 리스트로 돌아가 보세요.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 text-xs font-medium bg-[#1B3B2B] text-white hover:bg-[#142C20] transition-colors whitespace-nowrap"
                >
                  모든 필터 초기화
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredRestaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  isWishlisted={wishlistMap.has(restaurant.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onSelect={setActiveRestaurant}
                />
              ))}
            </div>
          )}
        </section>

        {/* Practical Bundang Christmas Reservation Guide */}
        <section id="tips" className="border-t border-[#E6E3DA] bg-[#F3F1EB]/70">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
            <div className="max-w-2xl">
              <p className="text-xs text-[#8A2633] font-medium">분당 로컬 다이닝 노트</p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1C1B19]">
                실패 없는 분당 크리스마스 예약 가이드
              </h2>
              <p className="mt-2.5 text-sm text-[#5C5952] leading-relaxed">
                주차 혼잡 시간대부터 취소석 공략 시점까지, 분당 생활권에 맞춘 실전 동선 팁을 정리했습니다.
              </p>
            </div>

            <div className="mt-9 grid grid-cols-1 md:grid-cols-2 gap-6">
              {RESERVATION_TIPS.map((tip) => (
                <div key={tip.index} className="bg-white border border-[#E6E3DA] p-6">
                  <p className="font-numeral text-sm text-[#8A2633] font-semibold tabular-nums">
                    {tip.index}.
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-[#1C1B19] leading-snug">
                    {tip.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#5C5952] leading-relaxed">{tip.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E6E3DA] bg-[#FAF9F6]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs text-[#5C5952]">
          <div>
            <p className="font-editorial text-sm font-bold text-[#1C1B19]">분당 노엘 테이블</p>
            <p className="mt-1">
              정자 · 판교 · 백현 · 서현 · 수내 · 구미동 크리스마스 다이닝 가이드
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {(['정자동', '판교', '백현동', '서현동', '수내동', '미금·구미'] as BundangNeighborhood[]).map(
              (area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => handleJumpToNeighborhood(area)}
                  className="hover:text-[#1C1B19] transition-colors whitespace-nowrap"
                >
                  {area}
                </button>
              )
            )}
            <span aria-hidden="true" className="text-[#E6E3DA]">
              |
            </span>
            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              className="font-medium text-[#1C1B19] hover:text-[#8A2633] transition-colors whitespace-nowrap"
            >
              후보 플래너 ({wishlist.length})
            </button>
          </div>
        </div>
      </footer>

      {/* Detail Slide-Over Drawer */}
      <RestaurantDetailDrawer
        restaurant={activeRestaurant}
        wishlistEntry={activeRestaurant ? wishlistMap.get(activeRestaurant.id) : undefined}
        onClose={() => setActiveRestaurant(null)}
        onToggleWishlist={handleToggleWishlist}
        onUpdateNote={handleUpdateNote}
      />

      {/* Wishlist & Dinner Planner Drawer */}
      <WishlistDrawer
        isOpen={isWishlistOpen}
        entries={wishlist}
        restaurants={allRestaurants}
        partySize={partySize}
        onChangePartySize={setPartySize}
        onClose={() => setIsWishlistOpen(false)}
        onRemove={handleToggleWishlist}
        onUpdateStage={handleUpdateStage}
        onUpdateSession={handleUpdateSession}
        onSelectRestaurant={setActiveRestaurant}
      />

      {/* Submit Custom Restaurant Modal */}
      <SubmitRestaurantModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onSubmit={handleAddRestaurant}
      />

      {/* Subtle Action Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 bg-[#1C1B19] text-[#FAF9F6] px-4 py-2.5 text-xs font-medium shadow-md"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
