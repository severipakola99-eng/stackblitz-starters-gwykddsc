"use client";

import React, { useCallback, useRef, useState } from "react";
import { Part, QuoteState, WORK_STEPS, WorkStep } from "@/lib/types";
import {
  stepCost,
  partTotalForMoq,
  calcMaterialCost,
  calcSurfaceCost,
  calcPemCost,
  ensurePartDefaults,
  DEFAULT_SURFACE_SPEC,
  DEFAULT_PEM_SPEC,
} from "@/lib/calculations";
import MaterialModal from "./MaterialModal";
import SurfaceModal from "./SurfaceModal";
import PemModal from "./PemModal";

interface Props {
  state: QuoteState;
  onChange: (next: QuoteState) => void;
}

const DEFAULT_BATCH_SIZE = 20;

const fmtEur = (n: number) =>
  n.toLocaleString("fi-FI", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const parseDecimal = (raw: string) => {
  const parsed = parseFloat(raw.replace(",", "."));
  return Number.isNaN(parsed) ? 0 : parsed;
};

export default function QuoteTable({ state, onChange }: Props) {
  const tableRef = useRef<HTMLTableElement>(null);
  const [matModal, setMatModal] = useState<string | null>(null);
  const [surfaceModal, setSurfaceModal] = useState<string | null>(null);
  const [pemModal, setPemModal] = useState<string | null>(null);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    const cell = e.currentTarget.closest("td");
    const row = cell?.closest("tr");
    const table = tableRef.current;

    if (!table || !cell || !row) return;

    if (e.key === "Enter" || e.key === "ArrowDown") {
      e.preventDefault();

      const rows = Array.from(table.querySelectorAll("tr[data-step]"));
      const rowIdx = rows.indexOf(row as HTMLTableRowElement);
      const nextRow = rows[rowIdx + 1];

      if (nextRow) {
        const colIdx = Array.from(row.querySelectorAll("td[data-nav]")).indexOf(cell);
        const target = nextRow.querySelectorAll("td[data-nav]")[colIdx] as
          | HTMLElement
          | undefined;

        target?.querySelector("input")?.focus();
      }
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();

      const rows = Array.from(table.querySelectorAll("tr[data-step]"));
      const rowIdx = rows.indexOf(row as HTMLTableRowElement);
      const prevRow = rows[rowIdx - 1];

      if (prevRow) {
        const colIdx = Array.from(row.querySelectorAll("td[data-nav]")).indexOf(cell);
        const target = prevRow.querySelectorAll("td[data-nav]")[colIdx] as
          | HTMLElement
          | undefined;

        target?.querySelector("input")?.focus();
      }
    }
  }, []);

  const updateStep = (
    partId: string,
    step: WorkStep,
    field: "unitCost" | "time",
    raw: string
  ) => {
    const val = parseDecimal(raw);

    onChange({
      ...state,
      parts: state.parts.map((p) =>
        p.id === partId
          ? {
              ...ensurePartDefaults(p),
              steps: {
                ...ensurePartDefaults(p).steps,
                [step]: {
                  ...ensurePartDefaults(p).steps[step],
                  [field]: val,
                },
              },
            }
          : p
      ),
    });
  };

  const updatePartField = (partId: string, field: keyof Part, raw: string) => {
    const val = field === "name" || field === "note" ? raw : parseDecimal(raw);

    onChange({
      ...state,
      parts: state.parts.map((p) =>
        p.id === partId ? { ...ensurePartDefaults(p), [field]: val } : p
      ),
    });
  };

  const addPart = () => {
    const newPart: Part = {
      id: `p${Date.now()}`,
      name: `Nimike ${state.parts.length + 1}`,
      qtyPerAssembly: 1,
      batchSize: DEFAULT_BATCH_SIZE,
      note: "",
      materialSpec: {
        material: "S355-teräs",
        thickness: 3,
        length: 200,
        width: 100,
        density: 7.85,
        pricePerKg: 0.8,
        scrapPricePerKg: 0.15,
        useManualPrice: false,
      },
      surfaceSpec: DEFAULT_SURFACE_SPEC,
      pemSpec: DEFAULT_PEM_SPEC,
      steps: Object.fromEntries(
        WORK_STEPS.map((s) => [s, { unitCost: 0, time: 0 }])
      ) as Record<WorkStep, { unitCost: number; time: number }>,
    };

    onChange({ ...state, parts: [...state.parts, newPart] });
  };

  const removePart = (id: string) => {
    onChange({
      ...state,
      parts: state.parts.filter((p) => p.id !== id),
    });
  };

  const NumInput = ({
    value,
    onChange: onCh,
    placeholder,
    disabled,
  }: {
    value: number;
    onChange: (v: string) => void;
    placeholder?: string;
    disabled?: boolean;
  }) => (
    <input
      type="text"
      inputMode="decimal"
      defaultValue={value === 0 ? "" : String(value).replace(".", ",")}
      key={value}
      placeholder={placeholder ?? "0"}
      disabled={disabled}
      onBlur={(e) => onCh(e.target.value)}
      onKeyDown={handleKeyDown}
      className={`
        w-full bg-transparent text-right text-sm font-mono
        placeholder-zinc-600 text-zinc-100
        border-0 outline-none rounded px-1 py-0.5 transition-colors
        ${
          disabled
            ? "opacity-30 cursor-not-allowed"
            : "focus:bg-blue-950/60 focus:ring-1 focus:ring-blue-500"
        }
      `}
    />
  );

  const modalPart = state.parts.find((p) => p.id === matModal);
  const surfacePart = state.parts.find((p) => p.id === surfaceModal);
  const pemPart = state.parts.find((p) => p.id === pemModal);

  return (
    <>
      {matModal && modalPart && (
        <MaterialModal
          partName={modalPart.name}
          spec={ensurePartDefaults(modalPart).materialSpec}
          onSave={(spec) =>
            onChange({
              ...state,
              parts: state.parts.map((p) =>
                p.id === matModal
                  ? { ...ensurePartDefaults(p), materialSpec: spec }
                  : p
              ),
            })
          }
          onClose={() => setMatModal(null)}
        />
      )}

      {surfaceModal && surfacePart && (
        <SurfaceModal
          partName={surfacePart.name}
          spec={ensurePartDefaults(surfacePart).surfaceSpec}
          onSave={(spec) =>
            onChange({
              ...state,
              parts: state.parts.map((p) =>
                p.id === surfaceModal
                  ? { ...ensurePartDefaults(p), surfaceSpec: spec }
                  : p
              ),
            })
          }
          onClose={() => setSurfaceModal(null)}
        />
      )}

      {pemModal && pemPart && (
        <PemModal
          partName={pemPart.name}
          spec={ensurePartDefaults(pemPart).pemSpec}
          onSave={(spec) =>
            onChange({
              ...state,
              parts: state.parts.map((p) =>
                p.id === pemModal
                  ? { ...ensurePartDefaults(p), pemSpec: spec }
                  : p
              ),
            })
          }
          onClose={() => setPemModal(null)}
        />
      )}

      <div className="overflow-x-auto rounded-lg border border-zinc-700">
        <table
          ref={tableRef}
          className="min-w-max border-collapse text-sm"
          style={{ tableLayout: "fixed" }}
        >
          <colgroup>
            <col style={{ width: 130 }} />
            {state.parts.map((_, i) => (
              <React.Fragment key={i}>
                <col style={{ width: 90 }} />
                <col style={{ width: 90 }} />
                <col style={{ width: 90 }} />
                <col style={{ width: 20 }} />
              </React.Fragment>
            ))}
            <col style={{ width: 110 }} />
          </colgroup>

          <thead>
            <tr className="bg-zinc-900 border-b border-zinc-700">
              <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Työvaihe
              </th>

              {state.parts.map((rawPart) => {
                const part = ensurePartDefaults(rawPart);

                return (
                  <React.Fragment key={part.id}>
                    <th colSpan={3} className="px-2 py-2 text-center border-l border-zinc-700">
                      <div className="flex flex-col items-center gap-1 justify-center">
                        <div className="flex items-center gap-1 justify-center">
                          <input
                            type="text"
                            value={part.name}
                            onChange={(e) =>
                              updatePartField(part.id, "name", e.target.value)
                            }
                            className="bg-transparent text-center font-semibold text-zinc-100 border-0 outline-none focus:bg-blue-950/60 focus:ring-1 focus:ring-blue-500 rounded px-1 w-28 text-sm"
                          />

                          <button
                            onClick={() => removePart(part.id)}
                            className="text-zinc-600 hover:text-red-400 text-xs ml-1 transition-colors"
                            title="Poista nimike"
                          >
                            ✕
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-zinc-500">
                            Tuotanto
                          </span>

                          <input
                            type="text"
                            inputMode="numeric"
                            defaultValue={part.batchSize}
                            key={`batch-${part.id}-${part.batchSize}`}
                            onBlur={(e) =>
                              updatePartField(part.id, "batchSize", e.target.value)
                            }
                            className="w-14 bg-zinc-800 text-center text-xs text-amber-400 font-mono border border-zinc-600 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
                          />

                          <span className="text-[10px] text-zinc-500">kpl</span>
                        </div>
                      </div>
                    </th>
                    <th />
                  </React.Fragment>
                );
              })}

              <th className="px-2 py-2">
                <button
                  onClick={addPart}
                  className="text-xs bg-blue-700 hover:bg-blue-600 text-white px-2 py-1 rounded transition-colors whitespace-nowrap"
                >
                  + Nimike
                </button>
              </th>
            </tr>

            <tr className="bg-zinc-900 border-b-2 border-zinc-600">
              <th className="px-3 py-1 text-left text-[11px] text-zinc-500" />

              {state.parts.map((rawPart) => {
                const part = ensurePartDefaults(rawPart);

                return (
                  <React.Fragment key={part.id}>
                    <th className="px-2 py-1 text-right text-[11px] text-zinc-500 border-l border-zinc-700">
                      €/h
                    </th>
                    <th className="px-2 py-1 text-right text-[11px] text-zinc-500">
                      aika
                    </th>
                    <th className="px-2 py-1 text-right text-[11px] text-zinc-500">
                      yht €/kpl
                    </th>
                    <th className="bg-zinc-950" />
                  </React.Fragment>
                );
              })}

              <th />
            </tr>
          </thead>

          <tbody>
            {WORK_STEPS.map((step, si) => {
              const isEven = si % 2 === 0;

              return (
                <tr
                  key={step}
                  data-step={step}
                  className={`border-b border-zinc-800 group ${
                    isEven ? "bg-zinc-900/50" : "bg-zinc-900/20"
                  } hover:bg-zinc-800/60 transition-colors`}
                >
                  <td className="px-3 py-1.5 text-xs font-medium text-zinc-300 whitespace-nowrap select-none">
                    {step}
                  </td>

                  {state.parts.map((rawPart) => {
                    const part = ensurePartDefaults(rawPart);
                    const isMat = step === "Materiaali";
                    const isSurface = step === "Pintakäsittely";
                    const isPem = step === "PEM";

                    const autoMat = isMat && !part.materialSpec.useManualPrice;
                    const autoSurface =
                      isSurface && !part.surfaceSpec.useManualPrice;
                    const autoPem = isPem && !part.pemSpec.useManualPrice;

                    const cost = stepCost(part, step);

                    return (
                      <React.Fragment key={part.id}>
                        <td data-nav className="border-l border-zinc-800 px-1 py-0.5">
                          {isMat ? (
                            autoMat ? (
                              <button
                                onClick={() => setMatModal(part.id)}
                                className="w-full text-right text-xs font-mono px-1 py-0.5 rounded text-blue-400 hover:text-blue-300 hover:bg-blue-950/40 transition-colors"
                                title="Avaa materiaaliasetus"
                              >
                                {part.materialSpec.material.split("-")[0]} ▸
                              </button>
                            ) : (
                              <NumInput
                                value={part.steps[step].unitCost}
                                onChange={(v) =>
                                  updateStep(part.id, step, "unitCost", v)
                                }
                                placeholder="€/kpl"
                              />
                            )
                          ) : isSurface ? (
                            autoSurface ? (
                              <button
                                onClick={() => setSurfaceModal(part.id)}
                                className="w-full text-right text-xs font-mono px-1 py-0.5 rounded text-blue-400 hover:text-blue-300 hover:bg-blue-950/40 transition-colors"
                                title="Avaa pintakäsittelyasetus"
                              >
                                {part.surfaceSpec.treatment} ▸
                              </button>
                            ) : (
                              <NumInput
                                value={part.steps[step].unitCost}
                                onChange={(v) =>
                                  updateStep(part.id, step, "unitCost", v)
                                }
                                placeholder="€/kpl"
                              />
                            )
                          ) : isPem ? (
                            autoPem ? (
                              <button
                                onClick={() => setPemModal(part.id)}
                                className="w-full text-right text-xs font-mono px-1 py-0.5 rounded text-blue-400 hover:text-blue-300 hover:bg-blue-950/40 transition-colors"
                                title="Avaa PEM-asetus"
                              >
                                PEM {part.pemSpec.quantityPerUnit} kpl ▸
                              </button>
                            ) : (
                              <NumInput
                                value={part.steps[step].unitCost}
                                onChange={(v) =>
                                  updateStep(part.id, step, "unitCost", v)
                                }
                                placeholder="€/kpl"
                              />
                            )
                          ) : (
                            <NumInput
                              value={part.steps[step].unitCost}
                              onChange={(v) =>
                                updateStep(part.id, step, "unitCost", v)
                              }
                              placeholder={step === "Aloitus" ? "€/erä" : "€/h"}
                            />
                          )}
                        </td>

                        <td data-nav className="px-1 py-0.5">
                          <NumInput
                            value={part.steps[step].time}
                            onChange={(v) => updateStep(part.id, step, "time", v)}
                            placeholder={step === "Aloitus" ? "1" : "h"}
                            disabled={autoMat || autoSurface || autoPem}
                          />
                        </td>

                        <td className="px-2 py-1.5 text-right text-xs font-mono text-zinc-300">
                          {cost > 0 ? (
                            fmtEur(cost)
                          ) : autoMat ? (
                            <span className="text-blue-400">
                              {fmtEur(calcMaterialCost(part))}
                            </span>
                          ) : autoSurface ? (
                            <span className="text-blue-400">
                              {fmtEur(calcSurfaceCost(part))}
                            </span>
                          ) : autoPem ? (
                            <span className="text-blue-400">
                              {fmtEur(calcPemCost(part))}
                            </span>
                          ) : (
                            <span className="text-zinc-700">—</span>
                          )}
                        </td>

                        <td className="bg-zinc-950/60" />
                      </React.Fragment>
                    );
                  })}

                  <td />
                </tr>
              );
            })}

            <tr className="border-t-2 border-zinc-500 bg-zinc-800/80 font-semibold">
              <td className="px-3 py-2 text-xs text-zinc-200 uppercase tracking-wider">
                Yhteensä
                <span className="block text-[10px] text-zinc-500 font-normal">
                  Sarakekohtainen tuotantokoko
                </span>
              </td>

              {state.parts.map((rawPart) => {
                const part = ensurePartDefaults(rawPart);
                const total = partTotalForMoq(part);
                const unit = part.batchSize > 0 ? total / part.batchSize : 0;

                return (
                  <React.Fragment key={part.id}>
                    <td
                      colSpan={3}
                      className="px-2 py-2 text-right text-sm font-mono text-amber-400 border-l border-zinc-600"
                    >
                      <span>{fmtEur(total)} €</span>

                      <span className="block text-[10px] text-zinc-500 font-normal">
                        {part.batchSize} kpl · á {fmtEur(unit)} €
                      </span>
                    </td>
                    <td className="bg-zinc-950/60" />
                  </React.Fragment>
                );
              })}

              <td />
            </tr>

            <tr className="border-t border-zinc-800 bg-zinc-900/30">
              <td className="px-3 py-1.5 text-[11px] text-zinc-600 select-none">
                Huom.
              </td>

              {state.parts.map((rawPart) => {
                const part = ensurePartDefaults(rawPart);

                return (
                  <React.Fragment key={part.id}>
                    <td colSpan={3} className="px-2 py-1 border-l border-zinc-800">
                      <input
                        type="text"
                        value={part.note}
                        onChange={(e) =>
                          updatePartField(part.id, "note", e.target.value)
                        }
                        placeholder="vapaa kommentti..."
                        className="w-full bg-transparent text-xs text-zinc-500 placeholder-zinc-700 border-0 outline-none focus:text-zinc-300"
                      />
                    </td>
                    <td className="bg-zinc-950/60" />
                  </React.Fragment>
                );
              })}

              <td />
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}