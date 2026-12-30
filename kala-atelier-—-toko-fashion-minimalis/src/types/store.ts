export interface ProductColor {
  name: string;
  hex: string;
  image?: string;
}

export interface ProductVariant {
  color: string;
  size: string;
  stock: number;
}

export interface GalleryImage {
  src: string;
  alt: string;
  focalPoint?: string;
  scale?: number;
}

export type GarmentPlateStyle = "tee" | "mandarin-shirt" | "trouser";

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  collections: string[];
  price: number;
  compareAtPrice: number | null;
  label: string;
  isNew: boolean;
  isBestSeller: boolean;
  popularity: number;
  createdAt: string;
  description: string;
  material: string;
  care: string;
  sizeGuideType: "tops" | "bottoms";
  image: string | null;
  plateStyle?: GarmentPlateStyle;
  gallery: GalleryImage[];
  colors: ProductColor[];
  sizes: string[];
  variants: ProductVariant[];
}

export interface CartItem {
  key: string;
  productId: string;
  sku: string;
  name: string;
  category: string;
  color: string;
  colorHex: string;
  size: string;
  unitPrice: number;
  compareAtPrice: number | null;
  quantity: number;
  image: string | null;
  plateStyle?: GarmentPlateStyle | null;
}

export type SortOption = "featured" | "price_asc" | "price_desc" | "newest" | "popular";

export interface CatalogFilters {
  category: string;
  search: string;
  size: string;
  color: string;
  minPrice: string;
  maxPrice: string;
  inStockOnly: boolean;
  saleOnly: boolean;
  sort: SortOption;
}

export interface CheckoutForm {
  fullName: string;
  phone: string;
  address: string;
  note: string;
}

export interface CheckoutErrors {
  fullName?: string;
  phone?: string;
  address?: string;
}

export interface RecommendedProductCard {
  id: string;
  name: string;
  category: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  plateStyle: GarmentPlateStyle | null;
  totalStock: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  recommendations?: RecommendedProductCard[];
  isError?: boolean;
}
