export type Shape = "circle" | "snowflake" | "mixed";

export interface Settings {
  enabled: boolean;
  amount: number;
  speed: number;
  wind: number;
  size: number;
  sway: number;
  opacity: number;
  color: string;
  shape: Shape;
}

/** Те же значения, что зашиты в WidgetSnow.html */
export const DEFAULTS: Settings = {
  enabled: true,
  amount: 150,
  speed: 1,
  wind: 0,
  size: 1,
  sway: 1,
  opacity: 0.9,
  color: "#ffffff",
  shape: "circle",
};

export const DEFAULT_POLL = 5;

export type NumKey = "amount" | "speed" | "wind" | "size" | "sway" | "opacity";

export interface NumMeta {
  key: NumKey;
  label: string;
  desc: string;
  min: number;
  max: number;
  step: number;
  marks: { v: number; l: string }[];
  describe: (v: number, s: Settings) => string;
}

export function windAngle(wind: number, speed: number) {
  if (wind === 0) return 0;
  if (speed <= 0) return 90 * Math.sign(wind);
  return Math.round((Math.atan((Math.abs(wind) * 0.49) / speed) * 180) / Math.PI) * Math.sign(wind);
}

export const NUM_META: NumMeta[] = [
  {
    key: "amount",
    label: "Количество",
    desc: "Сколько снежинок одновременно на экране. Считается для экрана 1920×1080 — на другом размере пересчитывается пропорционально площади, так что плотность снега остаётся той же.",
    min: 0,
    max: 1500,
    step: 10,
    marks: [
      { v: 0, l: "нет" },
      { v: 60, l: "редкий" },
      { v: 150, l: "лёгкий" },
      { v: 400, l: "густой" },
      { v: 900, l: "метель" },
      { v: 1500, l: "пурга" },
    ],
    describe: (v) => {
      if (v === 0) return "Снега нет совсем.";
      const lvl =
        v < 40 ? "почти ничего" : v < 120 ? "редкий снег" : v < 300 ? "лёгкий снегопад" : v < 600 ? "густой снегопад" : v < 1000 ? "метель" : "пурга";
      return `≈ ${v} частиц на экране 1920×1080 — ${lvl}.`;
    },
  },
  {
    key: "speed",
    label: "Скорость падения",
    desc: "Множитель скорости падения вниз. 1 — спокойный снегопад, 0 — снег замирает в воздухе. Частицы «ближе к камере» падают чуть быстрее, поэтому выглядит объёмно.",
    min: 0,
    max: 8,
    step: 0.1,
    marks: [
      { v: 0, l: "замер" },
      { v: 0.4, l: "медленно" },
      { v: 1, l: "обычно" },
      { v: 2, l: "быстро" },
      { v: 4, l: "очень" },
      { v: 8, l: "ливень" },
    ],
    describe: (v) => {
      if (v === 0) return "Снег висит неподвижно (ветер при этом всё равно сносит его в стороны).";
      return `Частица пролетает весь экран примерно за ${(10 / v).toFixed(1)} с.`;
    },
  },
  {
    key: "wind",
    label: "Ветер",
    desc: "Горизонтальный снос снега. Минус — ветер дует влево, плюс — вправо, 0 — штиль. Чем больше ветер относительно скорости падения, тем более косо летит снег.",
    min: -15,
    max: 15,
    step: 0.5,
    marks: [
      { v: -10, l: "← шторм" },
      { v: -3, l: "← слабый" },
      { v: 0, l: "штиль" },
      { v: 3, l: "слабый →" },
      { v: 10, l: "шторм →" },
    ],
    describe: (v, s) => {
      if (v === 0) return "Штиль: снег падает строго вертикально.";
      const a = Math.abs(v);
      const force = a < 1.5 ? "Лёгкий" : a < 5 ? "Умеренный" : a < 10 ? "Сильный" : "Штормовой";
      return `${force} ветер ${v < 0 ? "влево" : "вправо"}. Траектория отклонена на ≈ ${Math.abs(windAngle(v, s.speed))}° от вертикали.`;
    },
  },
  {
    key: "size",
    label: "Размер частиц",
    desc: "Множитель размера шариков и снежинок. Внутри всё равно сохраняется разброс: часть частиц крупнее («ближе»), часть мельче («дальше»).",
    min: 0.3,
    max: 4,
    step: 0.1,
    marks: [
      { v: 0.3, l: "пыль" },
      { v: 0.7, l: "мелкие" },
      { v: 1, l: "обычные" },
      { v: 2, l: "крупные" },
      { v: 4, l: "огромные" },
    ],
    describe: (v) => `Средняя частица ≈ ${(4.8 * v).toFixed(1)} px в диаметре (от ${(2.4 * v).toFixed(1)} до ${(7 * v).toFixed(1)} px).`,
  },
  {
    key: "sway",
    label: "Покачивание",
    desc: "Насколько снежинки колышутся из стороны в сторону при падении. 0 — летят строго по прямой, как дождь; 1 — естественно; больше — «пьяные» траектории.",
    min: 0,
    max: 5,
    step: 0.1,
    marks: [
      { v: 0, l: "прямо" },
      { v: 1, l: "естественно" },
      { v: 2.5, l: "сильно" },
      { v: 5, l: "хаос" },
    ],
    describe: (v) =>
      v === 0 ? "Частицы падают по идеально прямым линиям." : v < 0.6 ? "Едва заметное колыхание." : v < 1.6 ? "Естественное лёгкое покачивание." : v < 3 ? "Заметные плавные «качели»." : "Сильный разброс траекторий.",
  },
  {
    key: "opacity",
    label: "Прозрачность",
    desc: "Общая непрозрачность снега. 1 — плотные белые частицы, 0 — полностью невидимые. Дальние частицы всегда чуть бледнее ближних.",
    min: 0,
    max: 1,
    step: 0.05,
    marks: [
      { v: 0, l: "невидим" },
      { v: 0.3, l: "призрачный" },
      { v: 0.6, l: "мягкий" },
      { v: 0.9, l: "обычный" },
      { v: 1, l: "плотный" },
    ],
    describe: (v) => `${Math.round(v * 100)}% — ${v < 0.25 ? "едва видно" : v < 0.6 ? "полупрозрачный снег" : v < 0.95 ? "почти непрозрачный" : "полностью плотный"}.`,
  },
];

