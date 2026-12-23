import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  BookingChannel,
  BundangNeighborhood,
  CuisineCategory,
  EditorialCoverTheme,
  Restaurant,
} from '../types/restaurant';

interface SubmitRestaurantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (restaurant: Restaurant) => void;
}

const NEIGHBORHOODS: BundangNeighborhood[] = [
  '정자동',
  '판교',
  '백현동',
  '서현동',
  '수내동',
  '미금·구미',
];

const CUISINES: CuisineCategory[] = [
  '스테이크·그릴',
  '이탈리안·파스타',
  '프렌치·코스',
  '오마카세·일식',
  '와인바·디저트',
];

const COVER_THEMES: EditorialCoverTheme[] = ['pine', 'garnet', 'charcoal', 'slate', 'amber'];

export function SubmitRestaurantModal({
  isOpen,
  onClose,
  onSubmit,
}: SubmitRestaurantModalProps) {
  const [name, setName] = useState('');
  const [neighborhood, setNeighborhood] = useState<BundangNeighborhood>('정자동');
  const [cuisine, setCuisine] = useState<CuisineCategory>('이탈리안·파스타');
  const [priceText, setPriceText] = useState('90000');
  const [courseName, setCourseName] = useState('');
  const [summary, setSummary] = useState('');
  const [address, setAddress] = useState('');
  const [bookingChannel, setBookingChannel] = useState<BookingChannel>('캐치테이블');
  const [hasPrivateRoom, setHasPrivateRoom] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedPrice = Number(priceText.replace(/[^0-9]/g, ''));

    if (!trimmedName) {
      setErrorMessage('식당 이름을 입력해 주세요.');
      return;
    }
    if (!parsedPrice || parsedPrice < 10000) {
      setErrorMessage('1인 예상 예산을 10,000원 이상으로 입력해 주세요.');
      return;
    }

    const themeIndex = trimmedName.length % COVER_THEMES.length;
    const newRestaurant: Restaurant = {
      id: `user-${Date.now()}`,
      name: trimmedName,
      englishName: `${neighborhood} Selection`,
      neighborhood,
      subArea: `${neighborhood} 나만의 추천`,
      cuisine,
      summary:
        summary.trim() ||
        `${neighborhood}에서 연말·크리스마스 분위기로 추천하는 나만의 다이닝 스팟`,
      rating: 4.8,
      reviewCount: 1,
      pricePerPerson: parsedPrice,
      priceRangeText: `1인 ${parsedPrice.toLocaleString()}원`,
      reservationStatus: '예약 가능',
      bookingChannel,
      address: address.trim() || `경기 성남시 분당구 ${neighborhood}`,
      nearestStation: `${neighborhood} 인근`,
      parkingInfo: '방문 전 매장 주차 확인 권장',
      corkageInfo: '매장 문의',
      hasPrivateRoom,
      hasChristmasCourse: Boolean(courseName.trim()),
      occasions: ['내 추천 맛집', '연인 데이트'],
      signatureMenus: [courseName.trim() || '크리스마스 시즌 추천 메뉴'],
      christmasCourse: {
        name: courseName.trim() || '크리스마스 추천 다이닝',
        pricePerPerson: parsedPrice,
        sessions: '12/24–25 · 예약 시간 매장 확인',
        highlights: [
          courseName.trim() || '직접 제보한 분당 크리스마스 추천 메뉴',
          summary.trim() || '연말 분위기와 식사 퀄리티가 검증된 공간',
        ],
      },
      editorTip: '직접 추가한 분당 크리스마스 맛집입니다. 상세 메모를 남겨 일정을 관리해 보세요.',
      editorialCover: {
        theme: COVER_THEMES[themeIndex],
        emblem: cuisine === '와인바·디저트' ? 'wine' : cuisine === '스테이크·그릴' ? 'flame' : 'candle',
        kicker: `My ${neighborhood} Pick`,
      },
      isUserSubmitted: true,
    };

    onSubmit(newRestaurant);
    setName('');
    setCourseName('');
    setSummary('');
    setAddress('');
    setPriceText('90000');
    setHasPrivateRoom(false);
    setErrorMessage('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1B19]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-restaurant-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FAF9F6] border border-[#E6E3DA] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-5 bg-white border-b border-[#E6E3DA]">
          <div>
            <h2 id="submit-restaurant-title" className="text-xl font-bold text-[#1C1B19]">
              분당 크리스마스 맛집 제보
            </h2>
            <p className="mt-0.5 text-xs text-[#5C5952]">
              알고 있는 분당의 숨은 연말 맛집을 내 리스트에 바로 추가합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="제보 창 닫기"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#5C5952] hover:bg-[#F3F1EB] hover:text-[#1C1B19] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMessage && (
            <p className="text-xs font-medium text-[#8A2633] bg-[#8A2633]/8 px-3.5 py-2.5">
              {errorMessage}
            </p>
          )}

          <div>
            <label htmlFor="sub-name" className="block text-xs font-medium text-[#1C1B19] mb-1.5">
              식당 이름 *
            </label>
            <input
              id="sub-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 비스트로 정자"
              className="w-full bg-white border border-[#E6E3DA] px-3.5 py-2.5 text-sm text-[#1C1B19] placeholder:text-[#858178] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sub-neighborhood"
                className="block text-xs font-medium text-[#1C1B19] mb-1.5"
              >
                분당 동네
              </label>
              <select
                id="sub-neighborhood"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value as BundangNeighborhood)}
                className="w-full bg-white border border-[#E6E3DA] px-3 py-2.5 text-sm text-[#1C1B19] focus:border-[#1B3B2B] focus:outline-none"
              >
                {NEIGHBORHOODS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sub-cuisine"
                className="block text-xs font-medium text-[#1C1B19] mb-1.5"
              >
                음식 장르
              </label>
              <select
                id="sub-cuisine"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value as CuisineCategory)}
                className="w-full bg-white border border-[#E6E3DA] px-3 py-2.5 text-sm text-[#1C1B19] focus:border-[#1B3B2B] focus:outline-none"
              >
                {CUISINES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sub-price"
                className="block text-xs font-medium text-[#1C1B19] mb-1.5"
              >
                1인 예상 예산 (원) *
              </label>
              <input
                id="sub-price"
                type="number"
                min={10000}
                step={5000}
                value={priceText}
                onChange={(e) => setPriceText(e.target.value)}
                className="w-full bg-white border border-[#E6E3DA] px-3.5 py-2.5 text-sm tabular-nums text-[#1C1B19] focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="sub-channel"
                className="block text-xs font-medium text-[#1C1B19] mb-1.5"
              >
                주요 예약 방식
              </label>
              <select
                id="sub-channel"
                value={bookingChannel}
                onChange={(e) => setBookingChannel(e.target.value as BookingChannel)}
                className="w-full bg-white border border-[#E6E3DA] px-3 py-2.5 text-sm text-[#1C1B19] focus:border-[#1B3B2B] focus:outline-none"
              >
                <option value="캐치테이블">캐치테이블</option>
                <option value="네이버 예약">네이버 예약</option>
                <option value="전화 예약">전화 예약</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="sub-course" className="block text-xs font-medium text-[#1C1B19] mb-1.5">
              대표 크리스마스 코스 / 추천 메뉴
            </label>
            <input
              id="sub-course"
              type="text"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              placeholder="예: 한우 안심 스테이크 & 트러플 파스타 세트"
              className="w-full bg-white border border-[#E6E3DA] px-3.5 py-2.5 text-sm text-[#1C1B19] placeholder:text-[#858178] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="sub-address" className="block text-xs font-medium text-[#1C1B19] mb-1.5">
              위치 / 도로명 주소 (선택)
            </label>
            <input
              id="sub-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="예: 경기 성남시 분당구 정자일로..."
              className="w-full bg-white border border-[#E6E3DA] px-3.5 py-2.5 text-sm text-[#1C1B19] placeholder:text-[#858178] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="sub-summary" className="block text-xs font-medium text-[#1C1B19] mb-1.5">
              한줄 추천 이유
            </label>
            <textarea
              id="sub-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="분위기, 창가 좌석, 추천 와인 등 기억해 둘 포인트를 적어주세요."
              className="w-full bg-white border border-[#E6E3DA] px-3.5 py-2.5 text-sm text-[#1C1B19] placeholder:text-[#858178] focus:border-[#1B3B2B] focus:outline-none resize-none"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-[#1C1B19] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={hasPrivateRoom}
              onChange={(e) => setHasPrivateRoom(e.target.checked)}
              className="h-4 w-4 accent-[#1B3B2B]"
            />
            <span>프라이빗 룸 보유</span>
          </label>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E6E3DA]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-[#5C5952] hover:text-[#1C1B19] transition-colors whitespace-nowrap"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium bg-[#1B3B2B] text-white hover:bg-[#142C20] transition-colors whitespace-nowrap"
            >
              리스트에 추가
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
