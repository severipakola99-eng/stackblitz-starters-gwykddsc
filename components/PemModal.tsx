"use client";

import { useState } from "react";
import { PemSpec } from "@/lib/types";

interface Props {
  partName: string;
  spec: PemSpec;
  onSave: (spec: PemSpec) => void;
  onClose: () => void;
}

const parseDecimal = (raw: string) => {
  const parsed = parseFloat(raw.replace(",", "."));
  return Number.isNaN(parsed) ? 0 : parsed;
};

export default function PemModal({ partName, spec, onSave, onClose }: Props) {
  const [local, setLocal] = useState<PemSpec>({ ...spec });

  const set = (field: keyof PemSpec, value: any) =>
    setLocal((s) => ({ ...s, [field]: value }));

  const materialCost = local.quantityPerUnit * local.pricePerPem;
  const workSeconds = local.quantityPerUnit * local.secondsPerPem;
  const workCost = (workSeconds / 3600) * local.hourlyRate;
  const total = materialCost + workCost;

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 w-full max-w-md shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-sm font-semibold text-zinc-200">
            PEM — <span className="text-amber-400">{partName}</span>
          </h2>

          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-300"
          >
            ✕
          </button>
        </div>

        <div className="flex gap-3 mb-4">
          <button
            onClick={() => set("useManualPrice", false)}
            className={`flex-1 text-xs py-1.5 rounded border transition-colors ${
              !local.useManualPrice
                ? "bg-blue-700 border-blue-600 text-white"
                : "bg-zinc-800 border-zinc-700 text-zinc-400"
            }`}
          >
            Laske automaattisesti
          </button>

          <button
            onClick={() => set("useManualPrice", true)}
            className={`flex-1 text-xs py-1.5 rounded border transition-colors ${
              local.useManualPrice
                ? "bg-amber-700 border-amber-600 text-white"
                : "bg-zinc-800 border-zinc-700 text-zinc-400"
            }`}
          >
            Syötä käsin
          </button>
        </div>

        {!local.useManualPrice ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-zinc-500 block mb-1">
                  PEM määrä / tuote
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  defaultValue={local.quantityPerUnit}
                  key={`qty-${local.quantityPerUnit}`}
                  onBlur={(e) =>
                    set("quantityPerUnit", parseDecimal(e.target.value))
                  }
                  className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-sm font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-zinc-500 block mb-1">
                  PEM hinta €/kpl
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  defaultValue={local.pricePerPem}
                  key={`price-${local.pricePerPem}`}
                  onBlur={(e) =>
                    set("pricePerPem", parseDecimal(e.target.value))
                  }
                  className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-sm font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-zinc-500 block mb-1">
                  Työ s / PEM
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  defaultValue={local.secondsPerPem}
                  key={`seconds-${local.secondsPerPem}`}
                  onBlur={(e) =>
                    set("secondsPerPem", parseDecimal(e.target.value))
                  }
                  className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-sm font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-zinc-500 block mb-1">
                  Työhinta €/h
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  defaultValue={local.hourlyRate}
                  key={`hourly-${local.hourlyRate}`}
                  onBlur={(e) =>
                    set("hourlyRate", parseDecimal(e.target.value))
                  }
                  className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-sm font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="bg-zinc-800/60 rounded p-3 text-xs space-y-1">
              <div className="flex justify-between text-zinc-400">
                <span>PEM osat</span>
                <span className="font-mono">{materialCost.toFixed(2)} €</span>
              </div>

              <div className="flex justify-between text-zinc-400">
                <span>Työaika</span>
                <span className="font-mono">{workSeconds.toFixed(0)} s</span>
              </div>

              <div className="flex justify-between text-zinc-400">
                <span>PEM työ</span>
                <span className="font-mono">{workCost.toFixed(2)} €</span>
              </div>

              <div className="flex justify-between text-zinc-200 font-semibold border-t border-zinc-700 pt-1 mt-1">
                <span>PEM yhteensä</span>
                <span className="font-mono text-amber-400">
                  {total.toFixed(2)} €/kpl
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-xs text-zinc-500 py-2">
            Käytä taulukon PEM-rivin €/h ja aika-kenttiä syöttääksesi hinnan
            käsin. Esimerkiksi 1,50 €: syötä 1,5 ja 1.
          </div>
        )}

        <div className="flex justify-end gap-2 mt-5">
          <button
            onClick={onClose}
            className="text-xs px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-300 transition-colors"
          >
            Peruuta
          </button>

          <button
            onClick={() => {
              onSave(local);
              onClose();
            }}
            className="text-xs px-4 py-1.5 bg-blue-700 hover:bg-blue-600 rounded text-white transition-colors"
          >
            Tallenna
          </button>
        </div>
      </div>
    </div>
  );
}