"use client";

import { QuoteState } from "@/lib/types";
import {
  projectTotal,
  partTotalForMoq,
  partTotalPerUnit,
  projectTotalWithMargin,
  marginEur,
  averageUnitCost,
  averageUnitPriceWithMargin,
  totalQuantity,
} from "@/lib/calculations";

interface Props {
  state: QuoteState;
  onMarginChange: (m: number) => void;
}

const eur = (n: number) =>
  n.toLocaleString("fi-FI", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " €";

export default function SummaryBar({ state, onMarginChange }: Props) {
  const costTotal = projectTotal(state);
  const sellTotal = projectTotalWithMargin(state);
  const margin = marginEur(state);
  const qtyTotal = totalQuantity(state);
  const avgCost = averageUnitCost(state);
  const avgSell = averageUnitPriceWithMargin(state);

  return (
    <div className="mt-4 rounded-lg border border-zinc-700 bg-zinc-800/60 overflow-hidden">
      <div className="px-4 py-3 grid gap-y-1">
        <div className="text-[11px] text-zinc-500 uppercase tracking-wider mb-1">
          Nimike-erittely
        </div>

        {state.parts.map((p) => (
          <div key={p.id} className="grid grid-cols-4 gap-2 text-xs text-zinc-300">
            <span>{p.name}</span>
            <span className="font-mono text-right">{p.batchSize} kpl</span>
            <span className="font-mono text-right">
              á {eur(partTotalPerUnit(p))}
            </span>
            <span className="font-mono text-right text-amber-400">
              {eur(partTotalForMoq(p))}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-zinc-700" />

      <div className="px-4 py-3 flex items-center gap-4 bg-zinc-900/40">
        <span className="text-[11px] text-zinc-500 uppercase tracking-wider">
          Kate-%
        </span>

        <input
          type="text"
          inputMode="decimal"
          defaultValue={state.marginPercent}
          key={state.marginPercent}
          onBlur={(e) => {
            const v = parseFloat(e.target.value.replace(",", "."));
            if (!isNaN(v) && v >= 0 && v < 100) onMarginChange(v);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          className="
            w-16 bg-zinc-800 border border-zinc-600 rounded px-2 py-1
            text-center font-mono text-green-400 text-sm
            focus:outline-none focus:ring-1 focus:ring-green-500
          "
        />

        <span className="text-xs text-zinc-500">%</span>

        <span className="ml-auto text-xs text-zinc-400">
          Kate yhteensä:{" "}
          <span className="font-mono text-green-400">{eur(margin)}</span>
        </span>
      </div>

      <div className="border-t border-zinc-700" />

      <div className="px-4 py-3 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <div className="text-[11px] text-zinc-500 uppercase tracking-wider">
            Kpl yhteensä
          </div>
          <div className="text-sm font-mono text-zinc-300">
            {qtyTotal} kpl
          </div>
        </div>

        <div>
          <div className="text-[11px] text-zinc-500 uppercase tracking-wider">
            Keskim. myynti á
          </div>
          <div className="text-lg font-mono font-bold text-blue-300">
            {eur(avgSell)}
          </div>
          <div className="text-[10px] text-zinc-600">
            omak. {eur(avgCost)}
          </div>
        </div>

        <div>
          <div className="text-[11px] text-zinc-500 uppercase tracking-wider">
            Omakustanne yhteensä
          </div>
          <div className="text-base font-mono font-semibold text-zinc-100">
            {eur(costTotal)}
          </div>
        </div>

        <div>
          <div className="text-[11px] text-zinc-500 uppercase tracking-wider">
            Myyntihinta yhteensä
          </div>
          <div className="text-xl font-mono font-bold text-amber-400">
            {eur(sellTotal)}
          </div>
        </div>
      </div>
    </div>
  );
}