import { useEffect, useMemo, useRef, useState } from "react";

type Shape = "circle" | "snowflake" | "mixed";

interface Settings {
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

const INITIAL: Settings = {
  enabled: true,
  amount: 200,
  speed: 1,
  wind: 0,
  size: 1,
  sway: 1,
  opacity: 0.9,
  color: "#ffffff",
  shape: "circle",
};

function Slider(props: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-slate-100">{props.label}</span>
        <span className="font-mono text-sm text-sky-300">{props.value}</span>
      </div>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(parseFloat(e.target.value))}
        className="mt-1 w-full accent-sky-400"
      />
      <div className="text-xs text-slate-400">{props.hint}</div>
    </label>
  );
}

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => {
          navigator.clipboard?.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="absolute right-2 top-2 rounded-md bg-sky-500 px-2 py-1 text-xs font-semibold text-white hover:bg-sky-400"
      >
        {copied ? "Скопировано ✓" : "Копировать"}
      </button>
      <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 pr-28 text-sm text-emerald-200">
        {code}
      </pre>
    </div>
  );
}

export default function App() {
  const [s, setS] = useState<Settings>(INITIAL);
  const [channel, setChannel] = useState("nickname");
  const [user, setUser] = useState("your-name");
  const [repo, setRepo] = useState("snow-widget");
  const frame = useRef<HTMLIFrameElement>(null);

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((p) => ({ ...p, [k]: v }));

  const send = () =>
    frame.current?.contentWindow?.postMessage({ type: "snow-config", config: s }, "*");

  useEffect(send, [s]);

  const snippet = useMemo(() => {
    const body = {
      enabled: s.enabled,
      amount: s.amount,
      speed: s.speed,
      wind: s.wind,
      size: s.size,
      sway: s.sway,
      opacity: s.opacity,
      color: s.color,
      shape: s.shape,
    };
    const inner = JSON.stringify(body, null, 2)
      .split("\n")
      .map((l) => "    " + l)
      .join("\n")
      .trimStart();
    return `"${channel.trim().toLowerCase() || "nickname"}": ${inner}`;
  }, [s, channel]);

  const widgetUrl = `https://${user}.github.io/${repo}/WidgetSnow.html?channel=${
    channel.trim().toLowerCase() || "nickname"
  }`;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200">
      <header className="border-b border-slate-800 bg-gradient-to-b from-slate-800 to-slate-900">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <div className="text-4xl">❄️</div>
          <h1 className="mt-2 text-3xl font-bold text-white">Снег для OBS — управление через GitHub</h1>
          <p className="mt-2 max-w-2xl text-slate-400">
            Один файл виджета <code className="text-sky-300">WidgetSnow.html</code> и один файл настроек{" "}
            <code className="text-sky-300">config.json</code>. Меняете настройки в GitHub — снег в OBS меняется сам,
            без обновления источника. Для каждого канала — свои настройки.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-6 py-10">
        {/* Генератор */}
        <section>
          <h2 className="mb-4 text-2xl font-bold text-white">1. Подберите настройки</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-800/50 p-5">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={s.enabled}
                  onChange={(e) => set("enabled", e.target.checked)}
                  className="h-4 w-4 accent-sky-400"
                />
                <span className="text-sm font-medium">Снег включён (enabled)</span>
              </label>
              <Slider label="Количество (amount)" hint="Сколько частиц на экране 1920×1080. 0 — нет снега." value={s.amount} min={0} max={1500} step={10} onChange={(v) => set("amount", v)} />
              <Slider label="Скорость (speed)" hint="1 — обычная, 0 — снег замирает, 3+ — метель." value={s.speed} min={0} max={5} step={0.1} onChange={(v) => set("speed", Math.round(v * 10) / 10)} />
              <Slider label="Ветер (wind)" hint="Отрицательные значения — влево, положительные — вправо." value={s.wind} min={-15} max={15} step={0.5} onChange={(v) => set("wind", v)} />
              <Slider label="Размер (size)" hint="Множитель размера частиц." value={s.size} min={0.3} max={4} step={0.1} onChange={(v) => set("size", Math.round(v * 10) / 10)} />
              <Slider label="Покачивание (sway)" hint="Насколько снежинки колышутся из стороны в сторону." value={s.sway} min={0} max={5} step={0.1} onChange={(v) => set("sway", Math.round(v * 10) / 10)} />
              <Slider label="Прозрачность (opacity)" hint="От 0 до 1." value={s.opacity} min={0} max={1} step={0.05} onChange={(v) => set("opacity", Math.round(v * 100) / 100)} />
              <div className="flex flex-wrap items-center gap-6">
                <label className="flex items-center gap-2 text-sm">
                  Цвет (color)
                  <input type="color" value={s.color} onChange={(e) => set("color", e.target.value)} className="h-8 w-12 cursor-pointer rounded border-0 bg-transparent" />
                </label>
                <label className="flex items-center gap-2 text-sm">
                  Форма (shape)
                  <select
                    value={s.shape}
                    onChange={(e) => set("shape", e.target.value as Shape)}
                    className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1"
                  >
                    <option value="circle">circle — шарики</option>
                    <option value="snowflake">snowflake — снежинки</option>
                    <option value="mixed">mixed — вперемешку</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-800">
              <div className="border-b border-slate-800 bg-slate-800/50 px-4 py-2 text-sm text-slate-400">Предпросмотр</div>
              <div
                className="relative aspect-video w-full"
                style={{
                  background:
                    "linear-gradient(180deg,#1e3a5f 0%,#0f2038 60%,#0b1526 100%)",
                }}
              >
                <iframe
                  ref={frame}
                  title="preview"
                  src="./WidgetSnow.html?preview=1"
                  onLoad={send}
                  className="absolute inset-0 h-full w-full border-0"
                  style={{ background: "transparent" }}
                />
              </div>
              <div className="bg-slate-800/50 px-4 py-3 text-xs text-slate-400">
                Настройки в предпросмотре применяются мгновенно — так же плавно снег будет меняться и в OBS.
              </div>
            </div>
          </div>
        </section>

        {/* Выдача */}
        <section>
          <h2 className="mb-4 text-2xl font-bold text-white">2. Скопируйте блок для канала</h2>
          <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2">
              Имя канала:
              <input
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono"
              />
            </label>
          </div>
          <CodeBlock code={snippet} />
          <p className="mt-2 text-sm text-slate-400">
            Вставьте этот блок внутрь <code className="text-sky-300">"channels": {"{ ... }"}</code> в файле{" "}
            <code className="text-sky-300">config.json</code> (между блоками каналов — запятая).
          </p>
        </section>

        {/* Инструкция */}
        <section>
          <h2 className="mb-4 text-2xl font-bold text-white">3. Как всё настроить на GitHub</h2>
          <ol className="list-decimal space-y-3 pl-6 text-slate-300">
            <li>Создайте на GitHub публичный репозиторий (например, <code className="text-sky-300">snow-widget</code>).</li>
            <li>
              Загрузите в корень репозитория два файла: <code className="text-sky-300">WidgetSnow.html</code> и{" "}
              <code className="text-sky-300">config.json</code> (они лежат в собранной папке рядом с этой страницей).
            </li>
            <li>
              Откройте <b>Settings → Pages</b>, выберите <b>Deploy from a branch</b> → ветка <code className="text-sky-300">main</code>, папка{" "}
              <code className="text-sky-300">/ (root)</code>. Через минуту сайт заработает.
            </li>
            <li>
              В OBS добавьте <b>Источник → Браузер</b>, вставьте ссылку и поставьте размер 1920×1080. Фон прозрачный по умолчанию.
            </li>
            <li>
              Чтобы изменить снег — редактируйте <code className="text-sky-300">config.json</code> в GitHub (значок карандаша → Commit changes).
              Виджет сам подхватит изменения.
            </li>
          </ol>

          <div className="mt-6 grid gap-3 rounded-2xl border border-slate-800 bg-slate-800/50 p-5 text-sm sm:grid-cols-2">
            <label className="flex items-center gap-2">
              GitHub-логин:
              <input value={user} onChange={(e) => setUser(e.target.value)} className="w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono" />
            </label>
            <label className="flex items-center gap-2">
              Репозиторий:
              <input value={repo} onChange={(e) => setRepo(e.target.value)} className="w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono" />
            </label>
            <div className="sm:col-span-2">
              <div className="mb-1 text-slate-400">Ссылка для источника «Браузер» в OBS:</div>
              <CodeBlock code={widgetUrl} />
            </div>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-800/50 p-5">
            <h3 className="mb-2 text-lg font-bold text-white">Как работают каналы</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
              <li>Имя берётся из ссылки: <code className="text-sky-300">?channel=nickname</code>. Регистр не важен.</li>
              <li>Сначала применяется блок <code className="text-sky-300">"default"</code>, затем поверх — блок канала.</li>
              <li>В блоке канала можно указывать только то, что отличается от default.</li>
              <li>Если канала нет в файле — используются настройки default.</li>
              <li>Чтобы выключить снег у одного канала: <code className="text-sky-300">"enabled": false</code>.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-800/50 p-5">
            <h3 className="mb-2 text-lg font-bold text-white">Важно знать</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
              <li>После Commit GitHub Pages публикует изменения за ~30–90 секунд, потом виджет подхватывает их за ≤5 секунд.</li>
              <li>Ошибка в JSON (лишняя запятая, кавычки) — виджет оставит прошлые настройки. Проверяйте файл на jsonlint.com.</li>
              <li>Добавьте к ссылке <code className="text-sky-300">&amp;debug=1</code>, чтобы увидеть, какой конфиг загрузился.</li>
              <li>Свой файл настроек: <code className="text-sky-300">&amp;config=https://…/config.json</code>. Частота опроса: <code className="text-sky-300">&amp;poll=10</code>.</li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-sm text-slate-500">
        Snow Widget для OBS ❄
      </footer>
    </div>
  );
}
