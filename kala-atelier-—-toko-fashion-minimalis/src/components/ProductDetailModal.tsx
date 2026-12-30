import { useEffect, useState } from "react";
import { Check, Heart, Minus, Plus, Ruler, X } from "lucide-react";
import type { Product } from "../types/store";
import {
  formatRupiah,
  getDiscountPercent,
  getVariantStock,
  isColorInStock,
  isSizeInStock,
} from "../utils/storeLogic";
import { ProductMedia } from "./ProductMedia";

interface ProductDetailModalProps {
  product: Product | null;
  initialColor?: string;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onOpenSizeGuide: (type: "tops" | "bottoms") => void;
  onAddToCart: (
    product: Product,
    color: string,
    size: string,
    quantity: number
  ) => { ok: boolean; error?: string };
  onBuyNow: (
    product: Product,
    color: string,
    size: string,
    quantity: number
  ) => { ok: boolean; error?: string };
}

export function ProductDetailModal({
  product,
  initialColor,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onOpenSizeGuide,
  onAddToCart,
  onBuyNow,
}: ProductDetailModalProps) {
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [overrideGalleryIdx, setOverrideGalleryIdx] = useState<number | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    const preferred =
      initialColor && product.colors.some((c) => c.name === initialColor)
        ? initialColor
        : product.colors[0]?.name || "";
    setSelectedColor(preferred);
    setSelectedSize("");
    setQuantity(1);
    setOverrideGalleryIdx(null);
    setFeedbackError(null);
    setAddedFeedback(false);
  }, [product, initialColor]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const selectedColorObj =
    product.colors.find((c) => c.name === selectedColor) || product.colors[0];
  const discountPercent = getDiscountPercent(product.price, product.compareAtPrice);
  const currentStock =
    selectedColor && selectedSize
      ? getVariantStock(product, selectedColor, selectedSize)
      : null;

  const gallery =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : product.image
        ? [{ src: product.image, alt: product.name, focalPoint: "center top", scale: 1 }]
        : [];

  // When user clicks a color swatch, immediately display that color's actual photo!
  const colorMatchedSrc = selectedColorObj?.image || product.image;
  const activeSlide =
    overrideGalleryIdx !== null && gallery[overrideGalleryIdx]
      ? gallery[overrideGalleryIdx]
      : colorMatchedSrc
        ? {
            src: colorMatchedSrc,
            alt: `${product.name} warna ${selectedColor}`,
            focalPoint: product.category === "Pants" ? "center 30%" : "center top",
            scale: 1,
          }
        : null;

  const handleSelectColor = (colorName: string) => {
    setSelectedColor(colorName);
    setOverrideGalleryIdx(null); // Instantly show the selected color's real photo
    setFeedbackError(null);
    setAddedFeedback(false);
    if (selectedSize && getVariantStock(product, colorName, selectedSize) === 0) {
      setSelectedSize("");
      setQuantity(1);
    } else if (selectedSize) {
      const nextStock = getVariantStock(product, colorName, selectedSize);
      setQuantity((q) => Math.min(q, Math.max(1, nextStock)));
    }
  };

  const handleSelectGallerySlide = (idx: number) => {
    setOverrideGalleryIdx(idx);
    const slide = gallery[idx];
    if (!slide) return;
    // Sync active color swatch when clicking a color photo thumbnail
    const matchedColor = product.colors.find((c) => c.image === slide.src);
    if (matchedColor && matchedColor.name !== selectedColor) {
      setSelectedColor(matchedColor.name);
      if (selectedSize && getVariantStock(product, matchedColor.name, selectedSize) === 0) {
        setSelectedSize("");
      }
    }
  };

  const handleSelectSize = (size: string) => {
    const stock = getVariantStock(product, selectedColor, size);
    if (selectedColor && stock <= 0) return;
    setSelectedSize(size);
    setFeedbackError(null);
    setAddedFeedback(false);
    setQuantity((q) => Math.min(q, Math.max(1, stock || 1)));
  };

  const handleAction = (mode: "cart" | "buy") => {
    if (!selectedColor) {
      setFeedbackError("Silakan pilih warna terlebih dahulu.");
      return;
    }
    if (!selectedSize) {
      setFeedbackError("Silakan pilih ukuran yang tersedia terlebih dahulu.");
      return;
    }
    const result =
      mode === "cart"
        ? onAddToCart(product, selectedColor, selectedSize, quantity)
        : onBuyNow(product, selectedColor, selectedSize, quantity);

    if (!result.ok) {
      setFeedbackError(result.error || "Tidak dapat menambahkan produk ke keranjang.");
      return;
    }
    setFeedbackError(null);
    if (mode === "cart") {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F2721]/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in relative max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-t-2xl bg-[#FAF7F2] sm:max-h-[90vh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF7F2]/95 text-[#16362E] shadow-xs transition-colors hover:bg-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Live Color-Synced Gallery / Garment Plate */}
          <div className="flex flex-col bg-[#EFEAE0] lg:col-span-6">
            <div className="aspect-[4/5] w-full overflow-hidden lg:h-[470px] lg:aspect-auto">
              <ProductMedia
                src={activeSlide?.src || null}
                alt={activeSlide?.alt || `${product.name} warna ${selectedColor}`}
                plateStyle={product.plateStyle}
                plateColorHex={selectedColorObj?.hex}
                plateMaterial={product.material}
                focalPoint={activeSlide?.focalPoint || "center top"}
                scale={activeSlide?.scale || 1}
                loading="eager"
              />
            </div>

            {gallery.length > 1 && (
              <div className="flex shrink-0 gap-2.5 overflow-x-auto border-t border-[#DDD6CA] bg-[#FAF7F2] p-3">
                {gallery.map((slide, idx) => {
                  const isActive =
                    overrideGalleryIdx === idx ||
                    (overrideGalleryIdx === null && activeSlide?.src === slide.src);
                  return (
                    <button
                      key={`${slide.src}-${idx}`}
                      type="button"
                      onClick={() => handleSelectGallerySlide(idx)}
                      aria-label={`Lihat foto ${idx + 1} dari ${product.name}`}
                      className={`h-16 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                        isActive
                          ? "border-[#16362E] opacity-100"
                          : "border-transparent opacity-65 hover:opacity-100"
                      }`}
                    >
                      <ProductMedia
                        src={slide.src}
                        alt={slide.alt}
                        focalPoint={slide.focalPoint}
                        scale={slide.scale}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Contiguous Purchase Module */}
          <div className="flex flex-col p-5 sm:p-8 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2 pr-10 text-[12px] text-[#4A5954]">
              <span className="font-medium text-[#16362E]">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.sku}</span>
              {product.label && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#B94A27]">{product.label}</span>
                </>
              )}
            </div>

            <h2
              id="pdp-title"
              className="mt-2 font-serif text-[28px] font-semibold leading-tight text-[#15221E] sm:text-[32px]"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex flex-wrap items-baseline gap-2.5 tabular-nums">
              <span className="text-xl font-bold text-[#16362E]">
                {formatRupiah(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <>
                  <span className="text-[15px] text-[#4A5954]/80 line-through">
                    {formatRupiah(product.compareAtPrice)}
                  </span>
                  <span className="text-[12px] font-semibold text-[#B94A27]">
                    Hemat {discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 text-[14px] leading-relaxed text-[#4A5954]">
              {product.description}
            </p>

            {/* Color Selection */}
            <div className="mt-5 border-t border-[#DDD6CA] pt-5">
              <span className="text-[13px] font-semibold text-[#15221E]">
                Warna:{" "}
                <span className="font-medium text-[#B94A27]">
                  {selectedColor || "Pilih warna"}
                </span>
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.colors.map((color) => {
                  const available = isColorInStock(product, color.name);
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => handleSelectColor(color.name)}
                      aria-pressed={active}
                      className={`inline-flex h-10 items-center gap-2 rounded-lg border-2 px-3 text-[13px] transition-all whitespace-nowrap ${
                        active
                          ? "border-[#16362E] bg-[#E6EDE9] font-semibold text-[#16362E]"
                          : "border-[#DDD6CA] bg-white text-[#4A5954] hover:border-[#C79A4B]"
                      } ${!available ? "opacity-50" : ""}`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                      {!available && <span className="text-[11px]">(Habis)</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selection */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-semibold text-[#15221E]">
                  Ukuran:{" "}
                  <span className="font-normal text-[#4A5954]">
                    {selectedSize || "Pilih ukuran"}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onOpenSizeGuide(product.sizeGuideType)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#16362E] underline decoration-[#C79A4B] underline-offset-4 transition-colors hover:text-[#B94A27]"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  Panduan Ukuran
                </button>
              </div>
              <div className="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {product.sizes.map((size) => {
                  const hasStock = isSizeInStock(product, size, selectedColor);
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!hasStock}
                      onClick={() => handleSelectSize(size)}
                      aria-label={`Ukuran ${size}${hasStock ? "" : " (habis)"}`}
                      className={`flex h-11 flex-col items-center justify-center rounded-lg border text-[13px] transition-colors ${
                        active
                          ? "border-[#16362E] bg-[#16362E] font-semibold text-[#FAF7F2]"
                          : hasStock
                            ? "border-[#DDD6CA] bg-white text-[#15221E] hover:border-[#16362E]"
                            : "cursor-not-allowed border-[#DDD6CA]/70 bg-[#F1E8DC]/60 text-[#4A5954]/55 line-through"
                      }`}
                    >
                      <span>{size}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 min-h-[20px] text-[12px] tabular-nums">
                {currentStock !== null ? (
                  currentStock > 0 ? (
                    <span className="text-[#16362E]">
                      Tersedia <strong>{currentStock} pcs</strong> untuk varian{" "}
                      {selectedColor} / {selectedSize}.
                    </span>
                  ) : (
                    <span className="text-[#B94A27]">
                      Stok habis untuk kombinasi {selectedColor} / {selectedSize}.
                    </span>
                  )
                ) : (
                  <span className="text-[#4A5954]">
                    Pilih ukuran untuk melihat ketersediaan stok spesifik.
                  </span>
                )}
              </div>
            </div>

            {/* Quantity & Wishlist */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex h-11 items-center rounded-lg border border-[#DDD6CA] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  disabled={quantity <= 1}
                  className="flex h-full w-10 items-center justify-center text-[#16362E] disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-[13px] font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const cap = currentStock !== null ? currentStock : 10;
                    setQuantity((q) => Math.min(cap, q + 1));
                  }}
                  aria-label="Tambah jumlah"
                  disabled={currentStock !== null && quantity >= currentStock}
                  className="flex h-full w-10 items-center justify-center text-[#16362E] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? "Hapus dari wishlist" : "Simpan ke wishlist"}
                aria-pressed={isWishlisted}
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#DDD6CA] bg-white text-[#16362E] transition-colors hover:border-[#B94A27]"
              >
                <Heart
                  className={`h-4 w-4 stroke-[1.75] ${
                    isWishlisted ? "fill-[#B94A27] text-[#B94A27]" : ""
                  }`}
                />
              </button>
            </div>

            {feedbackError && (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-[#B94A27]/35 bg-[#B94A27]/8 px-3 py-2 text-[12px] font-medium text-[#9C3C1E]"
              >
                {feedbackError}
              </p>
            )}

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleAction("cart")}
                className="flex h-12 items-center justify-center gap-2 rounded-lg bg-[#16362E] px-5 text-[13px] font-semibold text-[#FAF7F2] transition-colors hover:bg-[#214B40]"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    Ditambahkan
                  </>
                ) : (
                  "Tambah ke Keranjang"
                )}
              </button>
              <button
                type="button"
                onClick={() => handleAction("buy")}
                className="flex h-12 items-center justify-center rounded-lg bg-[#B94A27] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#9C3C1E]"
              >
                Beli Sekarang
              </button>
            </div>

            {/* Material & Care Specifications */}
            <dl className="mt-5 space-y-2.5 border-t border-[#DDD6CA] pt-4 text-[13px]">
              <div>
                <dt className="font-semibold text-[#15221E]">Material &amp; Konstruksi</dt>
                <dd className="mt-0.5 text-[#4A5954]">{product.material}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#15221E]">Perawatan</dt>
                <dd className="mt-0.5 text-[#4A5954]">{product.care}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
