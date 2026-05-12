"use client";

import { useState } from "react";
import { MaterialSpec, MATERIALS } from "@/lib/types";
import { calcMaterialWeightKg } from "@/lib/calculations";

interface Props {
  partName: string;
  spec: MaterialSpec;
  onSave: (spec: MaterialSpec) => void;
  onClose: () => void;
}

export default function MaterialModal({ partName, spec, onSave, onClose }: Props) {
  const [local, setLocal] = useState<MaterialSpec>({ ...spec });

  const weight = calcMaterialWeightKg(local);
  const estimatedCost = local.useManualPrice
    ? null
    : (() => {
        const waste = weight * 0.016;
        const gross = weight + waste;
        return gross * local.pricePerKg - waste * local.scrapPricePerKg;
      })();

  const set = (field: keyof MaterialSpec, value: any) =>
    setLocal((s) => ({ ...s, [field]: value }));

  const selectMaterial = (name: string) => {
    const m = MATERIALS.find((m) => m.name === name);
    if (m) {
      setLocal((s) => ({
        ...s,
        material: m.name,
        density: m.density,
        pricePerKg: m.pricePerKg,
        scrapPricePerKg: m.scrapPerKg,
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 w-full max-w-md shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-sm font-semibold text-zinc-200">
            Materiaali — <span className="text-amber-400">{partName}</span>
          </h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">✕</button>
        </div>

        {/* Manuaalinen vs automaattinen */}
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
            Syötä hinta käsin
          </button>
        </div>

        {!local.useManualPrice ? (
          <div className="space-y-3">
            {/* Materiaali valinta */}
            <div>
              <label className="text-[11px] text-zinc-500 uppercase tracking-wider block mb-1">
                Materiaali
              </label>
              <select
                value={local.material}
                onChange={(e) => selectMaterial(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1.5 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {MATERIALS.map((m) => (
                  <option key={m.name} value={m.name}>{m.name}</option>
                ))}
              </select>
            </div>

            {/* Mitat */}
            <div className="grid grid-cols-3 gap-2">
              {(["thickness", "length", "width"] as const).map((field) => (
                <div key={field}>
                  <label className="text-[11px] text-zinc-500 block mb-1">
                    {field === "thickness" ? "Paksuus (mm)" : field === "length" ? "Pituus (mm)" : "Leveys (mm)"}
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    defaultValue={local[field]}
                    key={local[field]}
                    onBlur={(e) => set(field, parseFloat(e.target.value) || 0)}
                    className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-sm font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              ))}
            </div>

            {/* Tiheys ja hinnat */}
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] text-zinc-500 block mb-1">Tiheys (g/cm³)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  defaultValue={local.density}
                  key={local.density}
                  onBlur={(e) => set("density", parseFloat(e.target.value) || 0)}
                  className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-sm font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-500 block mb-1">Hinta (€/kg)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  defaultValue={local.pricePerKg}
                  key={local.pricePerKg}
                  onBlur={(e) => set("pricePerKg", parseFloat(e.target.value) || 0)}
                  className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-sm font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-500 block mb-1">Romu (€/kg)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  defaultValue={local.scrapPricePerKg}
                  key={local.scrapPricePerKg}
                  onBlur={(e) => set("scrapPricePerKg", parseFloat(e.target.value) || 0)}
                  className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-sm font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Laskuri */}
            <div className="bg-zinc-800/60 rounded p-3 text-xs space-y-1">
              <div className="flex justify-between text-zinc-400">
                <span>Paino (netto)</span>
                <span className="font-mono">{weight.toFixed(4)} kg</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Hukka (~1.6%)</span>
                <span className="font-mono">{(weight * 0.016).toFixed(4)} kg</span>
              </div>
              <div className="flex justify-between text-zinc-200 font-semibold border-t border-zinc-700 pt-1 mt-1">
                <span>Materiaalikustannus</span>
                <span className="font-mono text-amber-400">
                  {estimatedCost?.toFixed(4) ?? "—"} €/kpl
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-xs text-zinc-500 py-2">
            Käytä taulukon Materiaali-rivin €/yks ja aika-kenttiä syöttääksesi hinta manuaalisesti.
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
            onClick={() => { onSave(local); onClose(); }}
            className="text-xs px-4 py-1.5 bg-blue-700 hover:bg-blue-600 rounded text-white transition-colors"
          >
            Tallenna
          </button>
        </div>
      </div>
    </div>
  );
}
