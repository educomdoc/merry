export type BundangNeighborhood =
  | '정자동'
  | '판교'
  | '백현동'
  | '서현동'
  | '수내동'
  | '미금·구미';

export type CuisineCategory =
  | '스테이크·그릴'
  | '이탈리안·파스타'
  | '프렌치·코스'
  | '오마카세·일식'
  | '와인바·디저트';

export type ReservationStatus = '예약 가능' | '마감 임박' | '대기 예약';

export type BookingChannel = '캐치테이블' | '네이버 예약' | '전화 예약';

export type PlannerStage = '후보' | '예약 시도 예정' | '예약 완료';

export type EditorialCoverTheme = 'pine' | 'garnet' | 'charcoal' | 'slate' | 'amber';

export interface ChristmasCourse {
  name: string;
  pricePerPerson: number;
  sessions: string;
  highlights: string[];
}

export interface Restaurant {
  id: string;
  name: string;
  englishName: string;
  neighborhood: BundangNeighborhood;
  subArea: string;
  cuisine: CuisineCategory;
  summary: string;
  rating: number;
  reviewCount: number;
  pricePerPerson: number;
  priceRangeText: string;
  reservationStatus: ReservationStatus;
  bookingChannel: BookingChannel;
  address: string;
  nearestStation: string;
  parkingInfo: string;
  corkageInfo: string;
  hasPrivateRoom: boolean;
  hasChristmasCourse: boolean;
  occasions: string[];
  signatureMenus: string[];
  christmasCourse: ChristmasCourse;
  editorTip: string;
  imageUrl?: string;
  editorialCover?: {
    theme: EditorialCoverTheme;
    emblem: 'wine' | 'flame' | 'botanical' | 'knife' | 'candle';
    kicker: string;
  };
  isUserSubmitted?: boolean;
}

export interface WishlistEntry {
  restaurantId: string;
  stage: PlannerStage;
  note: string;
  preferredSession: '1부 (17:30)' | '2부 (20:00)' | '런치 (12:00)';
  addedAt: string;
}
