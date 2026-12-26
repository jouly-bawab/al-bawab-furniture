export type Locale = 'ar' | 'en';

export type OrderStatus = 'NEW' | 'CONFIRMED' | 'PREPARING' | 'SHIPPED' | 'COMPLETED' | 'CANCELLED';
export type AppointmentStatus = 'NEW' | 'CONFIRMED' | 'RESCHEDULED' | 'COMPLETED' | 'CANCELLED';
export type CustomRequestStatus = 'NEW' | 'REVIEWING' | 'QUOTED' | 'IN_PRODUCTION' | 'COMPLETED' | 'CANCELLED';
export type VisitType = 'WORKSHOP_VISIT' | 'HOME_MEASUREMENT';

export type ButtonTarget = 'shop' | 'custom-request' | 'appointments' | 'contact' | 'about';

export type PageRoute =
  | { page: 'home' }
  | { page: 'shop'; categorySlug?: string }
  | { page: 'product'; productId: string }
  | { page: 'checkout' }
  | { page: 'order-confirmation'; orderNumber: string; phone: string; total: number }
  | { page: 'track'; orderNumber?: string; phone?: string }
  | { page: 'custom-request' }
  | { page: 'appointments' }
  | { page: 'wishlist' }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'faq' }
  | { page: 'privacy' }
  | { page: 'terms' }
  | { page: 'admin' };

export interface StatusHistoryEntry {
  status: OrderStatus;
  at: string;
  noteAr: string;
  noteEn: string;
}

export interface Category {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  imageUrl: string;
  artworkKey: string;
  sortOrder: number;
  isActive: boolean;
  isDemo: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  sku: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  price: number;
  compareAtPrice: number;
  categoryId: string;
  categoryNameAr: string;
  categoryNameEn: string;
  images: string[];
  artworkKey: string;
  colors: string[];
  materialsAr: string;
  materialsEn: string;
  dimensions: string;
  leadTimeAr: string;
  leadTimeEn: string;
  stock: number;
  isFeatured: boolean;
  isActive: boolean;
  isDemo: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomerRecord {
  id: string;
  uid: string;
  fullName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  lastOrderNumber: string;
  ordersCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  trackingId: string;
  customerId: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  notes: string;
  paymentMethod: 'COD';
  status: OrderStatus;
  subtotal: number;
  deliveryFee: number;
  total: number;
  currency: 'JOD';
  itemCount: number;
  statusHistory: StatusHistoryEntry[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItemRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  productId: string;
  sku: string;
  productNameAr: string;
  productNameEn: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  selectedColor: string;
  dimensions: string;
  imageUrl: string;
  artworkKey: string;
  isDemo: boolean;
  createdAt?: unknown;
}

export interface OrderTrackingRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  city: string;
  itemCount: number;
  total: number;
  currency: 'JOD';
  statusHistory: StatusHistoryEntry[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AppointmentRecord {
  id: string;
  referenceCode: string;
  visitType: VisitType;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
  status: AppointmentStatus;
  internalNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomRequestRecord {
  id: string;
  referenceCode: string;
  customerName: string;
  phone: string;
  city: string;
  furnitureType: string;
  description: string;
  dimensions: string;
  budgetRange: string;
  referenceImageUrl: string;
  status: CustomRequestStatus;
  estimatedQuote: number;
  internalNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  displayName: string;
  role: 'SUPER_ADMIN' | 'ADMIN';
  addedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreSettings {
  storeNameAr: string;
  storeNameEn: string;
  phone: string;
  whatsapp: string;
  email: string;
  addressAr: string;
  addressEn: string;
  hoursAr: string;
  hoursEn: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  deliveryNoteAr: string;
  deliveryNoteEn: string;
  heroTitleAr: string;
  heroTitleEn: string;
  heroSubtitleAr: string;
  heroSubtitleEn: string;
  establishedYear?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  footerNoteAr?: string;
  footerNoteEn?: string;
  updatedAt?: unknown;
}

export interface HomepageContent {
  heroTitleAr: string;
  heroTitleEn: string;
  heroSubtitleAr: string;
  heroSubtitleEn: string;
  heroImageUrl: string;
  heroPrimaryBtnAr: string;
  heroPrimaryBtnEn: string;
  heroPrimaryTarget: ButtonTarget;
  heroSecondaryBtnAr: string;
  heroSecondaryBtnEn: string;
  heroSecondaryTarget: ButtonTarget;
  customSectionEyebrowAr: string;
  customSectionEyebrowEn: string;
  customSectionTitleAr: string;
  customSectionTitleEn: string;
  customSectionDescAr: string;
  customSectionDescEn: string;
  customSectionImageUrl: string;
  readySectionEyebrowAr: string;
  readySectionEyebrowEn: string;
  readySectionTitleAr: string;
  readySectionTitleEn: string;
  readySectionDescAr: string;
  readySectionDescEn: string;
  promoBannerEnabled: boolean;
  promoBannerTitleAr: string;
  promoBannerTitleEn: string;
  promoBannerDescAr: string;
  promoBannerDescEn: string;
  promoBannerImageUrl: string;
  promoBannerBtnAr: string;
  promoBannerBtnEn: string;
  promoBannerTarget: ButtonTarget;
  aboutEyebrowAr: string;
  aboutEyebrowEn: string;
  aboutTitleAr: string;
  aboutTitleEn: string;
  aboutDescAr: string;
  aboutDescEn: string;
  aboutImageUrl: string;
  qualityEyebrowAr?: string;
  qualityEyebrowEn?: string;
  qualityTitleAr?: string;
  qualityTitleEn?: string;
  qualityDescAr?: string;
  qualityDescEn?: string;
  qualityImageUrl?: string;
  contactStripTitleAr: string;
  contactStripTitleEn: string;
  contactStripDescAr: string;
  contactStripDescEn: string;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  sku: string;
  nameAr: string;
  nameEn: string;
  unitPrice: number;
  quantity: number;
  selectedColor: string;
  dimensions: string;
  imageUrl: string;
  artworkKey: string;
  isDemo: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}
