import { useMemo, useState } from "react";
import { Preview } from "./components/Preview";
import { CopyButton, NumberField, Section } from "./components/ui";
import {
  BACKGROUNDS,
  DEFAULTS,
  DEFAULT_POLL,
  NUM_META,
  PRESETS,
  SWATCHES,
  diff,
  type Settings,
  type Shape,
} from "./settings";

type OutMode = "channel" | "full";

const SHAPES: { id: Shape; label: string; icon: string; hint: string }[] = [
  { id: "circle", label: "Шарики", icon: "●", hint: "Простые белые круги" },
  { id: "snowflake", label: "Снежинки", icon: "❄", hint: "Вращающиеся шестилучевые" },
  { id: "mixed", label: "Вперемешку", icon: "●❄", hint: "Половина шариков, половина снежинок" },
];

export default function App() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [base, setBase] = useState<Settings>(DEFAULTS); // значения блока "default"
  const [channel, setChannel] = useState("nickname");
  const [poll, setPoll] = useState(DEFAULT_POLL);
  const [bg, setBg] = useState("night");
  const [outMode, setOutMode] = useState<OutMode>("channel");
  const [onlyDiff, setOnlyDiff] = useState(true);

  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");
  const [imported, setImported] = useState<Record<string, unknown> | null>(null);

  const [user, setUser] = useState("your-name");
  const [repo, setRepo] = useState("snow-widget");

  const channelKey = channel.trim().toLowerCase() || "nickname";
  const isDefaultBlock = channelKey === "default";

  const patch = (p: Partial<Settings>) => setSettings((s) => ({ ...s, ...p }));

  const importedChannels = useMemo(
    () => Object.keys((imported?.channels as Record<string, unknown>) ?? {}),
    [imported],
  );

  /* ---------- импорт существующего config.json ---------- */
  function doImport() {
    try {
      const json = JSON.parse(importText);
      if (!json || typeof json !== "object") throw new Error("Ожидался объект JSON");
      const newBase = { ...DEFAULTS, ...(json.default ?? {}) } as Settings;
      setImported(json);
      setBase(newBase);
      setPoll(typeof json.pollSeconds === "number" ? json.pollSeconds : DEFAULT_POLL);
      setSettings(newBase);
      setChannel("default");
      setImportError("");
      setImportOpen(false);
    } catch (e) {
      setImportError("Не удалось прочитать: " + (e as Error).message);
    }
  }

  function loadBlock(name: string) {
    setChannel(name);
    if (!imported) return;
    if (name === "default") setSettings(base);
    else {
      const ch = ((imported.channels as Record<string, Partial<Settings>>) ?? {})[name] ?? {};
      setSettings({ ...base, ...ch });
    }
  }

  /* ---------- результат ---------- */
  const output = useMemo(() => {
    const channelBody = isDefaultBlock ? settings : onlyDiff ? diff(settings, base) : settings;

    if (outMode === "channel") {
      return `"${channelKey}": ${JSON.stringify(channelBody, null, 2)}`;
    }
    const prevChannels = ((imported?.channels as Record<string, unknown>) ?? {}) as Record<string, unknown>;
    const full = {
      ...(imported ?? {}),
      pollSeconds: poll,
      default: isDefaultBlock ? settings : (imported?.default ?? base),
      channels: isDefaultBlock ? prevChannels : { ...prevChannels, [channelKey]: channelBody },
    };
    return JSON.stringify(full, null, 2);
  }, [settings, base, channelKey, isDefaultBlock, onlyDiff, outMode, imported, poll]);

  const widgetUrl = `https://${user || "your-name"}.github.io/${repo || "snow-widget"}/WidgetSnow.html${
    isDefaultBlock ? "" : `?channel=${channelKey}`
  }`;

  const changedCount = Object.keys(diff(settings, base)).length;

  return (
    <div className="flex h-screen flex-col bg-slate-900 text-slate-200">
      {/* Верхняя панель */}
      <header className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-slate-950 px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">❄️</span>
          <div>
            <h1 className="text-base font-bold leading-tight text-white">Редактор снега для OBS</h1>
            <p className="text-xs text-slate-500">Подберите настройки слева — результат сразу виден справа</p>
          </div>
        </div>
        <div className="hidden text-xs text-slate-500 sm:block">
          Изменено параметров: <b className="text-amber-300">{changedCount}</b>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        {/* ============ ЛЕВАЯ КОЛОНКА: НАСТРОЙКИ ============ */}
        <aside className="w-full shrink-0 space-y-4 border-slate-800 p-4 lg:w-[480px] lg:overflow-y-auto lg:border-r">
          {/* Канал */}
          <Section title="Что редактируем" icon="🎯">
            <div>
              <label className="text-sm font-semibold text-white">Имя канала</label>
              <p className="mt-1 text-xs text-slate-400">
                Берётся из ссылки <code className="text-sky-300">?channel=имя</code>. Напишите <code className="text-sky-300">default</code>, чтобы
                редактировать общие настройки для всех каналов.
              </p>
              <input
                list="channels"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                placeholder="nickname"
                className="mt-2 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm outline-none focus:border-sky-500"
              />
              <datalist id="channels">
                <option value="default" />
                {importedChannels.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              {imported && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {["default", ...importedChannels].map((c) => (
                    <button
                      key={c}
                      onClick={() => loadBlock(c)}
                      className={`rounded-full border px-2.5 py-0.5 text-xs transition ${
                        channelKey === c ? "border-sky-400 bg-sky-500/20 text-sky-200" : "border-slate-700 text-slate-400 hover:text-white"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <button onClick={() => setImportOpen((o) => !o)} className="text-sm font-medium text-sky-300 hover:underline">
                {importOpen ? "▾" : "▸"} Загрузить мой текущий config.json
              </button>
              {importOpen && (
                <div className="mt-2 space-y-2">
                  <textarea
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    rows={6}
                    placeholder='Вставьте сюда содержимое config.json из GitHub'
                    className="w-full rounded-md border border-slate-700 bg-slate-950 p-2 font-mono text-xs outline-none focus:border-sky-500"
                  />
                  {importError && <div className="text-xs text-red-400">{importError}</div>}
                  <button onClick={doImport} className="rounded-md bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-400">
                    Загрузить
                  </button>
                  <p className="text-xs text-slate-500">
                    После загрузки появятся кнопки с вашими каналами — кликните, чтобы отредактировать. Остальные каналы в итоговом файле сохранятся.
                  </p>
                </div>
              )}
            </div>
          </Section>

          {/* Пресеты */}
          <Section title="Быстрые пресеты" icon="⚡">
            <div className="-m-1 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => patch(p.values)}
                  className="rounded-lg border border-slate-700 bg-slate-900/60 px-2 py-2 text-xs text-slate-200 transition hover:border-sky-500 hover:bg-slate-800"
                >
                  <div className="text-lg">{p.emoji}</div>
                  {p.name}
                </button>
              ))}
            </div>
            <button
              onClick={() => setSettings(base)}
              className="w-full rounded-lg border border-slate-700 py-2 text-xs text-slate-300 transition hover:bg-slate-800"
            >
              ↺ Сбросить всё к значениям по умолчанию
            </button>
          </Section>

          {/* Основное */}
          <Section title="Основное" icon="🔌">
            <div>
              <label className="flex cursor-pointer items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <span className="font-semibold text-white">Снег включён</span>
                  <code className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] text-sky-300">enabled</code>
                </span>
                <button
                  role="switch"
                  aria-checked={settings.enabled}
                  onClick={() => patch({ enabled: !settings.enabled })}
                  className={`relative h-6 w-11 rounded-full transition ${settings.enabled ? "bg-sky-500" : "bg-slate-600"}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${settings.enabled ? "left-[22px]" : "left-0.5"}`} />
                </button>
              </label>
              <p className="mt-1.5 text-xs text-slate-400">
                Главный выключатель. При <code className="text-sky-300">false</code> снег плавно исчезает за пару секунд, а при включении так же плавно появляется — удобно,
                чтобы «выключить зиму» на конкретном канале, не удаляя остальные настройки.
              </p>
            </div>
          </Section>

          {/* Падение */}
          <Section title="Количество и скорость" icon="🌨">
            {NUM_META.filter((m) => m.key === "amount" || m.key === "speed").map((m) => (
              <NumberField key={m.key} meta={m} value={settings[m.key]} base={base[m.key]} settings={settings} onChange={(v) => patch({ [m.key]: v })} />
            ))}
          </Section>

          {/* Ветер */}
          <Section title="Ветер и движение" icon="🌬">
            {NUM_META.filter((m) => m.key === "wind" || m.key === "sway").map((m) => (
              <NumberField key={m.key} meta={m} value={settings[m.key]} base={base[m.key]} settings={settings} onChange={(v) => patch({ [m.key]: v })} />
            ))}
          </Section>

          {/* Внешний вид */}
          <Section title="Внешний вид" icon="🎨">
            {NUM_META.filter((m) => m.key === "size" || m.key === "opacity").map((m) => (
              <NumberField key={m.key} meta={m} value={settings[m.key]} base={base[m.key]} settings={settings} onChange={(v) => patch({ [m.key]: v })} />
            ))}

            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white">Форма</span>
                <code className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] text-sky-300">shape</code>
                {settings.shape !== base.shape && <span className="h-2 w-2 rounded-full bg-amber-400" />}
              </div>
              <p className="mt-1.5 text-xs text-slate-400">Как выглядит каждая частица. Снежинки ещё и медленно вращаются.</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {SHAPES.map((sh) => (
                  <button
                    key={sh.id}
                    onClick={() => patch({ shape: sh.id })}
                    title={sh.hint}
                    className={`rounded-lg border px-2 py-2 text-center transition ${
                      settings.shape === sh.id ? "border-sky-400 bg-sky-500/15 text-white" : "border-slate-700 text-slate-400 hover:text-white"
                    }`}
                  >
                    <div className="text-xl">{sh.icon}</div>
                    <div className="text-xs font-medium">{sh.label}</div>
                    <code className="text-[10px] text-sky-300">{sh.id}</code>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white">Цвет</span>
                <code className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] text-sky-300">color</code>
                {settings.color !== base.color && <span className="h-2 w-2 rounded-full bg-amber-400" />}
              </div>
              <p className="mt-1.5 text-xs text-slate-400">Цвет снега в формате HEX (#ffffff — белый). Можно сделать голубоватый, тёплый или даже розовый снег.</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input
                  type="color"
                  value={/^#[0-9a-f]{6}$/i.test(settings.color) ? settings.color : "#ffffff"}
                  onChange={(e) => patch({ color: e.target.value })}
                  className="h-9 w-12 cursor-pointer rounded border border-slate-700 bg-transparent"
                />
                <input
                  value={settings.color}
                  onChange={(e) => patch({ color: e.target.value })}
                  className="w-28 rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 font-mono text-sm outline-none focus:border-sky-500"
                />
                {SWATCHES.map((c) => (
                  <button
                    key={c}
                    onClick={() => patch({ color: c })}
                    style={{ background: c }}
                    className={`h-7 w-7 rounded-full border-2 ${settings.color.toLowerCase() === c ? "border-sky-400" : "border-slate-600"}`}
                    title={c}
                  />
                ))}
              </div>
            </div>
          </Section>

          {/* Глобальное */}
          <Section title="Служебное (для всего файла)" icon="⚙️">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">Частота проверки</span>
                  <code className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] text-sky-300">pollSeconds</code>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <input
                    type="number"
                    min={2}
                    max={120}
                    value={poll}
                    onChange={(e) => setPoll(Math.max(2, parseInt(e.target.value) || DEFAULT_POLL))}
                    className="w-16 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-right font-mono text-sky-200 outline-none focus:border-sky-500"
                  />
                  <span className="text-slate-400">сек</span>
                </div>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                Как часто виджет в OBS перечитывает <code className="text-sky-300">config.json</code>. Пишется один раз в корне файла (не в каналах). В превью не влияет.
                Минимум — 2 секунды.
              </p>
            </div>
          </Section>

          <div className="h-6" />
        </aside>

        {/* ============ ПРАВАЯ КОЛОНКА: ПРЕВЬЮ ============ */}
        <main className="min-w-0 flex-1 space-y-4 p-4 lg:overflow-y-auto">
          <div className="rounded-2xl border border-slate-800 bg-slate-800/40 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-300">👁 Превью (как в OBS, 1920×1080)</h2>
              <div className="flex items-center gap-1.5">
                <span className="mr-1 text-xs text-slate-500">Фон:</span>
                {BACKGROUNDS.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setBg(b.id)}
                    title={b.name}
                    style={{ background: b.css }}
                    className={`h-6 w-6 rounded-full border-2 transition ${bg === b.id ? "border-sky-400" : "border-slate-600 hover:border-slate-400"}`}
                  />
                ))}
              </div>
            </div>
            <Preview settings={settings} background={BACKGROUNDS.find((b) => b.id === bg)!.css} />
            <p className="mt-2 text-xs text-slate-500">
              Фон нужен только для удобства: в OBS виджет полностью прозрачный и ложится поверх вашей картинки. Если снега не видно — проверьте прозрачность и цвет.
            </p>
          </div>

          {/* Результат */}
          <div className="rounded-2xl border border-slate-800 bg-slate-800/40 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-300">📋 Результат для GitHub</h2>
              <div className="flex rounded-lg border border-slate-700 p-0.5 text-xs">
                {(
                  [
                    ["channel", "Только блок канала"],
                    ["full", "Весь config.json"],
                  ] as [OutMode, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setOutMode(id)}
                    className={`rounded-md px-3 py-1 transition ${outMode === id ? "bg-sky-500 text-white" : "text-slate-400 hover:text-white"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {!isDefaultBlock && outMode === "channel" && (
              <label className="mb-2 flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} className="accent-sky-400" />
                Писать только параметры, отличающиеся от <code className="text-sky-300">default</code> (короче и удобнее)
              </label>
            )}

            <div className="relative">
              <div className="absolute right-2 top-2">
                <CopyButton text={output} />
              </div>
              <pre className="max-h-80 overflow-auto rounded-xl bg-slate-950 p-4 pr-28 font-mono text-xs leading-relaxed text-emerald-200">{output}</pre>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {outMode === "channel" ? (
                <>
                  Вставьте блок внутрь <code className="text-sky-300">"channels": {"{ … }"}</code> в <code className="text-sky-300">config.json</code>
                  {" "}(если рядом есть другие каналы — через запятую).
                </>
              ) : (
                <>
                  Полностью замените содержимое <code className="text-sky-300">config.json</code> этим текстом.{" "}
                  {imported ? "Остальные ваши каналы сохранены." : "Чтобы не потерять уже существующие каналы, сначала загрузите свой config.json слева."}
                </>
              )}
            </p>
          </div>

          {/* Подключение */}
          <div className="rounded-2xl border border-slate-800 bg-slate-800/40 p-4">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-300">🔗 Ссылка для OBS</h2>
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <label className="flex items-center gap-2 text-slate-400">
                GitHub:
                <input value={user} onChange={(e) => setUser(e.target.value)} className="w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-slate-200 outline-none focus:border-sky-500" />
              </label>
              <label className="flex items-center gap-2 text-slate-400">
                Репозиторий:
                <input value={repo} onChange={(e) => setRepo(e.target.value)} className="w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-slate-200 outline-none focus:border-sky-500" />
              </label>
            </div>
            <div className="mt-2 flex items-center gap-2 rounded-xl bg-slate-950 p-3">
              <code className="min-w-0 flex-1 break-all font-mono text-xs text-emerald-200">{widgetUrl}</code>
              <CopyButton text={widgetUrl} />
            </div>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-400">
              <li>В OBS: Источник → Браузер → вставить ссылку, ширина 1920, высота 1080.</li>
              <li>После Commit на GitHub изменения доходят до виджета примерно за 1–2 минуты.</li>
              <li>
                Добавьте <code className="text-sky-300">&amp;debug=1</code> к ссылке, чтобы увидеть в углу, какой конфиг загрузился.
              </li>
            </ul>
          </div>
        </main>
      </div>
    </div>
  );
}
