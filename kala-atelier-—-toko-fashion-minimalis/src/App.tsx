import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Instagram,
  Mail,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { APP_CONFIG } from "../shared/appConfig.js";
import type { CartItem, CatalogFilters, Product, SortOption } from "./types/store";
import {
  addCartItem,
  buildWhatsAppUrl,
  calculateCartSummary,
  filterAndSortProducts,
  formatRupiah,
  removeCartItem,
  updateCartItemQuantity,
  updateCartItemVariant,
} from "./utils/storeLogic";
import { Header } from "./components/Header";
import { BrandMark } from "./components/BrandMark";
import { ProductCard } from "./components/ProductCard";
import { ProductMedia } from "./components/ProductMedia";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { SizeGuideModal } from "./components/SizeGuideModal";
import { CartDrawer } from "./components/CartDrawer";
import { WishlistDrawer } from "./components/WishlistDrawer";
import { AiAssistantWidget } from "./components/AiAssistantWidget";

const CART_STORAGE_KEY = "kala_atelier_cart_v1";
const WISHLIST_STORAGE_KEY = "kala_atelier_wishlist_v1";

const DEFAULT_FILTERS: CatalogFilters = {
  category: "Semua",
  search: "",
  size: "",
  color: "",
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
  saleOnly: false,
  sort: "featured",
};

