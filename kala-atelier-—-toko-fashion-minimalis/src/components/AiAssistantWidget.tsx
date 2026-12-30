import { useEffect, useRef, useState } from "react";
import { Loader2, MessageSquare, Send, X } from "lucide-react";
import type { ChatMessage, Product } from "../types/store";
import { formatRupiah } from "../utils/storeLogic";
import { ProductMedia } from "./ProductMedia";

interface AiAssistantWidgetProps {
  brandName: string;
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

const SUGGESTED_PROMPTS = [
  "Rekomendasi outfit warna bumi untuk kantor",
  "Pilihan pakaian bahan linen yang sejuk",
  "Panduan memilih ukuran celana",
];

export function AiAssistantWidget({
  brandName,
  products,
  onSelectProduct,
}: AiAssistantWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: `Halo, saya Konsultan Gaya ${brandName}. Ada yang bisa saya bantu terkait pilihan warna, bahan, ukuran, atau padu padan koleksi kami?`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isLoading]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const historyPayload = messages
      .filter((m) => m.id !== "welcome" && !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/recommendation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            text:
              data?.error ||
              "Layanan Konsultan Gaya sedang tidak tersedia. Silakan coba lagi sebentar lagi.",
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "assistant",
          text: data.reply || "Maaf, saya belum menemukan jawaban yang sesuai.",
          recommendations: Array.isArray(data.recommendations)
            ? data.recommendations
            : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `neterr-${Date.now()}`,
          role: "assistant",
          text: "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba kembali.",
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {/* Floating Chat Trigger */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Buka Konsultan Gaya AI"
          className="fixed bottom-5 right-5 z-30 flex h-12 items-center gap-2.5 rounded-full bg-[#16362E] px-5 text-[13px] font-semibold text-[#FAF7F2] shadow-[0_12px_30px_rgba(22,54,46,0.3)] transition-all hover:bg-[#0F2721] sm:bottom-6 sm:right-6"
        >
          <span className="h-2 w-2 rounded-full bg-[#C79A4B]" aria-hidden="true" />
          <MessageSquare className="h-4 w-4 stroke-[1.75]" />
          <span>Konsultan Gaya</span>
        </button>
      )}

      {/* Assistant Drawer */}
      {isOpen && (
        <div
          className="fixed inset-x-0 bottom-0 z-50 flex h-[82vh] flex-col overflow-hidden bg-[#FAF7F2] shadow-[0_20px_54px_rgba(21,34,30,0.32)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[580px] sm:w-[400px] sm:rounded-2xl sm:border sm:border-[#DDD6C9]"
          role="dialog"
          aria-label="Konsultan Gaya AI"
        >
          <div className="flex items-center justify-between bg-[#16362E] px-4 py-3.5 text-[#FAF7F2]">
            <div>
              <h2 className="text-[14px] font-semibold">Konsultan Gaya</h2>
              <p className="text-[11px] text-[#E6EDE9]/80">
                Rekomendasi berdasarkan katalog resmi {brandName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup Konsultan Gaya"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#FAF7F2]/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#16362E] text-[#FAF7F2]"
                      : msg.isError
                        ? "border border-[#B94A27]/30 bg-[#B94A27]/10 text-[#9C3C1E]"
                        : "border border-[#DDD6C9] bg-white text-[#15221E]"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="mt-2.5 flex w-full max-w-[92%] flex-col gap-2">
                    {msg.recommendations.map((rec) => {
                      const fullProduct = products.find((p) => p.id === rec.id);
                      return (
                        <button
                          key={rec.id}
                          type="button"
                          onClick={() => {
                            if (fullProduct) {
                              setIsOpen(false);
                              onSelectProduct(fullProduct);
                            }
                          }}
                          className="flex items-center gap-3 rounded-xl border border-[#DDD6C9] bg-white p-2 text-left transition-colors hover:border-[#16362E] hover:bg-[#E6EDE9]/30"
                        >
                          <div className="h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-[#F1E8DC]">
                            <ProductMedia
                              src={rec.image}
                              alt={rec.name}
                              plateStyle={rec.plateStyle || undefined}
                              plateColorHex={fullProduct?.colors[0]?.hex}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-semibold text-[#15221E]">
                              {rec.name}
                            </p>
                            <p className="text-[11px] text-[#4A5954]">
                              {rec.category} · Stok {rec.totalStock}
                            </p>
                            <p className="mt-0.5 text-[12px] font-semibold tabular-nums text-[#16362E]">
                              {formatRupiah(rec.price)}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-[12px] text-[#4A5954]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#B94A27]" />
                <span>Menyiapkan rekomendasi...</span>
              </div>
            )}

            {messages.length === 1 && !isLoading && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="rounded-lg border border-[#DDD6C9] bg-white px-3 py-1.5 text-left text-[12px] text-[#4A5954] transition-colors hover:border-[#16362E] hover:bg-[#E6EDE9] hover:text-[#16362E]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#DDD6C9] bg-white p-3"
          >
            <label htmlFor="ai-chat-input" className="sr-only">
              Tulis pertanyaan untuk Konsultan Gaya
            </label>
            <input
              id="ai-chat-input"
              type="text"
              value={input}
              maxLength={600}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanyakan warna, bahan, atau ukuran..."
              className="h-10 flex-1 rounded-lg border border-[#DDD6C9] bg-[#FAF7F2] px-3 text-[13px] text-[#15221E] placeholder:text-[#4A5954]/75 focus:border-[#16362E] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Kirim pertanyaan"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#B94A27] text-[#FAF7F2] transition-colors hover:bg-[#9C3C1E] disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
