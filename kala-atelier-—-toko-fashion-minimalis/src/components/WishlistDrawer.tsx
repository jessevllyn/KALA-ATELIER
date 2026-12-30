import { useEffect } from "react";
import { Heart, Trash2, X } from "lucide-react";
import type { Product } from "../types/store";
import { formatRupiah, getTotalStock } from "../utils/storeLogic";
import { ProductMedia } from "./ProductMedia";

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: Product[];
  onRemove: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
}

export function WishlistDrawer({
  isOpen,
  onClose,
  items,
  onRemove,
  onSelectProduct,
}: WishlistDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#15221E]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Daftar wishlist"
      onClick={onClose}
    >
      <div
        className="animate-drawer-right flex h-full w-full max-w-md flex-col bg-[#FAF7F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DDD6C9] bg-white px-5 py-4">
          <h2 className="text-[16px] font-semibold text-[#15221E]">
            Wishlist ({items.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup wishlist"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#15221E] transition-colors hover:bg-[#E6EDE9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F1E8DC]">
                <Heart className="h-8 w-8 stroke-[1.4] text-[#B94A27]" />
              </div>
              <p className="mt-5 font-serif text-[24px] font-medium text-[#15221E]">
                Belum ada produk tersimpan
              </p>
              <p className="mt-1.5 max-w-[260px] text-[13px] leading-relaxed text-[#4A5954]">
                Tekan ikon hati pada produk untuk menyimpannya di sini dan membandingkannya nanti.
              </p>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {items.map((product) => {
                const stock = getTotalStock(product);
                return (
                  <li
                    key={product.id}
                    className="flex gap-3.5 rounded-xl border border-[#DDD6C9]/80 bg-white p-3 shadow-xs"
                  >
                    <div className="h-24 w-[72px] shrink-0 overflow-hidden rounded-lg bg-[#F1E8DC]">
                      <ProductMedia
                        src={product.image}
                        alt={product.name}
                        plateStyle={product.plateStyle}
                        plateColorHex={product.colors[0]?.hex}
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-medium text-[#4A5954]">
                            {product.category}
                          </p>
                          <p className="text-[14px] font-semibold text-[#15221E]">
                            {product.name}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(product.id)}
                          aria-label={`Hapus ${product.name} dari wishlist`}
                          className="rounded p-1 text-[#4A5954] transition-colors hover:bg-[#B94A27]/10 hover:text-[#B94A27]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-1 text-[13px] font-semibold tabular-nums text-[#16362E]">
                        {formatRupiah(product.price)}
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <span className="text-[12px] text-[#4A5954] tabular-nums">
                          {stock > 0 ? `Stok ${stock}` : "Habis"}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="rounded-md bg-[#E6EDE9] px-3 py-1.5 text-[12px] font-semibold text-[#16362E] transition-colors hover:bg-[#16362E] hover:text-[#FAF7F2]"
                        >
                          Pilih Varian
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