const ALL_PRODUCTS = APP_CONFIG.products as Product[];

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [showAnnouncement, setShowAnnouncement] = useState(
    Boolean(APP_CONFIG.announcement?.enabled)
  );
  const [filters, setFilters] = useState<CatalogFilters>(DEFAULT_FILTERS);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() =>
    typeof window !== "undefined" ? loadStoredJson<CartItem[]>(CART_STORAGE_KEY, []) : []
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    typeof window !== "undefined"
      ? loadStoredJson<string[]>(WISHLIST_STORAGE_KEY, [])
      : []
  );
  const [cartError, setCartError] = useState<string | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedInitialColor, setSelectedInitialColor] = useState<string | undefined>(
    undefined
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [sizeGuideState, setSizeGuideState] = useState<{
    open: boolean;
    tab: "tops" | "bottoms";
  }>({ open: false, tab: "tops" });
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const cartSummary = useMemo(() => calculateCartSummary(cart), [cart]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(ALL_PRODUCTS, filters),
    [filters]
  );

  const lookbookProducts = useMemo(
    () =>
      (APP_CONFIG.shopTheLook?.productIds || [])
        .map((id) => ALL_PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    []
  );

  const allSizes = useMemo(() => {
    const set = new Set<string>();
    for (const p of ALL_PRODUCTS) {
      for (const s of p.sizes) set.add(s);
    }
    const order = ["XS", "S", "M", "L", "XL", "XXL"];
    return [...set].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }, []);

  const allColors = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of ALL_PRODUCTS) {
      for (const c of p.colors) {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      }
    }
    return [...map.entries()].map(([name, hex]) => ({ name, hex }));
  }, []);

  const wishlistedProducts = useMemo(
    () => ALL_PRODUCTS.filter((p) => wishlistIds.includes(p.id)),
    [wishlistIds]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category !== "Semua") count += 1;
    if (filters.search.trim()) count += 1;
    if (filters.size) count += 1;
    if (filters.color) count += 1;
    if (filters.minPrice.trim()) count += 1;
    if (filters.maxPrice.trim()) count += 1;
    if (filters.inStockOnly) count += 1;
    if (filters.saleOnly) count += 1;
    return count;
  }, [filters]);

  const navigateToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleOpenSearch = () => {
    navigateToSection("koleksi");
    window.setTimeout(() => searchInputRef.current?.focus(), 350);
  };

  const handleSelectCategory = (category: string) => {
    setFilters((prev) => ({ ...prev, category }));
    navigateToSection("koleksi");
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? "Dihapus dari wishlist" : "Disimpan ke wishlist");
      return next;
    });
  };

  const handleOpenProduct = (product: Product, preferredColor?: string) => {
    setSelectedProduct(product);
    setSelectedInitialColor(preferredColor);
  };

  const handleAddToCart = (
    product: Product,
    color: string,
    size: string,
    quantity: number
  ) => {
    const res = addCartItem(cart, product, color, size, quantity);
    if (res.error) {
      return { ok: false, error: res.error };
    }
    setCart(res.cart);
    setCartError(null);
    showToast(`${product.name} (${color}, ${size}) ditambahkan ke keranjang`);
    return { ok: true };
  };

  const handleBuyNow = (
    product: Product,
    color: string,
    size: string,
    quantity: number
  ) => {
    const res = addCartItem(cart, product, color, size, quantity);
    if (res.error) {
      return { ok: false, error: res.error };
    }
    setCart(res.cart);
    setCartError(null);
    setSelectedProduct(null);
    setIsCartOpen(true);
    return { ok: true };
  };

  const handleUpdateCartQty = (key: string, nextQty: number) => {
    const res = updateCartItemQuantity(cart, key, nextQty, ALL_PRODUCTS);
    if (res.error) {
      setCartError(res.error);
      return;
    }
    setCartError(null);
    setCart(res.cart);
  };

  const handleUpdateCartVariant = (oldKey: string, newColor: string, newSize: string) => {
    const res = updateCartItemVariant(cart, oldKey, newColor, newSize, ALL_PRODUCTS);
    if (res.error) {
      setCartError(res.error);
      return;
    }
    setCartError(null);
    setCart(res.cart);
  };

  const handleRemoveCartItem = (key: string) => {
    setCartError(null);
    setCart((prev) => removeCartItem(prev, key));
  };

  const whatsappDirectUrl = buildWhatsAppUrl(
    APP_CONFIG.contact.whatsapp,
    `Halo ${APP_CONFIG.brandName}, saya ingin berkonsultasi mengenai koleksi dan ukuran produk.`
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#15221E]">
      <Header
        brandName={APP_CONFIG.brandName}
        announcementText={APP_CONFIG.announcement?.text}
        showAnnouncement={showAnnouncement}
        onDismissAnnouncement={() => setShowAnnouncement(false)}
        cartCount={cartSummary.totalItems}
        wishlistCount={wishlistIds.length}
        onOpenSearch={handleOpenSearch}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateSection={navigateToSection}
      />

      <main>
        {/* HERO SECTION */}
        <section id="beranda" className="relative overflow-hidden bg-[#E6EDE9]">
          <div className="relative mx-auto max-w-[1440px]">
            {/* Mobile clean photo top (zero text overlap over model) */}
            <div className="relative h-[320px] w-full overflow-hidden sm:h-[380px] md:hidden">
              <img
                src={APP_CONFIG.hero.image}
                alt={APP_CONFIG.hero.imageAlt}
                loading="eager"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-[70%_18%]"
              />
            </div>

            {/* Desktop full-bleed background campaign photo */}
            <img
              src={APP_CONFIG.hero.image}
              alt={APP_CONFIG.hero.imageAlt}
              loading="eager"
              referrerPolicy="no-referrer"
              className="hidden md:block md:absolute md:inset-0 md:h-full md:w-full md:object-cover md:object-right"
            />
            <div
              className="hidden md:block md:absolute md:inset-0 md:bg-gradient-to-r md:from-[#FAF7F2]/92 md:via-[#FAF7F2]/55 md:to-transparent"
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col justify-center bg-[#FAF7F2] px-5 py-9 sm:px-8 md:min-h-[590px] md:max-w-2xl md:bg-transparent md:py-16 lg:min-h-[650px] lg:px-14">
              <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.12em] text-[#B94A27] uppercase sm:text-[12px]">
                <span className="inline-block h-[2px] w-6 bg-[#B94A27]" aria-hidden="true" />
                <span>{APP_CONFIG.hero.eyebrow}</span>
              </p>

              <h1
                className="mt-3 max-w-2xl font-serif text-[clamp(2.3rem,4.3vw,3.9rem)] font-semibold leading-[1.06] tracking-[-0.015em] text-[#16362E] md:mt-4"
                style={{ textWrap: "balance" }}
              >
                <span className="block">{APP_CONFIG.hero.headline}</span>
                {APP_CONFIG.hero.headlineItalic && (
                  <span className="block italic font-medium text-[#B94A27]">
                    {APP_CONFIG.hero.headlineItalic}
                  </span>
                )}
              </h1>

              <p className="mt-4 max-w-md text-[14px] leading-relaxed text-[#394A44] sm:text-[15px] md:mt-5 md:text-[16px]">
                {APP_CONFIG.hero.subheadline}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3 md:mt-8 md:gap-3.5">
                <button
                  type="button"
                  onClick={() => navigateToSection("koleksi")}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#B94A27] px-6 text-[13px] font-semibold text-[#FAF7F2] shadow-sm transition-colors hover:bg-[#9C3C1E] whitespace-nowrap md:h-12 md:px-7"
                >
                  {APP_CONFIG.hero.primaryCta}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateToSection("lookbook")}
                  className="inline-flex h-11 items-center rounded-lg border border-[#16362E] bg-transparent px-5 text-[13px] font-semibold text-[#16362E] transition-colors hover:bg-[#16362E] hover:text-[#FAF7F2] whitespace-nowrap md:h-12 md:bg-[#FAF7F2]/75 md:px-6 md:backdrop-blur-xs"
                >
                  {APP_CONFIG.hero.secondaryCta}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SLIM HERITAGE VALUE STRIP */}
        <div className="bg-[#16362E] text-[#FAF7F2]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 py-3.5 text-[12px] font-medium tracking-[0.04em] sm:justify-between sm:px-6 lg:px-10">
            {APP_CONFIG.valueHighlights.map((highlight, idx) => (
              <div key={highlight} className="flex items-center gap-2.5 whitespace-nowrap">
                <span
                  className="h-1.5 w-1.5 rotate-45 bg-[#C79A4B]"
                  aria-hidden="true"
                />
                <span className={idx === 0 ? "text-[#FAF7F2]" : "text-[#E6EDE9]/90"}>
                  {highlight}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* MAIN CATALOG COLLECTION */}
        <section id="koleksi" className="scroll-mt-28 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
          <div className="flex flex-col justify-between gap-4 border-b border-[#DDD6C9] pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#B94A27] uppercase">
                Katalog Pilihan
              </p>
              <h2 className="mt-1.5 font-serif text-[32px] font-semibold leading-tight tracking-[-0.015em] text-[#16362E] sm:text-[38px]">
                Koleksi {APP_CONFIG.brandName}
              </h2>
              <p className="mt-1 text-[13px] text-[#4A5954]">
                Klik pilihan warna pada setiap kartu untuk melihat pratinjau baju sesuai warna.
              </p>
            </div>
            <p className="text-[13px] font-medium text-[#4A5954] tabular-nums" data-testid="catalog-count">
              Menampilkan {filteredProducts.length} dari {ALL_PRODUCTS.length} produk
            </p>
          </div>

          {/* Balanced Two-Row Toolbar: Row 1 Category Tabs, Row 2 Search/Filter/Sort */}
          <div className="mt-6 space-y-3.5">
            <div
              className="flex gap-2 overflow-x-auto pb-1"
              role="group"
              aria-label="Filter kategori"
            >
              {APP_CONFIG.categories.map((cat) => {
                const active = filters.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilters((prev) => ({ ...prev, category: cat }))}
                    className={`h-9 shrink-0 rounded-lg px-4 text-[13px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? "bg-[#16362E] text-[#FAF7F2] shadow-xs"
                        : "bg-[#E6EDE9] text-[#2C423B] hover:bg-[#D5E1DC] hover:text-[#16362E]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5954]"
                  aria-hidden="true"
                />
                <label htmlFor="catalog-search" className="sr-only">
                  Cari produk berdasarkan nama, bahan, atau warna
                </label>
                <input
                  id="catalog-search"
                  ref={searchInputRef}
                  type="search"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, search: e.target.value }))
                  }
                  placeholder="Cari nama, bahan, atau warna..."
                  className="h-10 w-full rounded-lg border border-[#DDD6C9] bg-white pl-10 pr-3 text-[13px] text-[#15221E] placeholder:text-[#4A5954]/75 focus:border-[#16362E] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdvancedFilters((prev) => !prev)}
                  aria-expanded={showAdvancedFilters}
                  className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
                    showAdvancedFilters || activeFilterCount > 0
                      ? "border-[#16362E] bg-[#E6EDE9]/60 text-[#16362E]"
                      : "border-[#DDD6C9] bg-white text-[#4A5954] hover:border-[#16362E] hover:text-[#16362E]"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Filter</span>
                  {activeFilterCount > 0 && (
                    <span className="tabular-nums text-[11px] font-semibold text-[#B94A27]">
                      ({activeFilterCount})
                    </span>
                  )}
                </button>

                <label htmlFor="catalog-sort" className="sr-only">
                  Urutkan produk
                </label>
                <select
                  id="catalog-sort"
                  value={filters.sort}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, sort: e.target.value as SortOption }))
                  }
                  className="h-10 flex-1 rounded-lg border border-[#DDD6C9] bg-white px-3 text-[13px] font-medium text-[#15221E] focus:border-[#16362E] focus:outline-none sm:w-48 sm:flex-none"
                >
                  <option value="featured">Urutkan: Pilihan</option>
                  <option value="newest">Terbaru</option>
                  <option value="popular">Terpopuler</option>
                  <option value="price_asc">Harga Terendah</option>
                  <option value="price_desc">Harga Tertinggi</option>
                </select>
              </div>
            </div>
          </div>

          {/* Expandable Advanced Filter Panel */}
          {showAdvancedFilters && (
            <div className="mt-4 rounded-xl border border-[#DDD6C9] bg-white p-5 shadow-xs">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label
                    htmlFor="filter-size"
                    className="block text-[12px] font-semibold text-[#15221E]"
                  >
                    Ukuran
                  </label>
                  <select
                    id="filter-size"
                    value={filters.size}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, size: e.target.value }))
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#DDD6C9] bg-[#FAF7F2] px-3 text-[13px] focus:border-[#16362E] focus:outline-none"
                  >
                    <option value="">Semua ukuran</option>
                    {allSizes.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-color"
                    className="block text-[12px] font-semibold text-[#15221E]"
                  >
                    Warna
                  </label>
                  <select
                    id="filter-color"
                    value={filters.color}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, color: e.target.value }))
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#DDD6C9] bg-[#FAF7F2] px-3 text-[13px] focus:border-[#16362E] focus:outline-none"
                  >
                    <option value="">Semua warna</option>
                    {allColors.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-min-price"
                    className="block text-[12px] font-semibold text-[#15221E]"
                  >
                    Harga Minimum (Rp)
                  </label>
                  <input
                    id="filter-min-price"
                    type="number"
                    min={0}
                    step={50000}
                    placeholder="Contoh: 300000"
                    value={filters.minPrice}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, minPrice: e.target.value }))
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#DDD6C9] bg-[#FAF7F2] px-3 text-[13px] tabular-nums focus:border-[#16362E] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="filter-max-price"
                    className="block text-[12px] font-semibold text-[#15221E]"
                  >
                    Harga Maksimum (Rp)
                  </label>
                  <input
                    id="filter-max-price"
                    type="number"
                    min={0}
                    step={50000}
                    placeholder="Contoh: 1000000"
                    value={filters.maxPrice}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#DDD6C9] bg-[#FAF7F2] px-3 text-[13px] tabular-nums focus:border-[#16362E] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col justify-end gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#15221E]">
                    <input
                      type="checkbox"
                      checked={filters.inStockOnly}
                      onChange={(e) =>
                        setFilters((prev) => ({ ...prev, inStockOnly: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#16362E]"
                    />
                    Hanya stok tersedia
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#15221E]">
                    <input
                      type="checkbox"
                      checked={filters.saleOnly}
                      onChange={(e) =>
                        setFilters((prev) => ({ ...prev, saleOnly: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#B94A27]"
                    />
                    Hanya produk diskon
                  </label>
                </div>
              </div>

              {activeFilterCount > 0 && (
                <div className="mt-4 flex justify-end border-t border-[#DDD6C9] pt-3">
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#B94A27] underline underline-offset-4 hover:text-[#9C3C1E]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset semua filter
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-[#DDD6C9] bg-white px-6 py-16 text-center">
              <p className="font-serif text-[24px] font-semibold text-[#16362E]">
                Tidak ada produk yang cocok dengan filter Anda
              </p>
              <p className="mt-1.5 text-[13px] text-[#4A5954]">
                Coba ubah kata kunci pencarian atau longgarkan pilihan ukuran, warna, maupun rentang harga.
              </p>
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="mt-6 h-10 rounded-lg bg-[#16362E] px-5 text-[13px] font-semibold text-[#FAF7F2] transition-colors hover:bg-[#0F2721]"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onSelectProduct={handleOpenProduct}
                />
              ))}
            </div>
          )}
        </section>

        {/* SHOP THE LOOK — DEEP FOREST GREEN EDITORIAL BAND */}
        <section id="lookbook" className="scroll-mt-28 bg-[#16362E] py-16 text-[#FAF7F2] lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-2xl bg-[#0F2721] shadow-2xl">
                  <div className="aspect-[16/11] w-full overflow-hidden">
                    <img
                      src={APP_CONFIG.shopTheLook.image}
                      alt={APP_CONFIG.shopTheLook.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-right transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-[#C79A4B] uppercase">
                  {APP_CONFIG.shopTheLook.eyebrow}
                </p>
                <h2
                  className="mt-2 font-serif text-[34px] font-semibold leading-[1.08] text-[#FAF7F2] sm:text-[42px]"
                  style={{ textWrap: "balance" }}
                >
                  {APP_CONFIG.shopTheLook.title}
                </h2>
                <p className="mt-3.5 max-w-lg text-[14px] leading-relaxed text-[#E6EDE9]/85 sm:text-[15px]">
                  {APP_CONFIG.shopTheLook.description}
                </p>

                <div className="mt-7 space-y-3">
                  {lookbookProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => handleOpenProduct(product)}
                      className="group flex w-full items-center gap-4 rounded-xl border border-[#FAF7F2]/15 bg-[#214B40]/65 p-3 text-left transition-all hover:border-[#C79A4B] hover:bg-[#214B40]"
                    >
                      <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-[#0F2721]">
                        <ProductMedia
                          src={product.image}
                          alt={product.name}
                          plateStyle={product.plateStyle}
                          plateColorHex={product.colors[0]?.hex}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-medium text-[#C79A4B]">
                          {product.category}
                        </p>
                        <p className="truncate text-[15px] font-semibold text-[#FAF7F2]">
                          {product.name}
                        </p>
                        <div className="mt-1 flex items-center gap-3">
                          <span className="text-[13px] font-semibold tabular-nums text-[#E6EDE9]">
                            {formatRupiah(product.price)}
                          </span>
                          <span className="flex items-center gap-1" aria-hidden="true">
                            {product.colors.map((c) => (
                              <span
                                key={c.name}
                                className="h-2.5 w-2.5 rounded-full border border-white/40"
                                style={{ backgroundColor: c.hex }}
                              />
                            ))}
                          </span>
                        </div>
                      </div>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FAF7F2]/10 text-[#FAF7F2] transition-colors group-hover:bg-[#B94A27]">
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CATEGORY SHOWCASE — WARM SAND SURFACE */}
        <section id="kategori" className="scroll-mt-28 bg-[#F1E8DC] py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#B94A27] uppercase">
                  Jelajahi Berdasarkan Siluet
                </p>
                <h2 className="mt-1.5 font-serif text-[32px] font-semibold leading-tight text-[#16362E] sm:text-[38px]">
                  Kategori Utama
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideState({ open: true, tab: "tops" })}
                className="self-start text-[13px] font-semibold text-[#16362E] underline underline-offset-4 transition-colors hover:text-[#B94A27] sm:self-auto"
              >
                Buka Panduan Ukuran
              </button>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {APP_CONFIG.categoryShowcase.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => handleSelectCategory(cat.name)}
                  className="group flex flex-col rounded-xl bg-[#FAF7F2] p-2.5 text-left shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#E6E0D6]">
                    <ProductMedia
                      src={cat.image}
                      alt={cat.name}
                      className="transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="px-1 pb-1.5 pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-semibold text-[#16362E]">
                        {cat.name}
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#B94A27] transition-transform group-hover:translate-x-1" />
                    </div>
                    <span className="mt-0.5 block text-[12px] leading-snug text-[#4A5954]">
                      {cat.subtitle}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* CONFIGURABLE EDITORIAL PROMO & LOOKBOOK GALLERY — SAGE MIST SURFACE */}
        {APP_CONFIG.promoBanner.enabled && (
          <section className="bg-[#E6EDE9] py-16 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
              <div className="grid grid-cols-1 items-center gap-10 rounded-2xl border border-[#CBD7D1] bg-[#FAF7F2] p-6 shadow-xs sm:p-10 lg:grid-cols-12 lg:p-12">
                <div className="lg:col-span-5">
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-[#B94A27] uppercase">
                    {APP_CONFIG.promoBanner.kicker}
                  </p>
                  <h2
                    className="mt-2.5 font-serif text-[32px] font-semibold leading-[1.1] text-[#16362E] sm:text-[36px]"
                    style={{ textWrap: "balance" }}
                  >
                    {APP_CONFIG.promoBanner.title}
                  </h2>
                  <p className="mt-4 text-[14px] leading-relaxed text-[#4A5954]">
                    {APP_CONFIG.promoBanner.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectCategory(APP_CONFIG.promoBanner.targetCategory)}
                    className="mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-[#16362E] px-6 text-[13px] font-semibold text-[#FAF7F2] transition-colors hover:bg-[#0F2721]"
                  >
                    {APP_CONFIG.promoBanner.ctaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:col-span-7">
                  {APP_CONFIG.gallery.map((item) => (
                    <figure key={item.id} className="flex flex-col">
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F1E8DC]">
                        <ProductMedia src={item.src} alt={item.title} />
                      </div>
                      <figcaption className="mt-2">
                        <span className="block text-[12px] font-semibold text-[#16362E]">
                          {item.title}
                        </span>
                        <span className="block text-[11px] leading-snug text-[#4A5954]">
                          {item.caption}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* BRAND STORY & SERVICE COMMITMENTS */}
        <section id="tentang" className="scroll-mt-28 bg-[#FAF7F2] py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-5">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#B94A27] uppercase">
                  {APP_CONFIG.brandStory.kicker}
                </p>
                <h2
                  className="mt-2.5 font-serif text-[32px] font-semibold leading-[1.12] text-[#16362E] sm:text-[38px]"
                  style={{ textWrap: "balance" }}
                >
                  {APP_CONFIG.brandStory.title}
                </h2>
                <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-[#4A5954]">
                  {APP_CONFIG.brandStory.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-[#DDD6C9] border-t border-[#DDD6C9] lg:col-span-7">
                {APP_CONFIG.brandStory.commitments.map((item, idx) => (
                  <div key={item.title} className="py-6 first:pt-6">
                    <div className="flex items-baseline gap-4">
                      <span className="font-serif text-[26px] font-medium italic tabular-nums text-[#C79A4B]">
                        0{idx + 1}.
                      </span>
                      <div>
                        <h3 className="text-[16px] font-semibold text-[#16362E]">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-[14px] leading-relaxed text-[#4A5954]">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section className="border-t border-[#DDD6C9] bg-[#F1E8DC]/70 py-16 lg:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10">
            <div className="text-center">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#B94A27] uppercase">
                Informasi Belanja
              </p>
              <h2 className="mt-1.5 font-serif text-[32px] font-semibold leading-tight text-[#16362E] sm:text-[36px]">
                Pertanyaan Umum
              </h2>
            </div>

            <div className="mt-10 space-y-3">
              {APP_CONFIG.faq.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.question}
                    className={`rounded-xl border bg-[#FAF7F2] px-5 transition-colors ${
                      isOpen ? "border-[#16362E]/35 shadow-xs" : "border-[#DDD6C9]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 py-4.5 text-left"
                    >
                      <span className="text-[15px] font-semibold text-[#16362E]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#B94A27]" : "text-[#4A5954]"
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 pr-8 text-[14px] leading-relaxed text-[#4A5954]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer id="kontak" className="bg-[#16362E] text-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <BrandMark name={APP_CONFIG.brandName} inverted />
              <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-[#DCE5E0]">
                {APP_CONFIG.description}
              </p>
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex h-10 items-center rounded-lg bg-[#B94A27] px-5 text-[12px] font-semibold text-[#FAF7F2] transition-colors hover:bg-[#9C3C1E]"
              >
                Hubungi via WhatsApp
              </a>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-[11px] font-semibold tracking-[0.12em] text-[#C79A4B] uppercase">
                Navigasi
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13px]">
                {[
                  { label: "Beranda", id: "beranda" },
                  { label: "Koleksi", id: "koleksi" },
                  { label: "Lookbook", id: "lookbook" },
                  { label: "Kategori", id: "kategori" },
                  { label: "Tentang Kami", id: "tentang" },
                ].map((link) => (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateToSection(link.id);
                      }}
                      className="text-[#E6EDE9] transition-colors hover:text-[#C79A4B]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => setSizeGuideState({ open: true, tab: "tops" })}
                    className="text-[#E6EDE9] transition-colors hover:text-[#C79A4B]"
                  >
                    Panduan Ukuran
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="text-[11px] font-semibold tracking-[0.12em] text-[#C79A4B] uppercase">
                Pengiriman &amp; Kebijakan
              </h3>
              <p className="mt-4 text-[13px] leading-relaxed text-[#DCE5E0]">
                {APP_CONFIG.shipping.information}
              </p>
              <p className="mt-3 text-[12px] leading-relaxed text-[#B5C6BE]">
                {APP_CONFIG.shipping.exchangePolicy}
              </p>
            </div>

            <div className="lg:col-span-3">
              <h3 className="text-[11px] font-semibold tracking-[0.12em] text-[#C79A4B] uppercase">
                Kontak Studio
              </h3>
              <ul className="mt-4 space-y-3 text-[13px] text-[#E6EDE9]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C79A4B]" />
                  <span>{APP_CONFIG.contact.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#C79A4B]" />
                  <a
                    href={`mailto:${APP_CONFIG.contact.email}`}
                    className="hover:underline"
                  >
                    {APP_CONFIG.contact.email}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Instagram className="h-4 w-4 shrink-0 text-[#C79A4B]" />
                  <a
                    href={APP_CONFIG.contact.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {APP_CONFIG.contact.instagramHandle}
                  </a>
                </li>
              </ul>
              <p className="mt-3 text-[12px] text-[#B5C6BE]">
                {APP_CONFIG.contact.operatingHours}
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#FAF7F2]/15 pt-6 text-[12px] text-[#B5C6BE] sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {APP_CONFIG.brandName}. Seluruh hak cipta dilindungi.
            </p>
            <p>{APP_CONFIG.originCity} · Konfirmasi pesanan melalui WhatsApp resmi</p>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-lg bg-[#16362E] px-4 py-2.5 text-[13px] font-medium text-[#FAF7F2] shadow-xl"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Tutup notifikasi"
            className="text-[#E6EDE9]/75 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Interactive Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        initialColor={selectedInitialColor}
        isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onOpenSizeGuide={(tab) => setSizeGuideState({ open: true, tab })}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      <SizeGuideModal
        isOpen={sizeGuideState.open}
        initialTab={sizeGuideState.tab}
        onClose={() => setSizeGuideState((prev) => ({ ...prev, open: false }))}
        sizeGuide={APP_CONFIG.sizeGuide}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        products={ALL_PRODUCTS}
        brandName={APP_CONFIG.brandName}
        whatsappPhone={APP_CONFIG.contact.whatsapp}
        cartError={cartError}
        onClearError={() => setCartError(null)}
        onUpdateQuantity={handleUpdateCartQty}
        onUpdateVariant={handleUpdateCartVariant}
        onRemoveItem={handleRemoveCartItem}
        onExploreCatalog={() => navigateToSection("koleksi")}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        items={wishlistedProducts}
        onRemove={handleToggleWishlist}
        onSelectProduct={(product) => handleOpenProduct(product)}
      />

      <AiAssistantWidget
        brandName={APP_CONFIG.brandName}
        products={ALL_PRODUCTS}
        onSelectProduct={(product) => handleOpenProduct(product)}
      />
    </div>
  );
}
