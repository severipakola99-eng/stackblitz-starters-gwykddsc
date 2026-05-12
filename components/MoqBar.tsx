"use client";

interface Props {
  moq: number;
  onChange: (moq: number) => void;
}

export default function MoqBar({ moq, onChange }: Props) {
  return (
    <div className="flex items-center gap-3 bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2">
      <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
        Tuotantokoko
      </span>

      <input
        type="text"
        inputMode="numeric"
        defaultValue={moq}
        key={moq}
        onBlur={(e) => {
          const v = parseInt(e.target.value.replace(/\D/g, ""), 10);
          if (v > 0) onChange(v);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        className="
          w-20 bg-zinc-900 border border-zinc-600 rounded px-2 py-1
          text-center font-mono text-amber-400 text-sm
          focus:outline-none focus:ring-1 focus:ring-amber-500
        "
      />

      <span className="text-xs text-zinc-500">kpl</span>
    </div>
  );
}