export const SWATCHES = ["#ffffff", "#e8f4ff", "#bfe3ff", "#ffe9b0", "#ffc4e1", "#c8ffd9"];

export const PRESETS: { name: string; emoji: string; values: Partial<Settings> }[] = [
  { name: "Лёгкий снег", emoji: "🌨", values: { amount: 80, speed: 0.6, wind: 0, size: 1, sway: 1.5, shape: "circle" } },
  { name: "Снегопад", emoji: "❄️", values: { amount: 250, speed: 1, wind: 1, size: 1, sway: 1, shape: "circle" } },
  { name: "Метель", emoji: "🌬", values: { amount: 900, speed: 3, wind: 9, size: 0.9, sway: 0.8, shape: "circle" } },
  { name: "Ветер влево", emoji: "⬅️", values: { amount: 350, speed: 1.5, wind: -8, size: 1, sway: 0.6 } },
  { name: "Тихий вечер", emoji: "🌙", values: { amount: 60, speed: 0.4, wind: 0, size: 1.4, sway: 2, shape: "snowflake", opacity: 0.8 } },
  { name: "Снежинки", emoji: "✨", values: { amount: 150, speed: 0.8, wind: 1, size: 1.6, sway: 2, shape: "mixed" } },
  { name: "Заморозка", emoji: "🧊", values: { amount: 200, speed: 0, wind: 0, size: 1, sway: 0.3 } },
];

export const BACKGROUNDS: { id: string; name: string; css: string }[] = [
  { id: "night", name: "Ночь", css: "linear-gradient(180deg,#1e3a5f 0%,#0f2038 60%,#0b1526 100%)" },
  { id: "dusk", name: "Закат", css: "linear-gradient(180deg,#3b2a5c 0%,#a14a6b 55%,#e59a5b 100%)" },
  { id: "day", name: "День", css: "linear-gradient(180deg,#6fb1e6 0%,#bfe0f5 70%,#e9f4fb 100%)" },
  { id: "dark", name: "Тёмный", css: "#14161c" },
  { id: "green", name: "Хромакей", css: "#00b140" },
  {
    id: "checker",
    name: "Шахматка",
    css: "repeating-conic-gradient(#3a3f4b 0% 25%, #2a2e38 0% 50%) 50% / 28px 28px",
  },
];

export function diff(s: Settings, base: Settings): Partial<Settings> {
  const out: Partial<Settings> = {};
  (Object.keys(s) as (keyof Settings)[]).forEach((k) => {
    if (s[k] !== base[k]) (out as Record<string, unknown>)[k] = s[k];
  });
  return out;
}
