import { Bell, Check, Clock, Heart } from 'lucide-react';
import { ReservationStatus, Restaurant } from '../types/restaurant';
import { EditorialMediaCover } from './EditorialMediaCover';

interface RestaurantCardProps {
  restaurant: Restaurant;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onSelect: (restaurant: Restaurant) => void;
}

function ReservationStatusText({ status }: { status: ReservationStatus }) {
  if (status === '예약 가능') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1B3B2B] whitespace-nowrap shrink-0">
        <Check className="w-3.5 h-3.5" aria-hidden="true" />
        예약 가능
      </span>
    );
  }
  if (status === '마감 임박') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8A2633] whitespace-nowrap shrink-0">
        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
        마감 임박
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6B5B45] whitespace-nowrap shrink-0">
      <Bell className="w-3.5 h-3.5" aria-hidden="true" />
      대기 예약
    </span>
  );
}

export function RestaurantCard({
  restaurant,
  isWishlisted,
  onToggleWishlist,
  onSelect,
}: RestaurantCardProps) {
  return (
    <article className="group flex flex-col bg-white border border-[#E6E3DA] transition-transform duration-200 ease-out hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onSelect(restaurant)}
        className="block w-full text-left focus-visible:outline-none"
        aria-label={`${restaurant.name} 상세 정보 보기`}
      >
        <EditorialMediaCover restaurant={restaurant} />
      </button>

      <div className="flex flex-1 flex-col p-5">
        {/* Unboxed metadata kicker — zero-pill discipline */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#5C5952]">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="font-medium text-[#1C1B19]">{restaurant.neighborhood}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{restaurant.cuisine}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[#1C1B19]">평점 {restaurant.rating.toFixed(1)}</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(restaurant.id);
            }}
            aria-label={isWishlisted ? `${restaurant.name} 찜 해제` : `${restaurant.name} 찜하기`}
            aria-pressed={isWishlisted}
            className={`-mr-2 -my-1.5 inline-flex h-10 w-10 items-center justify-center rounded-md transition-colors duration-150 shrink-0 ${
              isWishlisted
                ? 'text-[#8A2633] hover:bg-[#8A2633]/8'
                : 'text-[#858178] hover:text-[#1C1B19] hover:bg-[#F3F1EB]'
            }`}
          >
            <Heart
              className="w-4 h-4"
              fill={isWishlisted ? 'currentColor' : 'none'}
              strokeWidth={1.8}
            />
          </button>
        </div>

        {/* Title & Summary */}
        <button
          type="button"
          onClick={() => onSelect(restaurant)}
          className="mt-1.5 text-left group/title focus-visible:outline-none"
        >
          <h3 className="text-lg font-bold text-[#1C1B19] leading-snug group-hover/title:text-[#8A2633] transition-colors">
            {restaurant.name}
          </h3>
          <p className="mt-1.5 text-sm text-[#5C5952] leading-relaxed line-clamp-2">
            {restaurant.summary}
          </p>
        </button>

        {/* Quiet unboxed Christmas details */}
        <div className="mt-4 pt-3.5 border-t border-[#E6E3DA]/80 flex items-center justify-between gap-3 text-xs">
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] text-[#858178] truncate">
              {restaurant.hasChristmasCourse ? restaurant.christmasCourse.name : '단품·와인 자유 선택'}
            </span>
            <span className="mt-0.5 text-sm font-semibold text-[#1C1B19] tabular-nums">
              {restaurant.priceRangeText}
            </span>
          </div>

          <div className="flex flex-col items-end shrink-0 gap-0.5">
            <ReservationStatusText status={restaurant.reservationStatus} />
            <span className="text-[11px] text-[#858178] whitespace-nowrap">
              {restaurant.bookingChannel}
              {restaurant.hasPrivateRoom ? ' · 룸 보유' : ''}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
