import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import type { CartItem, CheckoutErrors, CheckoutForm, Product } from "../types/store";
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateCartSummary,
  formatRupiah,
  getVariantStock,
  validateCheckoutForm,
} from "../utils/storeLogic";
import { ProductMedia } from "./ProductMedia";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  brandName: string;
  whatsappPhone: string;
  cartError: string | null;
  onClearError: () => void;
  onUpdateQuantity: (key: string, nextQty: number) => void;
  onUpdateVariant: (oldKey: string, newColor: string, newSize: string) => void;
  onRemoveItem: (key: string) => void;
  onExploreCatalog: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  products,
  brandName,
  whatsappPhone,
  cartError,
  onClearError,
  onUpdateQuantity,
  onUpdateVariant,
  onRemoveItem,
  onExploreCatalog,
}: CartDrawerProps) {
  const [step, setStep] = useState<"cart" | "checkout" | "ready">("cart");
  const [form, setForm] = useState<CheckoutForm>({
    fullName: "",
    phone: "",
    address: "",
    note: "",
  });
  const [formErrors, setFormErrors] = useState<CheckoutErrors>({});
  const [waPreviewMessage, setWaPreviewMessage] = useState("");
  const [waUrl, setWaUrl] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (cart.length === 0 && step !== "cart") {
      setStep("cart");
    }
  }, [cart.length, step]);

  if (!isOpen) return null;

  const summary = calculateCartSummary(cart);

  const handleGenerateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateCheckoutForm(form);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const message = buildWhatsAppOrderMessage(cart, form, brandName);
    const url = buildWhatsAppUrl(whatsappPhone, message);
    setWaPreviewMessage(message);
    setWaUrl(url);
    setStep("ready");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#15221E]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang belanja"
      onClick={onClose}
    >
      <div
        className="animate-drawer-right flex h-full w-full max-w-md flex-col bg-[#FAF7F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DDD6C9] bg-[#FFFFFF] px-5 py-4">
          <div className="flex items-center gap-2">
            {step !== "cart" && (
              <button
                type="button"
                onClick={() => setStep(step === "ready" ? "checkout" : "cart")}
                aria-label="Kembali"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#16362E] transition-colors hover:bg-[#E6EDE9]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="text-[16px] font-semibold text-[#15221E]">
              {step === "cart"
                ? `Keranjang (${summary.totalItems})`
                : step === "checkout"
                  ? "Data Pengiriman"
                  : "Siap Kirim ke WhatsApp"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#15221E] transition-colors hover:bg-[#E6EDE9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Inline Cart Stock Error */}
        {cartError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 border-b border-[#B94A27]/25 bg-[#B94A27]/10 px-5 py-2.5 text-[12px] text-[#9C3C1E]"
          >
            <span>{cartError}</span>
            <button
              type="button"
              onClick={onClearError}
              aria-label="Tutup pesan"
              className="shrink-0 rounded p-1 hover:bg-[#B94A27]/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E6EDE9]">
                <ShoppingBag className="h-8 w-8 stroke-[1.4] text-[#16362E]" />
              </div>
              <p className="mt-5 font-serif text-[24px] font-medium text-[#15221E]">
                Keranjang Anda masih kosong
              </p>
              <p className="mt-1.5 max-w-[260px] text-[13px] leading-relaxed text-[#4A5954]">
                Jelajahi koleksi dan pilih warna serta ukuran yang sesuai untuk memulai pesanan.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExploreCatalog();
                }}
                className="mt-6 h-11 rounded-lg bg-[#16362E] px-6 text-[13px] font-semibold text-[#FAF7F2] transition-colors hover:bg-[#0F2721]"
              >
                Lihat Koleksi
              </button>
            </div>
          ) : step === "cart" ? (
            <ul className="space-y-3.5">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                const maxStock = product
                  ? getVariantStock(product, item.color, item.size)
                  : item.quantity;
                const matchedColor = product?.colors.find((c) => c.name === item.color);
                const displayImage = matchedColor?.image || item.image;
                const displayHex = matchedColor?.hex || item.colorHex;

                return (
                  <li
                    key={item.key}
                    className="flex gap-3.5 rounded-xl border border-[#DDD6C9]/80 bg-[#FFFFFF] p-3 shadow-xs"
                  >
                    <div className="h-24 w-[72px] shrink-0 overflow-hidden rounded-lg bg-[#F1E8DC]">
                      <ProductMedia
                        src={displayImage}
                        alt={`${item.name} ${item.color}`}
                        plateStyle={item.plateStyle || undefined}
                        plateColorHex={displayHex}
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-[14px] font-semibold text-[#15221E]">
                          {item.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Hapus ${item.name}`}
                          className="shrink-0 rounded p-1 text-[#4A5954] transition-colors hover:bg-[#B94A27]/10 hover:text-[#B94A27]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Inline color & size selectors */}
                      {product ? (
                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                          <select
                            aria-label={`Ubah warna ${item.name}`}
                            value={item.color}
                            onChange={(e) =>
                              onUpdateVariant(item.key, e.target.value, item.size)
                            }
                            className="h-8 rounded-md border border-[#DDD6C9] bg-[#FAF7F2] px-2 text-[11px] font-medium text-[#15221E] focus:border-[#16362E] focus:outline-none"
                          >
                            {product.colors.map((c) => (
                              <option key={c.name} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                          <select
                            aria-label={`Ubah ukuran ${item.name}`}
                            value={item.size}
                            onChange={(e) =>
                              onUpdateVariant(item.key, item.color, e.target.value)
                            }
                            className="h-8 rounded-md border border-[#DDD6C9] bg-[#FAF7F2] px-2 text-[11px] font-medium text-[#15221E] focus:border-[#16362E] focus:outline-none"
                          >
                            {product.sizes.map((s) => {
                              const stock = getVariantStock(product, item.color, s);
                              return (
                                <option key={s} value={s} disabled={stock <= 0}>
                                  {s} {stock <= 0 ? "(Habis)" : `(${stock})`}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      ) : (
                        <p className="mt-1 text-[12px] text-[#4A5954]">
                          {item.color} · {item.size}
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex h-8 items-center rounded-md border border-[#DDD6C9] bg-[#FAF7F2]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
                            aria-label={`Kurangi jumlah ${item.name}`}
                            className="flex h-full w-7 items-center justify-center rounded-l-md text-[#16362E] hover:bg-[#E6EDE9]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-[12px] font-semibold tabular-nums text-[#15221E]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={item.quantity >= maxStock}
                            onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                            aria-label={`Tambah jumlah ${item.name}`}
                            className="flex h-full w-7 items-center justify-center rounded-r-md text-[#16362E] hover:bg-[#E6EDE9] disabled:opacity-35"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-[13px] font-semibold tabular-nums text-[#16362E]">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : step === "checkout" ? (
            <form id="wa-checkout-form" onSubmit={handleGenerateOrder} className="space-y-4">
              <p className="text-[13px] leading-relaxed text-[#4A5954]">
                Lengkapi data penerima untuk menyusun ringkasan pesanan otomatis yang akan
                dibuka di WhatsApp {brandName}.
              </p>

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-[12px] font-semibold text-[#15221E]"
                >
                  Nama Lengkap *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, fullName: e.target.value }));
                    setFormErrors((prev) => ({ ...prev, fullName: undefined }));
                  }}
                  placeholder="Contoh: Nadia Putri"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DDD6C9] bg-white px-3 text-[14px] text-[#15221E] focus:border-[#16362E] focus:outline-none"
                />
                {formErrors.fullName && (
                  <p className="mt-1 text-[12px] text-[#B94A27]">{formErrors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-[12px] font-semibold text-[#15221E]"
                >
                  Nomor WhatsApp Aktif *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, phone: e.target.value }));
                    setFormErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="Contoh: 081234567890"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DDD6C9] bg-white px-3 text-[14px] text-[#15221E] focus:border-[#16362E] focus:outline-none"
                />
                {formErrors.phone && (
                  <p className="mt-1 text-[12px] text-[#B94A27]">{formErrors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-[12px] font-semibold text-[#15221E]"
                >
                  Alamat Pengiriman Lengkap *
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  value={form.address}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, address: e.target.value }));
                    setFormErrors((prev) => ({ ...prev, address: undefined }));
                  }}
                  placeholder="Jalan, nomor rumah, kelurahan, kecamatan, kota, dan kode pos"
                  className="mt-1.5 w-full rounded-lg border border-[#DDD6C9] bg-white p-3 text-[14px] text-[#15221E] focus:border-[#16362E] focus:outline-none"
                />
                {formErrors.address && (
                  <p className="mt-1 text-[12px] text-[#B94A27]">{formErrors.address}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-note"
                  className="block text-[12px] font-semibold text-[#15221E]"
                >
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  id="checkout-note"
                  type="text"
                  value={form.note}
                  onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                  placeholder="Contoh: Permintaan bungkus hadiah atau waktu kirim"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DDD6C9] bg-white px-3 text-[14px] text-[#15221E] focus:border-[#16362E] focus:outline-none"
                />
              </div>

              <div className="rounded-lg border border-[#C79A4B]/35 bg-[#F1E8DC]/75 p-3.5 text-[12px] leading-relaxed text-[#4A5954]">
                Membuka WhatsApp tidak secara otomatis memotong stok atau menyelesaikan
                pembayaran. Konfirmasi pesanan, ongkos kirim, dan pembayaran dilakukan
                langsung bersama tim {brandName}.
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <p className="text-[13px] leading-relaxed text-[#4A5954]">
                Ringkasan pesanan Anda telah disusun. Periksa kembali rincian di bawah
                lalu tekan tombol untuk membuka WhatsApp bisnis {brandName}.
              </p>

              <pre className="whitespace-pre-wrap break-words rounded-xl border border-[#DDD6C9] bg-white p-4 font-sans text-[12px] leading-relaxed text-[#15221E]">
                {waPreviewMessage}
              </pre>

              <div className="rounded-lg border border-[#16362E]/20 bg-[#E6EDE9] p-3.5 text-[12px] leading-relaxed text-[#15221E]">
                Status: <strong>Menunggu konfirmasi toko</strong>. Pembayaran dan ongkos
                kirim akan diinformasikan oleh admin setelah pesan diterima.
              </div>
            </div>
          )}
        </div>

        {/* Footer Totals & Primary CTA */}
        {cart.length > 0 && (
          <div className="border-t border-[#DDD6C9] bg-white px-5 py-4">
            <div className="space-y-1.5 text-[13px] tabular-nums">
              {summary.savings > 0 ? (
                <>
                  <div className="flex justify-between text-[#4A5954]">
                    <span>Harga normal ({summary.totalItems} item)</span>
                    <span>{formatRupiah(summary.subtotal + summary.savings)}</span>
                  </div>
                  <div className="flex justify-between font-medium text-[#B94A27]">
                    <span>Diskon katalog</span>
                    <span>−{formatRupiah(summary.savings)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-[#4A5954]">
                  <span>Subtotal ({summary.totalItems} item)</span>
                  <span>{formatRupiah(summary.subtotal)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#DDD6C9] pt-2 text-[15px] font-semibold text-[#15221E]">
                <span>Total Produk</span>
                <span className="text-[#16362E]">{formatRupiah(summary.total)}</span>
              </div>
              <p className="text-[11px] text-[#4A5954]">
                Belum termasuk ongkos kirim (dikonfirmasi via WhatsApp).
              </p>
            </div>

            {step === "cart" && (
              <button
                type="button"
                onClick={() => setStep("checkout")}
                className="mt-4 flex h-12 w-full items-center justify-center rounded-lg bg-[#B94A27] text-[13px] font-semibold text-[#FAF7F2] shadow-sm transition-colors hover:bg-[#9C3C1E]"
              >
                Checkout via WhatsApp
              </button>
            )}

            {step === "checkout" && (
              <button
                type="submit"
                form="wa-checkout-form"
                className="mt-4 flex h-12 w-full items-center justify-center rounded-lg bg-[#16362E] text-[13px] font-semibold text-[#FAF7F2] shadow-sm transition-colors hover:bg-[#0F2721]"
              >
                Buat Ringkasan Pesanan
              </button>
            )}

            {step === "ready" && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#B94A27] text-[13px] font-semibold text-[#FAF7F2] shadow-sm transition-colors hover:bg-[#9C3C1E]"
              >
                Buka WhatsApp Sekarang
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
