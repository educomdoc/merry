import { useEffect, useState } from 'react';
import { Check, Copy, Minus, Plus, Trash2, X } from 'lucide-react';
import { PlannerStage, Restaurant, WishlistEntry } from '../types/restaurant';

interface WishlistDrawerProps {
  isOpen: boolean;
  entries: WishlistEntry[];
  restaurants: Restaurant[];
  partySize: number;
  onChangePartySize: (size: number) => void;
  onClose: () => void;
  onRemove: (restaurantId: string) => void;
  onUpdateStage: (restaurantId: string, stage: PlannerStage) => void;
  onUpdateSession: (
    restaurantId: string,
    session: WishlistEntry['preferredSession']
  ) => void;
  onSelectRestaurant: (restaurant: Restaurant) => void;
}

const STAGES: PlannerStage[] = ['후보', '예약 시도 예정', '예약 완료'];
const SESSIONS: WishlistEntry['preferredSession'][] = [
  '1부 (17:30)',
  '2부 (20:00)',
  '런치 (12:00)',
];

export function WishlistDrawer({
  isOpen,
  entries,
  restaurants,
  partySize,
  onChangePartySize,
  onClose,
  onRemove,
  onUpdateStage,
  onUpdateSession,
  onSelectRestaurant,
}: WishlistDrawerProps) {
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const matchedItems = entries
    .map((entry) => ({
      entry,
      restaurant: restaurants.find((r) => r.id === entry.restaurantId),
    }))
    .filter((item): item is { entry: WishlistEntry; restaurant: Restaurant } =>
      Boolean(item.restaurant)
    );

  const averageBudget =
    matchedItems.length > 0
      ? Math.round(
          matchedItems.reduce(
            (sum, item) => sum + item.restaurant.christmasCourse.pricePerPerson * partySize,
            0
          ) / matchedItems.length
        )
      : 0;

  const handleCopyShareText = async () => {
    if (matchedItems.length === 0) return;
    const lines = [
      `[분당 크리스마스 맛집 후보 리스트 · ${partySize}인 기준]`,
      '',
      ...matchedItems.map(({ entry, restaurant }, idx) => {
        const total = (restaurant.christmasCourse.pricePerPerson * partySize).toLocaleString();
        const noteLine = entry.note ? `\n   메모: ${entry.note}` : '';
        return `${idx + 1}. ${restaurant.name} (${restaurant.neighborhood} · ${restaurant.cuisine})\n   코스: ${restaurant.christmasCourse.name} / ${partySize}인 예상 ${total}원\n   희망 시간: ${entry.preferredSession} · 진행 상태: ${entry.stage} (${restaurant.bookingChannel})${noteLine}`;
      }),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1B19]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-drawer-title"
      onClick={onClose}
    >
      <div
        className="relative h-full w-full max-w-lg bg-[#FAF9F6] border-l border-[#E6E3DA] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#E6E3DA] bg-white">
          <div>
            <h2 id="wishlist-drawer-title" className="text-xl font-bold text-[#1C1B19]">
              내 크리스마스 후보 플래너
            </h2>
            <p className="mt-0.5 text-xs text-[#5C5952] tabular-nums">
              저장된 분당 맛집 {matchedItems.length}곳
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="플래너 닫기"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#5C5952] hover:bg-[#F3F1EB] hover:text-[#1C1B19] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Party Size & Budget Bar */}
        <div className="px-6 py-4 bg-[#F3F1EB] border-b border-[#E6E3DA] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-[#1C1B19] whitespace-nowrap">방문 인원</span>
            <div className="inline-flex items-center bg-white border border-[#E6E3DA]">
              <button
                type="button"
                onClick={() => onChangePartySize(Math.max(1, partySize - 1))}
                aria-label="인원 감소"
                className="inline-flex h-8 w-8 items-center justify-center text-[#1C1B19] hover:bg-[#F3F1EB] transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-xs font-semibold tabular-nums">
                {partySize}명
              </span>
              <button
                type="button"
                onClick={() => onChangePartySize(Math.min(10, partySize + 1))}
                aria-label="인원 증가"
                className="inline-flex h-8 w-8 items-center justify-center text-[#1C1B19] hover:bg-[#F3F1EB] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="text-right">
            <span className="block text-[11px] text-[#5C5952]">후보 평균 예상 예산</span>
            <span className="text-sm font-bold text-[#1C1B19] tabular-nums">
              {matchedItems.length > 0 ? `${averageBudget.toLocaleString()}원` : '—'}
            </span>
          </div>
        </div>

        {/* Saved List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {matchedItems.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-base font-bold text-[#1C1B19]">아직 담은 크리스마스 맛집이 없습니다</p>
              <p className="text-sm text-[#5C5952] leading-relaxed">
                마음에 드는 분당 레스토랑의 하트를 눌러
                <br />
                인원별 예상 예산과 예약 일정을 비교해 보세요.
              </p>
            </div>
          ) : (
            matchedItems.map(({ entry, restaurant }) => {
              const estimatedTotal = restaurant.christmasCourse.pricePerPerson * partySize;
              return (
                <div
                  key={restaurant.id}
                  className="bg-white border border-[#E6E3DA] p-4 space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectRestaurant(restaurant);
                      }}
                      className="text-left group min-w-0"
                    >
                      <p className="text-xs text-[#5C5952]">
                        {restaurant.neighborhood} · {restaurant.cuisine} · {restaurant.bookingChannel}
                      </p>
                      <h3 className="mt-0.5 text-base font-bold text-[#1C1B19] group-hover:text-[#8A2633] transition-colors">
                        {restaurant.name}
                      </h3>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(restaurant.id)}
                      aria-label={`${restaurant.name} 삭제`}
                      className="inline-flex h-8 w-8 items-center justify-center text-[#858178] hover:text-[#8A2633] hover:bg-[#F3F1EB] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-baseline justify-between text-xs pt-2 border-t border-[#E6E3DA]/70">
                    <span className="text-[#5C5952] truncate pr-2">
                      {restaurant.christmasCourse.name}
                    </span>
                    <span className="font-semibold text-[#1C1B19] tabular-nums whitespace-nowrap shrink-0">
                      {partySize}인 {estimatedTotal.toLocaleString()}원
                    </span>
                  </div>

                  {/* Interactive Stage & Session Controls */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <label
                        htmlFor={`stage-${restaurant.id}`}
                        className="block text-[11px] text-[#858178] mb-1"
                      >
                        예약 진행 상태
                      </label>
                      <select
                        id={`stage-${restaurant.id}`}
                        value={entry.stage}
                        onChange={(e) =>
                          onUpdateStage(restaurant.id, e.target.value as PlannerStage)
                        }
                        className="w-full bg-[#FAF9F6] border border-[#E6E3DA] px-2.5 py-1.5 text-xs text-[#1C1B19] focus:border-[#1B3B2B] focus:outline-none"
                      >
                        {STAGES.map((stage) => (
                          <option key={stage} value={stage}>
                            {stage}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor={`session-${restaurant.id}`}
                        className="block text-[11px] text-[#858178] mb-1"
                      >
                        희망 타임
                      </label>
                      <select
                        id={`session-${restaurant.id}`}
                        value={entry.preferredSession}
                        onChange={(e) =>
                          onUpdateSession(
                            restaurant.id,
                            e.target.value as WishlistEntry['preferredSession']
                          )
                        }
                        className="w-full bg-[#FAF9F6] border border-[#E6E3DA] px-2.5 py-1.5 text-xs text-[#1C1B19] focus:border-[#1B3B2B] focus:outline-none"
                      >
                        {SESSIONS.map((session) => (
                          <option key={session} value={session}>
                            {session}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {entry.note && (
                    <p className="text-xs text-[#5C5952] bg-[#FAF9F6] px-3 py-2">
                      메모: {entry.note}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Share CTA */}
        <div className="px-6 py-4 bg-white border-t border-[#E6E3DA]">
          <button
            type="button"
            disabled={matchedItems.length === 0}
            onClick={handleCopyShareText}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-[#1B3B2B] text-white hover:bg-[#142C20] disabled:bg-[#E6E3DA] disabled:text-[#858178] transition-colors whitespace-nowrap"
          >
            {copiedSummary ? (
              <>
                <Check className="w-4 h-4" />
                후보 리스트가 클립보드에 복사되었습니다
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                동행자에게 보낼 후보 리스트 복사
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
