import { useState } from "react";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { BrandMark } from "./BrandMark";

interface HeaderProps {
  brandName: string;
  announcementText?: string;
  showAnnouncement: boolean;
  onDismissAnnouncement: () => void;
  cartCount: number;
  wishlistCount: number;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { label: "Beranda", id: "beranda" },
  { label: "Koleksi", id: "koleksi" },
  { label: "Lookbook", id: "lookbook" },
  { label: "Kategori", id: "kategori" },
  { label: "Tentang", id: "tentang" },
];

export function Header({
  brandName,
  announcementText,
  showAnnouncement,
  onDismissAnnouncement,
  cartCount,
  wishlistCount,
  onOpenSearch,
  onOpenWishlist,
  onOpenCart,
  onNavigateSection,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF7F2]/95 backdrop-blur-md">
      {showAnnouncement && announcementText && (
        <div className="flex h-8 items-center justify-between bg-[#B94A27] px-3.5 text-[11px] font-medium text-[#FAF7F2] sm:px-6 lg:px-10">
          <span className="truncate pr-4 tracking-[0.02em]">{announcementText}</span>
          <button
            type="button"
            onClick={onDismissAnnouncement}
            aria-label="Tutup pengumuman"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#FAF7F2]/85 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="border-b border-[#DDD6CA]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:gap-8 lg:px-10">
          {/* Zone 1: Brand Wordmark + Mobile Menu Trigger */}
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={mobileMenuOpen}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#16362E] transition-colors hover:bg-[#E6EDE9] sm:h-10 sm:w-10 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <a
              href="#beranda"
              onClick={(e) => {
                e.preventDefault();
                handleNav("beranda");
              }}
              className="whitespace-nowrap shrink-0"
            >
              <BrandMark name={brandName} />
            </a>
          </div>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-7 lg:flex"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.id);
                }}
                className="relative whitespace-nowrap shrink-0 py-1 text-[13px] font-medium text-[#4A5954] transition-colors hover:text-[#16362E]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Utility Icons + Primary Forest Bag Button */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Cari produk"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#16362E] transition-colors hover:bg-[#E6EDE9] sm:h-10 sm:w-10"
            >
              <Search className="h-[18px] w-[18px] stroke-[1.8]" />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Wishlist (${wishlistCount} produk tersimpan)`}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#16362E] transition-colors hover:bg-[#E6EDE9] sm:h-10 sm:w-10"
            >
              <Heart className="h-[18px] w-[18px] stroke-[1.8]" />
              {wishlistCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B94A27] px-1 text-[10px] font-semibold tabular-nums text-white">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Keranjang belanja (${cartCount} item)`}
              className="ml-1 flex h-9 items-center gap-1.5 rounded-lg bg-[#16362E] px-2.5 text-[12px] font-medium text-[#FAF7F2] transition-colors hover:bg-[#214B40] whitespace-nowrap shrink-0 sm:ml-0 sm:h-10 sm:gap-2 sm:px-4 sm:text-[13px]"
            >
              <ShoppingBag className="h-4 w-4 stroke-[1.8]" />
              <span className="hidden sm:inline">Keranjang</span>
              <span
                className="tabular-nums text-[12px] font-semibold text-[#F1E8DC]"
                data-testid="cart-count-badge"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-[#DDD6CA] bg-[#FAF7F2] lg:hidden">
          <nav
            aria-label="Navigasi mobile"
            className="mx-auto flex max-w-7xl flex-col px-4 py-3"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.id);
                }}
                className="flex h-11 items-center border-b border-[#DDD6CA]/60 text-[15px] font-medium text-[#16362E] last:border-b-0"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
