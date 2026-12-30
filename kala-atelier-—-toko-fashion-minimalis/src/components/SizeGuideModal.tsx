import { useEffect, useState } from "react";
import { X } from "lucide-react";

interface SizeGuideTable {
  title: string;
  columns: string[];
  rows: string[][];
}

interface SizeGuideModalProps {
  isOpen: boolean;
  initialTab?: "tops" | "bottoms";
  onClose: () => void;
  sizeGuide: {
    note: string;
    tops: SizeGuideTable;
    bottoms: SizeGuideTable;
  };
}

export function SizeGuideModal({
  isOpen,
  initialTab = "tops",
  onClose,
  sizeGuide,
}: SizeGuideModalProps) {
  const [tab, setTab] = useState<"tops" | "bottoms">(initialTab);

  useEffect(() => {
    if (isOpen) setTab(initialTab);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeTable = tab === "tops" ? sizeGuide.tops : sizeGuide.bottoms;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#15221E]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#FAF7F2] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#DDD6C9] pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.1em] text-[#B94A27] uppercase">
              Referensi Pengukuran
            </p>
            <h2
              id="size-guide-title"
              className="mt-1 font-serif text-[28px] font-semibold leading-tight text-[#15221E]"
            >
              Panduan Ukuran
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan ukuran"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#15221E] transition-colors hover:bg-[#E6EDE9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Interactive segmented category tabs */}
        <div className="mt-5 inline-flex rounded-lg bg-[#E6EDE9] p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "tops"}
            onClick={() => setTab("tops")}
            className={`rounded-md px-4 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === "tops"
                ? "bg-[#16362E] text-[#FAF7F2] shadow-xs"
                : "text-[#4A5954] hover:text-[#16362E]"
            }`}
          >
            Atasan &amp; Outerwear
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "bottoms"}
            onClick={() => setTab("bottoms")}
            className={`rounded-md px-4 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === "bottoms"
                ? "bg-[#16362E] text-[#FAF7F2] shadow-xs"
                : "text-[#4A5954] hover:text-[#16362E]"
            }`}
          >
            Celana Panjang
          </button>
        </div>

        <h3 className="mt-5 text-[14px] font-semibold text-[#15221E]">
          {activeTable.title}
        </h3>

        <div className="mt-3 overflow-x-auto rounded-xl border border-[#DDD6C9] bg-white">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#DDD6C9] bg-[#F1E8DC]/75">
                {activeTable.columns.map((col) => (
                  <th
                    key={col}
                    className="px-4 py-3 font-semibold text-[#16362E] whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {activeTable.rows.map((row) => (
                <tr key={row[0]} className="border-b border-[#DDD6C9]/65 last:border-b-0">
                  {row.map((cell, idx) => (
                    <td
                      key={`${row[0]}-${idx}`}
                      className={`px-4 py-3 whitespace-nowrap ${
                        idx === 0 ? "font-semibold text-[#15221E]" : "text-[#4A5954]"
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-5 text-[13px] leading-relaxed text-[#4A5954]">
          {sizeGuide.note}
        </p>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg bg-[#16362E] px-5 text-[13px] font-semibold text-[#FAF7F2] transition-colors hover:bg-[#0F2721]"
          >
            Tutup Panduan
          </button>
        </div>
      </div>
    </div>
  );
}
