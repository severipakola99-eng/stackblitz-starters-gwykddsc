"use client";

import { useState, useEffect } from "react";
import { mockQuote } from "@/lib/mockData";
import { QuoteState } from "@/lib/types";
import QuoteTable from "@/components/QuoteTable";
import SummaryBar from "@/components/SummaryBar";

const STORAGE_KEY = "tarjouslaskenta_v1";

export default function Home() {
  const [state, setState] = useState<QuoteState>(mockQuote);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setSaved(true);

      const t = setTimeout(() => setSaved(false), 1500);
      return () => clearTimeout(t);
    } catch {}
  }, [state]);

  const updateMargin = (marginPercent: number) =>
    setState((s) => ({ ...s, marginPercent }));

  const handlePrint = () => window.print();

  const handleSaveFile = () => {
    const safeQuoteNumber = state.quoteNumber || "LT0000";
    const safeCustomer = state.customer || "asiakas";

    const fileName = `${safeQuoteNumber}-${safeCustomer}`
      .replace(/\s+/g, "-")
      .replace(/[^a-zA-Z0-9åäöÅÄÖ_-]/g, "");

    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName}.json`;
    a.click();

    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (confirm("Nollaa kaikki tiedot oletusarvoihin?")) {
      setState(mockQuote);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; color: black !important; }
          main { background: white !important; color: black !important; }
          input { border: none !important; background: transparent !important; color: black !important; }
          table { color: black !important; }
          .print-page { padding: 20px; }
        }
      `}</style>

      <main className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8 print-page">
        <div className="mb-6 flex flex-wrap items-start gap-4 justify-between">
          <div className="flex-1 min-w-64">
            <input
              type="text"
              value={state.projectName}
              onChange={(e) =>
                setState((s) => ({ ...s, projectName: e.target.value }))
              }
              className="
                text-2xl font-bold bg-transparent border-0 border-b border-transparent
                focus:border-zinc-600 outline-none text-zinc-100 w-full max-w-sm
              "
            />

            <input
              type="text"
              value={state.customer}
              onChange={(e) =>
                setState((s) => ({ ...s, customer: e.target.value }))
              }
              placeholder="Yritys"
              className="
                block mt-1 text-sm bg-transparent text-zinc-400
                border-0 border-b border-transparent focus:border-zinc-600
                outline-none w-60
              "
            />

            <div className="flex gap-4 mt-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-zinc-600 uppercase tracking-wider">
                  Nro
                </span>

                <input
                  type="text"
                  value={state.quoteNumber}
                  onChange={(e) =>
                    setState((s) => ({ ...s, quoteNumber: e.target.value }))
                  }
                  className="
                    text-xs bg-transparent text-zinc-400 border-b border-zinc-700
                    focus:border-zinc-500 outline-none w-36
                  "
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-zinc-600 uppercase tracking-wider">
                  Pvm
                </span>

                <input
                  type="date"
                  value={state.quoteDate}
                  onChange={(e) =>
                    setState((s) => ({ ...s, quoteDate: e.target.value }))
                  }
                  className="
                    text-xs bg-transparent text-zinc-400 border-b border-zinc-700
                    focus:border-zinc-500 outline-none
                    [color-scheme:dark]
                  "
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2 no-print">
            <div className="flex gap-2">
              {saved && (
                <span className="text-[11px] text-green-500 self-center">
                  ✓ Tallennettu selaimeen
                </span>
              )}

              <button
                onClick={handleSaveFile}
                className="
                  text-xs bg-blue-700 hover:bg-blue-600 text-white
                  px-3 py-1.5 rounded transition-colors
                "
              >
                💾 Tallenna
              </button>

              <button
                onClick={handlePrint}
                className="
                  text-xs bg-zinc-700 hover:bg-zinc-600 text-zinc-200
                  px-3 py-1.5 rounded transition-colors
                "
              >
                🖨 Tulosta / PDF
              </button>

              <button
                onClick={handleReset}
                className="
                  text-xs bg-zinc-800 hover:bg-red-900 text-zinc-500
                  hover:text-red-300 px-3 py-1.5 rounded transition-colors
                "
              >
                Nollaa
              </button>
            </div>
          </div>
        </div>

        <QuoteTable state={state} onChange={setState} />

        <SummaryBar state={state} onMarginChange={updateMargin} />

        <p className="mt-4 text-[11px] text-zinc-700 text-right no-print">
          Jokaisella nimikkeellä on oma tuotantokoko · Tab / Enter / ↑↓ navigoi soluissa · Muutokset tallentuvat automaattisesti selaimeen
        </p>
      </main>
    </>
  );
}