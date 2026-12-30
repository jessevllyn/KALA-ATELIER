import type {
  CartItem,
  CatalogFilters,
  CheckoutErrors,
  CheckoutForm,
  Product,
} from "../types/store";

export function formatRupiah(amount: number): string {
  const numeric = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(numeric));
}

export function buildCartKey(productId: string, color: string, size: string): string {
  return `${productId}::${color.trim().toLowerCase()}::${size.trim().toUpperCase()}`;
}

export function getVariantStock(product: Product, color: string, size: string): number {
  const match = product.variants.find(
    (v) => v.color === color && v.size === size
  );
  return match ? Math.max(0, match.stock) : 0;
}

export function getTotalStock(product: Product): number {
  return product.variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);
}

export function isColorInStock(product: Product, color: string): boolean {
  return product.variants.some((v) => v.color === color && v.stock > 0);
}

export function isSizeInStock(product: Product, size: string, selectedColor?: string): boolean {
  return product.variants.some((v) => {
    const colorMatches = selectedColor ? v.color === selectedColor : true;
    return colorMatches && v.size === size && v.stock > 0;
  });
}

export function getDiscountPercent(price: number, compareAtPrice: number | null): number {
  if (!compareAtPrice || compareAtPrice <= price || compareAtPrice <= 0) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function filterAndSortProducts(products: Product[], filters: CatalogFilters): Product[] {
  const query = filters.search.trim().toLowerCase();
  const minVal = filters.minPrice.trim() !== "" ? Number(filters.minPrice) : null;
  const maxVal = filters.maxPrice.trim() !== "" ? Number(filters.maxPrice) : null;

  const filtered = products.filter((product) => {
    if (filters.category && filters.category !== "Semua") {
      const inCategory =
        product.category === filters.category ||
        product.collections.includes(filters.category);
      if (!inCategory) return false;
    }

    if (query) {
      const haystack = [
        product.name,
        product.sku,
        product.category,
        product.material,
        product.description,
        ...product.colors.map((c) => c.name),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (filters.size) {
      const hasAvailableSize = product.variants.some(
        (v) => v.size === filters.size && (!filters.inStockOnly || v.stock > 0)
      );
      if (!hasAvailableSize) return false;
    }

    if (filters.color) {
      const hasColor = product.colors.some((c) => c.name === filters.color);
      if (!hasColor) return false;
    }

    if (minVal !== null && Number.isFinite(minVal) && product.price < minVal) {
      return false;
    }

    if (maxVal !== null && Number.isFinite(maxVal) && maxVal > 0 && product.price > maxVal) {
      return false;
    }

    if (filters.inStockOnly && getTotalStock(product) <= 0) {
      return false;
    }

    if (filters.saleOnly && (!product.compareAtPrice || product.compareAtPrice <= product.price)) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sort) {
    case "price_asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "newest":
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case "popular":
      sorted.sort((a, b) => b.popularity - a.popularity);
      break;
    case "featured":
    default:
      break;
  }

  return sorted;
}

export interface CartMutationResult {
  cart: CartItem[];
  error?: string;
}

export function addCartItem(
  cart: CartItem[],
  product: Product,
  color: string,
  size: string,
  quantity: number
): CartMutationResult {
  if (!color) {
    return { cart, error: "Silakan pilih warna terlebih dahulu." };
  }
  if (!size) {
    return { cart, error: "Silakan pilih ukuran terlebih dahulu." };
  }

  const available = getVariantStock(product, color, size);
  if (available <= 0) {
    return { cart, error: "Maaf, kombinasi warna dan ukuran ini sedang habis." };
  }

  const safeQty = Math.max(1, Math.floor(Number(quantity) || 1));
  const key = buildCartKey(product.id, color, size);
  const existing = cart.find((item) => item.key === key);
  const nextQty = (existing ? existing.quantity : 0) + safeQty;

  if (nextQty > available) {
    return {
      cart,
      error: `Stok untuk ${product.name} (${color}, ${size}) tersisa ${available} pcs.`,
    };
  }

  const colorObj = product.colors.find((c) => c.name === color);

  if (existing) {
    return {
      cart: cart.map((item) =>
        item.key === key ? { ...item, quantity: nextQty } : item
      ),
    };
  }

  const newItem: CartItem = {
    key,
    productId: product.id,
    sku: product.sku,
    name: product.name,
    category: product.category,
    color,
    colorHex: colorObj?.hex || "#3A3A3A",
    size,
    unitPrice: product.price,
    compareAtPrice: product.compareAtPrice,
    quantity: safeQty,
    image: colorObj?.image || product.image,
    plateStyle: product.plateStyle || null,
  };

  return { cart: [...cart, newItem] };
}

export function updateCartItemQuantity(
  cart: CartItem[],
  cartKey: string,
  nextQty: number,
  products: Product[]
): CartMutationResult {
  const item = cart.find((entry) => entry.key === cartKey);
  if (!item) return { cart };

  if (nextQty <= 0) {
    return { cart: cart.filter((entry) => entry.key !== cartKey) };
  }

  const product = products.find((p) => p.id === item.productId);
  if (!product) return { cart };

  const stock = getVariantStock(product, item.color, item.size);
  if (nextQty > stock) {
    return {
      cart,
      error: `Maksimal stok tersedia untuk ${item.color} / ${item.size} adalah ${stock} pcs.`,
    };
  }

  return {
    cart: cart.map((entry) =>
      entry.key === cartKey ? { ...entry, quantity: Math.floor(nextQty) } : entry
    ),
  };
}

export function updateCartItemVariant(
  cart: CartItem[],
  oldKey: string,
  newColor: string,
  newSize: string,
  products: Product[]
): CartMutationResult {
  const item = cart.find((entry) => entry.key === oldKey);
  if (!item) return { cart };

  const product = products.find((p) => p.id === item.productId);
  if (!product) return { cart, error: "Produk tidak ditemukan." };

  const available = getVariantStock(product, newColor, newSize);
  if (available <= 0) {
    return { cart, error: `Varian ${newColor} / ${newSize} sedang habis.` };
  }

  const newKey = buildCartKey(product.id, newColor, newSize);
  if (newKey === oldKey) return { cart };

  const targetExisting = cart.find((entry) => entry.key === newKey);
  const combinedQty = item.quantity + (targetExisting ? targetExisting.quantity : 0);
  if (combinedQty > available) {
    return {
      cart,
      error: `Stok untuk ${newColor} / ${newSize} hanya tersisa ${available} pcs.`,
    };
  }

  const colorObj = product.colors.find((c) => c.name === newColor);
  if (targetExisting) {
    return {
      cart: cart
        .filter((entry) => entry.key !== oldKey)
        .map((entry) =>
          entry.key === newKey ? { ...entry, quantity: combinedQty } : entry
        ),
    };
  }

  return {
    cart: cart.map((entry) =>
      entry.key === oldKey
        ? {
            ...entry,
            key: newKey,
            color: newColor,
            colorHex: colorObj?.hex || entry.colorHex,
            image: colorObj?.image || product.image,
            size: newSize,
          }
        : entry
    ),
  };
}

export function removeCartItem(cart: CartItem[], cartKey: string): CartItem[] {
  return cart.filter((entry) => entry.key !== cartKey);
}

export function calculateCartSummary(cart: CartItem[]) {
  let totalItems = 0;
  let subtotal = 0;
  let savings = 0;

  for (const item of cart) {
    totalItems += item.quantity;
    subtotal += item.unitPrice * item.quantity;
    if (item.compareAtPrice && item.compareAtPrice > item.unitPrice) {
      savings += (item.compareAtPrice - item.unitPrice) * item.quantity;
    }
  }

  return {
    totalItems,
    subtotal,
    savings,
    total: subtotal,
  };
}

export function validateCheckoutForm(form: CheckoutForm): CheckoutErrors {
  const errors: CheckoutErrors = {};

  if (!form.fullName.trim() || form.fullName.trim().length < 2) {
    errors.fullName = "Masukkan nama lengkap penerima.";
  }

  const phoneDigits = form.phone.replace(/\D/g, "");
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    errors.phone = "Masukkan nomor WhatsApp aktif yang valid (9–15 digit).";
  }

  if (!form.address.trim() || form.address.trim().length < 10) {
    errors.address = "Masukkan alamat lengkap pengiriman termasuk kota dan kode pos.";
  }

  return errors;
}

export function buildWhatsAppOrderMessage(
  cart: CartItem[],
  customer: CheckoutForm,
  brandName: string
): string {
  const { totalItems, subtotal } = calculateCartSummary(cart);

  const itemLines = cart.map((item, idx) => {
    const lineTotal = item.unitPrice * item.quantity;
    return [
      `${idx + 1}. ${item.name} (${item.sku})`,
      `   Warna: ${item.color} | Ukuran: ${item.size}`,
      `   Jumlah: ${item.quantity} x ${formatRupiah(item.unitPrice)} = ${formatRupiah(lineTotal)}`,
    ].join("\n");
  });

  const lines = [
    `Halo ${brandName}, saya ingin mengajukan pemesanan berikut:`,
    "",
    ...itemLines,
    "",
    `Total Item: ${totalItems} pcs`,
    `Subtotal Produk: ${formatRupiah(subtotal)}`,
    "",
    "Data Pengiriman:",
    `Nama: ${customer.fullName.trim()}`,
    `No. WhatsApp: ${customer.phone.trim()}`,
    `Alamat: ${customer.address.trim()}`,
  ];

  if (customer.note.trim()) {
    lines.push(`Catatan: ${customer.note.trim()}`);
  }

  lines.push(
    "",
    "Mohon konfirmasi ketersediaan stok akhir, estimasi ongkos kirim, dan instruksi pembayaran. Terima kasih."
  );

  return lines.join("\n");
}

export function buildWhatsAppUrl(rawPhone: string, message: string): string {
  const digits = String(rawPhone).replace(/\D/g, "");
  const normalizedPhone = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}
