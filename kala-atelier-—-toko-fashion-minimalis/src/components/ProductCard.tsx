import { useState } from "react";
import { Heart, ShoppingBag } from "lucide-react";
import type { Product } from "../types/store";
import { formatRupiah, getDiscountPercent, getTotalStock } from "../utils/storeLogic";
import { ProductMedia } from "./ProductMedia";

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product, preferredColor?: string) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onSelectProduct,
}: ProductCardProps) {
  const [activeColor, setActiveColor] = useState(product.colors[0]?.name || "");
  const selectedColorObj =
    product.colors.find((c) => c.name === activeColor) || product.colors[0];

  // Resolves the exact garment photo matching the clicked color swatch!
  const displayedImage = selectedColorObj?.image || product.image;
  const totalStock = getTotalStock(product);
  const discountPercent = getDiscountPercent(product.price, product.compareAtPrice);
  const isSale = product.label === "Sale" || discountPercent > 0;

  return (
    <article
      className="group flex flex-col rounded-xl bg-white p-2.5 shadow-[0_2px_14px_rgba(22,54,46,0.045)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(22,54,46,0.10)] sm:p-3"
      data-testid={`product-card-${product.id}`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#EFEAE0]">
        <button
          type="button"
          onClick={() => onSelectProduct(product, activeColor)}
          className="block h-full w-full text-left focus-visible:outline-offset-0"
          aria-label={`Lihat detail ${product.name} warna ${activeColor}`}
        >
          <ProductMedia
            src={displayedImage}
            alt={`${product.name} warna ${activeColor}`}
            plateStyle={product.plateStyle}
            plateColorHex={selectedColorObj?.hex}
            plateMaterial={product.material}
            className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </button>

        {/* Quiet color-coded editorial label */}
        {(product.label || totalStock === 0) && (
          <span
            className={`pointer-events-none absolute left-2.5 top-2.5 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
              totalStock === 0
                ? "bg-[#4A5954] text-white"
                : isSale
                  ? "bg-[#B94A27] text-white"
                  : product.label === "Best Seller"
                    ? "bg-[#16362E] text-[#FAF7F2]"
                    : "bg-[#FAF7F2]/95 text-[#16362E]"
            }`}
          >
            {totalStock === 0 ? "Habis" : product.label}
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Hapus ${product.name} dari wishlist`
              : `Simpan ${product.name} ke wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F2]/95 text-[#16362E] shadow-xs transition-colors hover:bg-white"
        >
          <Heart
            className={`h-4 w-4 stroke-[1.75] ${
              isWishlisted ? "fill-[#B94A27] text-[#B94A27]" : ""
            }`}
          />
        </button>

        {/* Hover Quick-View Bar (Desktop) */}
        <button
          type="button"
          onClick={() => onSelectProduct(product, activeColor)}
          className="absolute inset-x-2.5 bottom-2.5 hidden h-10 translate-y-2 items-center justify-center gap-1.5 rounded-lg bg-[#16362E]/95 text-[12px] font-semibold text-[#FAF7F2] opacity-0 backdrop-blur-xs transition-all duration-200 hover:bg-[#16362E] group-hover:translate-y-0 group-hover:opacity-100 md:flex"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          Pilih Ukuran
        </button>
      </div>

      {/* Card Body */}
      <div className="mt-3 flex flex-1 flex-col px-0.5">
        <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#4A5954]">
          <span className="truncate font-medium">{product.category}</span>
          <span className="shrink-0 tabular-nums">
            {totalStock > 0 ? `Stok ${totalStock}` : "Stok habis"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(product, activeColor)}
          className="mt-1 text-left text-[14.5px] font-semibold leading-snug text-[#15221E] transition-colors hover:text-[#B94A27] sm:text-[15px]"
        >
          {product.name}
        </button>

        {/* Price baseline */}
        <div className="mt-1.5 flex flex-wrap items-baseline gap-2 tabular-nums">
          <span className="text-[14px] font-bold text-[#16362E]">
            {formatRupiah(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <>
              <span className="text-[12px] text-[#4A5954]/80 line-through">
                {formatRupiah(product.compareAtPrice)}
              </span>
              <span className="text-[11px] font-semibold text-[#B94A27]">
                −{discountPercent}%
              </span>
            </>
          )}
        </div>

        {/* Interactive Color Swatches synced with live garment photo + visible active color name */}
        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between gap-2">
            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label={`Pilih warna ${product.name}`}
            >
              {product.colors.map((color) => {
                const selected = activeColor === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setActiveColor(color.name)}
                    aria-label={`Warna ${color.name}`}
                    aria-pressed={selected}
                    title={color.name}
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-transform ${
                      selected
                        ? "scale-105 border-[#16362E]"
                        : "border-transparent hover:border-[#C79A4B]"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: color.hex }}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onSelectProduct(product, activeColor)}
              className="text-[12px] font-semibold text-[#16362E] underline decoration-[#C79A4B] underline-offset-4 transition-colors hover:text-[#B94A27] whitespace-nowrap shrink-0"
            >
              Detail
            </button>
          </div>
          <p className="mt-1.5 truncate text-[11px] text-[#4A5954]" data-testid={`active-color-${product.id}`}>
            Warna: <span className="font-medium text-[#15221E]">{activeColor}</span>
          </p>
        </div>
      </div>
    </article>
  );
}
