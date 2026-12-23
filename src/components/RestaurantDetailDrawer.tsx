import { useEffect, useState } from 'react';
import {
  Bell,
  Car,
  Check,
  Clock,
  Copy,
  DoorClosed,
  Heart,
  MapPin,
  Train,
  Wine,
  X,
} from 'lucide-react';
import { Restaurant, WishlistEntry } from '../types/restaurant';
import { EditorialMediaCover } from './EditorialMediaCover';

interface RestaurantDetailDrawerProps {
  restaurant: Restaurant | null;
  wishlistEntry?: WishlistEntry;
  onClose: () => void;
  onToggleWishlist: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
}

export function RestaurantDetailDrawer({
  restaurant,
  wishlistEntry,
  onClose,
  onToggleWishlist,
  onUpdateNote,
}: RestaurantDetailDrawerProps) {
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [draftNote, setDraftNote] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  useEffect(() => {
    setDraftNote(wishlistEntry?.note ?? '');
    setCopiedAddress(false);
    setNoteSaved(false);
  }, [restaurant?.id, wishlistEntry?.note]);

  useEffect(() => {
    if (!restaurant) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [restaurant, onClose]);

  if (!restaurant) return null;

  const isWishlisted = Boolean(wishlistEntry);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(restaurant.address);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      setCopiedAddress(false);
    }
  };

  const handleSaveNote = () => {
    onUpdateNote(restaurant.id, draftNote.trim());
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1B19]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-restaurant-title"
      onClick={onClose}
    >
      <div
        className="relative h-full w-full max-w-xl bg-[#FAF9F6] border-l border-[#E6E3DA] overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Top Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-[#FAF9F6]/95 backdrop-blur-sm px-6 py-4 border-b border-[#E6E3DA]">
          <div className="flex items-center gap-2 text-xs text-[#5C5952] min-w-0 truncate">
            <span className="font-medium text-[#1C1B19]">{restaurant.neighborhood}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{restaurant.subArea}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="상세 창 닫기"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#5C5952] hover:bg-[#F3F1EB] hover:text-[#1C1B19] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-7 flex-1">
          <div className="border border-[#E6E3DA] overflow-hidden">
            <EditorialMediaCover restaurant={restaurant} aspectClass="aspect-[16/10]" />
          </div>

          {/* Title & Metadata */}
          <div>
            <div className="flex items-center gap-2 text-xs text-[#5C5952]">
              <span>{restaurant.cuisine}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[#1C1B19] font-medium">
                평점 {restaurant.rating.toFixed(1)} ({restaurant.reviewCount}개 리뷰)
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  restaurant.reservationStatus === '마감 임박'
                    ? 'text-[#8A2633] font-medium'
                    : restaurant.reservationStatus === '예약 가능'
                    ? 'text-[#1B3B2B] font-medium'
                    : 'text-[#6B5B45] font-medium'
                }
              >
                {restaurant.reservationStatus}
              </span>
            </div>

            <h2
              id="drawer-restaurant-title"
              className="mt-2 text-2xl sm:text-3xl font-bold text-[#1C1B19] leading-tight"
            >
              {restaurant.name}
            </h2>
            <p className="mt-0.5 font-numeral text-sm text-[#858178]">
              {restaurant.englishName}
            </p>
            <p className="mt-3 text-sm text-[#5C5952] leading-relaxed">{restaurant.summary}</p>
          </div>

          {/* Christmas Special Course Section */}
          <section className="pt-6 border-t border-[#E6E3DA]">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="text-xs text-[#8A2633] font-medium">크리스마스 시즌 구성</p>
                <h3 className="mt-1 text-lg font-bold text-[#1C1B19]">
                  {restaurant.christmasCourse.name}
                </h3>
              </div>
              <p className="text-base font-semibold text-[#1C1B19] tabular-nums whitespace-nowrap shrink-0">
                1인 {restaurant.christmasCourse.pricePerPerson.toLocaleString()}원
              </p>
            </div>

            <p className="mt-2 text-xs text-[#5C5952] tabular-nums">
              운영 시간 · {restaurant.christmasCourse.sessions}
            </p>

            <ul className="mt-4 space-y-2 text-sm text-[#1C1B19]">
              {restaurant.christmasCourse.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="font-numeral text-xs text-[#858178] tabular-nums mt-0.5 shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Practical Logistics */}
          <section className="pt-6 border-t border-[#E6E3DA] space-y-3.5 text-sm">
            <h3 className="text-base font-bold text-[#1C1B19]">방문 및 예약 안내</h3>

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 text-[#5C5952]">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#1B3B2B]" aria-hidden="true" />
                <div>
                  <p className="text-[#1C1B19]">{restaurant.address}</p>
                  <p className="text-xs text-[#858178] mt-0.5 flex items-center gap-1.5">
                    <Train className="w-3.5 h-3.5" aria-hidden="true" />
                    {restaurant.nearestStation}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E6E3DA] bg-white text-[#1C1B19] hover:bg-[#F3F1EB] transition-colors whitespace-nowrap shrink-0"
              >
                {copiedAddress ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#1B3B2B]" />
                    복사됨
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    주소 복사
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
              <div className="flex items-start gap-2 text-[#5C5952]">
                <Car className="w-4 h-4 shrink-0 text-[#858178] mt-0.5" aria-hidden="true" />
                <div>
                  <span className="block text-[#858178]">주차 안내</span>
                  <span className="text-[#1C1B19]">{restaurant.parkingInfo}</span>
                </div>
              </div>
              <div className="flex items-start gap-2 text-[#5C5952]">
                <Wine className="w-4 h-4 shrink-0 text-[#858178] mt-0.5" aria-hidden="true" />
                <div>
                  <span className="block text-[#858178]">콜키지 정책</span>
                  <span className="text-[#1C1B19]">{restaurant.corkageInfo}</span>
                </div>
              </div>
              <div className="flex items-start gap-2 text-[#5C5952]">
                <DoorClosed className="w-4 h-4 shrink-0 text-[#858178] mt-0.5" aria-hidden="true" />
                <div>
                  <span className="block text-[#858178]">프라이빗 룸</span>
                  <span className="text-[#1C1B19]">
                    {restaurant.hasPrivateRoom ? '단독 룸 예약 가능' : '홀·바 좌석 운영'}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2 text-[#5C5952]">
                {restaurant.reservationStatus === '대기 예약' ? (
                  <Bell className="w-4 h-4 shrink-0 text-[#858178] mt-0.5" aria-hidden="true" />
                ) : (
                  <Clock className="w-4 h-4 shrink-0 text-[#858178] mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <span className="block text-[#858178]">예약 채널</span>
                  <span className="text-[#1C1B19]">
                    {restaurant.bookingChannel} · {restaurant.reservationStatus}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Local Editor Tip */}
          <section className="bg-[#F3F1EB] p-4 space-y-1">
            <p className="text-xs font-medium text-[#1B3B2B]">분당 로컬 에디터 팁</p>
            <p className="text-sm text-[#1C1B19] leading-relaxed">{restaurant.editorTip}</p>
          </section>

          {/* Personal Note */}
          <section className="pt-6 border-t border-[#E6E3DA] space-y-2.5">
            <div className="flex items-center justify-between">
              <label htmlFor="personal-dining-note" className="text-sm font-bold text-[#1C1B19]">
                내 예약 메모
              </label>
              {noteSaved && (
                <span className="text-xs text-[#1B3B2B] font-medium">메모가 저장되었습니다</span>
              )}
            </div>
            <textarea
              id="personal-dining-note"
              rows={2}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="예: 12/24 저녁 2부 창가석 요청하기, 와인 1병 콜키지 준비"
              className="w-full bg-white border border-[#E6E3DA] px-3.5 py-2.5 text-sm text-[#1C1B19] placeholder:text-[#858178] focus:border-[#1B3B2B] focus:outline-none resize-none"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveNote}
                className="px-4 py-2 text-xs font-medium bg-[#F3F1EB] text-[#1C1B19] hover:bg-[#E6E3DA] transition-colors whitespace-nowrap"
              >
                메모 저장 (찜 목록 자동 반영)
              </button>
            </div>
          </section>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="sticky bottom-0 bg-white border-t border-[#E6E3DA] px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-[#858178]">대표 크리스마스 코스</p>
            <p className="text-base font-bold text-[#1C1B19] tabular-nums">
              1인 {restaurant.christmasCourse.pricePerPerson.toLocaleString()}원
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleWishlist(restaurant.id)}
            className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              isWishlisted
                ? 'bg-[#8A2633] text-white hover:bg-[#701D28]'
                : 'bg-[#1B3B2B] text-white hover:bg-[#142C20]'
            }`}
          >
            <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
            {isWishlisted ? '크리스마스 후보에 담김' : '크리스마스 후보 담기'}
          </button>
        </div>
      </div>
    </div>
  );
}
