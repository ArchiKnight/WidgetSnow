import { useState, type ReactNode } from "react";
import type { NumMeta, Settings } from "../settings";
import { windAngle } from "../settings";

export function CopyButton({ text, label = "Копировать" }: { text: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
      className="rounded-md bg-sky-500 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-sky-400"
    >
      {ok ? "Скопировано ✓" : label}
    </button>
  );
}

export function Section({ title, icon, children }: { title: string; icon: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-800/40">
      <h3 className="flex items-center gap-2 border-b border-slate-800 px-4 py-3 text-sm font-bold uppercase tracking-wide text-slate-300">
        <span>{icon}</span>
        {title}
      </h3>
      <div className="space-y-6 p-4">{children}</div>
    </section>
  );
}

export function NumberField({
  meta,
  value,
  base,
  settings,
  onChange,
}: {
  meta: NumMeta;
  value: number;
  base: number;
  settings: Settings;
  onChange: (v: number) => void;
}) {
  const changed = value !== base;
  // жёсткие пределы виджета (ползунок показывает только «удобный» диапазон)
  const HARD: Record<string, [number, number]> = {
    amount: [0, 3000],
    speed: [0, 20],
    wind: [-30, 30],
    size: [0.1, 10],
    sway: [0, 10],
    opacity: [0, 1],
  };
  const [lo, hi] = HARD[meta.key];
  const clamp = (v: number) => (isNaN(v) ? base : Math.min(hi, Math.max(lo, v)));
  const round = (v: number) => Math.round(v * 1000) / 1000;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-white">{meta.label}</span>
          <code className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] text-sky-300">{meta.key}</code>
          {changed && <span className="h-2 w-2 rounded-full bg-amber-400" title="Отличается от значения по умолчанию" />}
        </div>
        <div className="flex items-center gap-1">
          <input
            type="number"
            value={value}
            step={meta.step}
            min={lo}
            max={hi}
            onChange={(e) => onChange(round(clamp(parseFloat(e.target.value))))}
            className="w-20 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-right font-mono text-sm text-sky-200 outline-none focus:border-sky-500"
          />
          <button
            onClick={() => onChange(base)}
            disabled={!changed}
            title={`Сбросить (${base})`}
            className="rounded-md border border-slate-700 px-2 py-1 text-sm text-slate-300 transition enabled:hover:bg-slate-700 disabled:opacity-30"
          >
            ↺
          </button>
        </div>
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{meta.desc}</p>

      <input
        type="range"
        min={meta.min}
        max={meta.max}
        step={meta.step}
        value={Math.min(meta.max, Math.max(meta.min, value))}
        onChange={(e) => onChange(round(parseFloat(e.target.value)))}
        className="mt-3 w-full accent-sky-400"
      />

      {/* шкала с отметками */}
      <div className="relative mx-[7px] mt-0.5 h-9">
        {meta.marks.map((m) => {
          const left = ((m.v - meta.min) / (meta.max - meta.min)) * 100;
          const active = Math.abs(value - m.v) < meta.step / 2 + 1e-9;
          return (
            <button
              key={m.v}
              onClick={() => onChange(m.v)}
              style={{ left: `${left}%` }}
              className={`absolute top-0 -translate-x-1/2 text-center leading-tight transition ${active ? "text-sky-300" : "text-slate-500 hover:text-slate-200"}`}
            >
              <div className={`mx-auto mb-0.5 h-1.5 w-px ${active ? "bg-sky-300" : "bg-slate-600"}`} />
              <div className="font-mono text-[10px]">{m.v}</div>
              <div className="whitespace-nowrap text-[10px]">{m.l}</div>
            </button>
          );
        })}
      </div>

      <div className="mt-1 flex items-start gap-3 rounded-lg bg-slate-900/70 px-3 py-2 text-xs text-sky-100">
        {meta.key === "wind" && <WindArrow wind={value} speed={settings.speed} />}
        <div>
          <span className="text-slate-400">Сейчас: </span>
          {meta.describe(value, settings)}
        </div>
      </div>
    </div>
  );
}

function WindArrow({ wind, speed }: { wind: number; speed: number }) {
  const a = windAngle(wind, speed);
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-950">
      <div className="text-lg text-sky-300 transition-transform duration-300" style={{ transform: `rotate(${-a}deg)` }}>
        ↓
      </div>
    </div>
  );
}
