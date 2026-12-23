import { useState } from 'react';
import { EditorialCoverTheme, Restaurant } from '../types/restaurant';

interface EditorialMediaCoverProps {
  restaurant: Restaurant;
  aspectClass?: string;
}

const THEME_STYLES: Record<
  EditorialCoverTheme,
  { bg: string; border: string; accent: string; text: string; muted: string }
> = {
  pine: {
    bg: 'bg-[#1B3B2B]',
    border: 'border-[#E6DFC8]/25',
    accent: '#D8C79E',
    text: 'text-[#FAF8F2]',
    muted: 'text-[#D6D1C2]',
  },
  garnet: {
    bg: 'bg-[#5A1D26]',
    border: 'border-[#F2DEC8]/25',
    accent: '#E4C39F',
    text: 'text-[#FAF8F2]',
    muted: 'text-[#E3CDD0]',
  },
  charcoal: {
    bg: 'bg-[#22211E]',
    border: 'border-[#DFD9CC]/20',
    accent: '#D2C5A8',
    text: 'text-[#FAF9F6]',
    muted: 'text-[#C2BEB4]',
  },
  slate: {
    bg: 'bg-[#253137]',
    border: 'border-[#DCE3E6]/20',
    accent: '#C9D6DB',
    text: 'text-[#F8FAF9]',
    muted: 'text-[#B9C5CA]',
  },
  amber: {
    bg: 'bg-[#3D2E22]',
    border: 'border-[#EBDEC9]/25',
    accent: '#E0C39A',
    text: 'text-[#FAF7F2]',
    muted: 'text-[#D7C7B5]',
  },
};

function EmblemSvg({
  emblem,
  stroke,
}: {
  emblem: 'wine' | 'flame' | 'botanical' | 'knife' | 'candle';
  stroke: string;
}) {
  switch (emblem) {
    case 'wine':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path
            d="M17 8h14l-1.5 11.5a5.5 5.5 0 0 1-5.5 4.8 5.5 5.5 0 0 1-5.5-4.8L17 8Z"
            stroke={stroke}
            strokeWidth="1.25"
          />
          <path d="M18.2 16h11.6" stroke={stroke} strokeWidth="1" strokeDasharray="2 2" />
          <path d="M24 24.3V39m-6 0h12" stroke={stroke} strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    case 'flame':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path
            d="M24 9c3.5 5.2 9 9.6 9 16.5a9 9 0 1 1-18 0c0-4.2 2.2-7.5 4.8-10.3.2 2.5 1.5 4 3 4.8-.6-3.8-.3-7.6 1.2-11Z"
            stroke={stroke}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M16 39h16" stroke={stroke} strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    case 'botanical':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M24 39V10" stroke={stroke} strokeWidth="1.25" strokeLinecap="round" />
          <path d="M24 16c-4.5-.5-7.5-3-9-6 3.8 0 7 1.8 9 6Z" stroke={stroke} strokeWidth="1.2" />
          <path d="M24 22c4.8-.5 8-3 9.5-6-3.8 0-7.2 1.8-9.5 6Z" stroke={stroke} strokeWidth="1.2" />
          <path d="M24 29c-5.2-.5-8.5-3.2-10-6.5 4 0 7.6 2 10 6.5Z" stroke={stroke} strokeWidth="1.2" />
          <path d="M24 34c4.5-.5 7.5-2.8 9-5.8-3.5 0-6.8 1.8-9 5.8Z" stroke={stroke} strokeWidth="1.2" />
        </svg>
      );
    case 'knife':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="13" stroke={stroke} strokeWidth="1.15" />
          <circle cx="24" cy="24" r="8.5" stroke={stroke} strokeWidth="0.9" strokeDasharray="2 3" />
          <path d="M15 34 33 14" stroke={stroke} strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    case 'candle':
    default:
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path
            d="M24 9c2 2.6 2.8 4.4 2.8 6a2.8 2.8 0 1 1-5.6 0c0-1.6.8-3.4 2.8-6Z"
            stroke={stroke}
            strokeWidth="1.2"
          />
          <rect x="20.5" y="20" width="7" height="17" rx="1" stroke={stroke} strokeWidth="1.2" />
          <path d="M15 37h18" stroke={stroke} strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
  }
}

export function EditorialMediaCover({
  restaurant,
  aspectClass = 'aspect-[4/3]',
}: EditorialMediaCoverProps) {
  const [imageError, setImageError] = useState(false);

  if (restaurant.imageUrl && !imageError) {
    return (
      <div className={`relative w-full ${aspectClass} overflow-hidden bg-[#ECE9E1]`}>
        <img
          src={restaurant.imageUrl}
          alt={`${restaurant.name} — ${restaurant.neighborhood} ${restaurant.cuisine} 크리스마스 다이닝`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImageError(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const cover = restaurant.editorialCover ?? {
    theme: 'pine' as EditorialCoverTheme,
    emblem: 'candle' as const,
    kicker: `${restaurant.neighborhood} Christmas Table`,
  };
  const palette = THEME_STYLES[cover.theme];

  return (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden ${palette.bg} p-5 flex flex-col justify-between select-none`}
    >
      {/* Subtle architectural hairline inner frame */}
      <div
        className={`h-full w-full border ${palette.border} p-4 flex flex-col justify-between`}
      >
        <div className="flex items-start justify-between gap-3">
          <span className={`text-[11px] tracking-wide ${palette.muted}`}>
            {cover.kicker}
          </span>
          <span className={`font-numeral text-xs tabular-nums ${palette.muted}`}>
            Noël 2026
          </span>
        </div>

        <div className="flex flex-col items-center text-center my-auto py-2">
          <EmblemSvg emblem={cover.emblem} stroke={palette.accent} />
          <p className={`mt-2.5 font-numeral text-xl tracking-wide ${palette.text}`}>
            {restaurant.englishName}
          </p>
          <p className={`mt-1 text-xs line-clamp-1 max-w-[220px] ${palette.muted}`}>
            {restaurant.signatureMenus[0] ?? restaurant.christmasCourse.name}
          </p>
        </div>

        <div className="flex items-center justify-between text-[11px] pt-2 border-t border-white/10">
          <span className={palette.muted}>{restaurant.subArea}</span>
          <span className={`tabular-nums ${palette.text}`}>{restaurant.priceRangeText}</span>
        </div>
      </div>
    </div>
  );
}
